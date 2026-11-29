const db = require('./db');
const { v4: uuidv4 } = require('uuid');

class OrderWorkflowManager {
  // Generate random 6-digit numeric OTP
  generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Create order
  createOrder({
    customerId,
    customerName,
    customerPhone,
    restaurantId,
    items,
    deliveryAddress,
    cookingInstructions,
    deliveryInstructions,
    subtotal,
    packagingCharge,
    deliveryCharge,
    tax,
    discount,
    couponApplied,
    totalAmount,
    paymentMethod,
    paymentStatus = 'completed',
    paymentRef = null
  }) {
    const restaurant = db.data.restaurants.find(r => r.id === restaurantId);
    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    if (!restaurant.is_open || !restaurant.is_accepting_orders) {
      throw new Error('Restaurant is currently closed or not accepting orders.');
    }

    const orderId = `KM-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const otp = this.generateOTP();

    const newOrder = {
      id: orderId,
      customer_id: customerId,
      customer_name: customerName,
      customer_phone: customerPhone,
      restaurant_id: restaurantId,
      restaurant_name: restaurant.name,
      restaurant_phone: restaurant.phone,
      restaurant_address: restaurant.address,
      restaurant_zone: restaurant.zone,
      delivery_partner_id: null,
      partner_name: null,
      partner_phone: null,
      partner_vehicle: null,
      status: 'placed', // Placed -> Restaurant Confirmed -> Preparing -> Ready for Pickup -> Picked Up -> Out for Delivery -> Delivered
      customer_status_message: 'Order placed — waiting for restaurant confirmation.',
      status_timeline: [
        {
          status: 'placed',
          time: new Date().toISOString(),
          note: 'Order successfully placed. Sent to kitchen for confirmation.'
        }
      ],
      delivery_address: deliveryAddress,
      cooking_instructions: cookingInstructions || '',
      delivery_instructions: deliveryInstructions || '',
      items: items.map(item => ({
        item_id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        is_veg: item.is_veg,
        selected_variant: item.selectedVariant ? item.selectedVariant.name : null,
        selected_addons: item.selectedAddons || []
      })),
      subtotal,
      packaging_charge: packagingCharge,
      delivery_charge: deliveryCharge,
      tax,
      discount,
      coupon_applied: couponApplied || null,
      total_amount: totalAmount,
      payment_method: paymentMethod, // 'online' or 'cod'
      payment_status: paymentStatus, // 'pending', 'completed', 'failed', 'refunded'
      payment_ref: paymentRef || (paymentMethod === 'online' ? `KM-PAY-${Date.now()}` : 'COD-ON-DELIVERY'),
      prep_time_mins: null,
      restaurant_rejection_reason: null,
      cancellation_reason: null,
      delivery_otp: otp, // stored securely on backend, strictly sanitized for delivery partner
      otp_attempts: 0,
      otp_verified: false,
      created_at: new Date().toISOString()
    };

    db.data.orders.unshift(newOrder);

    // Record audit log
    db.data.audit_logs.unshift({
      id: uuidv4(),
      action: 'ORDER_CREATED',
      order_id: orderId,
      user_id: customerId,
      details: `Order created for ${restaurant.name} totaling ₹${totalAmount}`,
      timestamp: new Date().toISOString()
    });

    db.save();
    return newOrder;
  }

  // Restaurant accepts order
  restaurantAcceptOrder(orderId, restaurantUserId, prepTimeMins = 25) {
    const order = db.data.orders.find(o => o.id === orderId);
    if (!order) throw new Error('Order not found');

    const restaurant = db.data.restaurants.find(r => r.id === order.restaurant_id);
    if (!restaurant) throw new Error('Restaurant not found');
    
    // Validate restaurant ownership unless admin
    const user = db.data.users.find(u => u.id === restaurantUserId);
    if (user.role !== 'admin' && restaurant.owner_user_id !== restaurantUserId) {
      throw new Error('Not authorized to manage this restaurant order');
    }

    if (order.status !== 'placed') {
      throw new Error(`Cannot accept order currently in state: ${order.status}`);
    }

    order.status = 'restaurant_confirmed';
    order.prep_time_mins = parseInt(prepTimeMins, 10) || 25;
    order.customer_status_message = 'Your order is confirmed. The restaurant is preparing your food.';
    order.status_timeline.push({
      status: 'restaurant_confirmed',
      time: new Date().toISOString(),
      note: `Restaurant confirmed the order. Estimated prep time: ${order.prep_time_mins} mins.`
    });

    // Automatically transition to preparing state
    order.status = 'preparing';
    order.status_timeline.push({
      status: 'preparing',
      time: new Date().toISOString(),
      note: 'Kitchen has started preparing your food.'
    });

    // Trigger partner assignment immediately after acceptance
    this.assignDeliveryPartner(order);

    db.save();
    return order;
  }

  // Restaurant rejects order
  restaurantRejectOrder(orderId, restaurantUserId, reason = 'Kitchen at full capacity') {
    const order = db.data.orders.find(o => o.id === orderId);
    if (!order) throw new Error('Order not found');

    const restaurant = db.data.restaurants.find(r => r.id === order.restaurant_id);
    const user = db.data.users.find(u => u.id === restaurantUserId);
    if (user.role !== 'admin' && restaurant.owner_user_id !== restaurantUserId) {
      throw new Error('Not authorized to manage this restaurant order');
    }

    if (order.status !== 'placed') {
      throw new Error(`Cannot reject order in state: ${order.status}`);
    }

    order.status = 'rejected';
    order.restaurant_rejection_reason = reason;
    order.customer_status_message = `Order declined by restaurant: ${reason}`;
    if (order.payment_status === 'completed') {
      order.payment_status = 'refunded';
    }
    order.status_timeline.push({
      status: 'rejected',
      time: new Date().toISOString(),
      note: `Declined by restaurant: ${reason}. Refund processed if paid online.`
    });

    db.save();
    return order;
  }

  // Assign delivery partner
  assignDeliveryPartner(order) {
    // Find active, online delivery partners
    const availablePartners = db.data.users.filter(u => 
      u.role === 'delivery_partner' && 
      u.status === 'active' && 
      u.is_online === true
    );

    // Filter out partners who already declined this order
    const existingDeclines = (db.data.delivery_assignments || [])
      .filter(a => a.order_id === order.id && (a.status === 'declined' || a.status === 'timed_out'))
      .map(a => a.partner_id);

    const eligiblePartners = availablePartners.filter(p => !existingDeclines.includes(p.id));

    if (eligiblePartners.length === 0) {
      console.log(`No available delivery partners for order ${order.id}. Alerting admin.`);
      order.customer_status_message = 'Finding delivery partner nearby...';
      return null;
    }

    // Pick best match (e.g. same zone first or first available)
    const preferredPartner = eligiblePartners.find(p => p.current_zone === order.restaurant_zone) || eligiblePartners[0];

    // Create delivery assignment offer
    const assignment = {
      id: uuidv4(),
      order_id: order.id,
      partner_id: preferredPartner.id,
      partner_name: preferredPartner.name,
      partner_phone: preferredPartner.phone,
      status: 'offered',
      offered_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 45000).toISOString() // 45 seconds offer window
    };

    db.data.delivery_assignments.push(assignment);
    return assignment;
  }

  // Delivery Partner accepts offer
  partnerAcceptOffer(assignmentId, partnerId) {
    const assignment = db.data.delivery_assignments.find(a => a.id === assignmentId && a.partner_id === partnerId);
    if (!assignment) throw new Error('Delivery offer not found');

    if (assignment.status !== 'offered') {
      throw new Error(`Offer already ${assignment.status}`);
    }

    const order = db.data.orders.find(o => o.id === assignment.order_id);
    if (!order) throw new Error('Order not found');

    if (order.delivery_partner_id) {
      throw new Error('This order has already been assigned to another partner.');
    }

    const partner = db.data.users.find(u => u.id === partnerId);

    // Accept assignment
    assignment.status = 'accepted';
    assignment.responded_at = new Date().toISOString();

    // Assign to order
    order.delivery_partner_id = partner.id;
    order.partner_name = partner.name;
    order.partner_phone = partner.phone;
    order.partner_vehicle = partner.vehicle_type || 'Motorcycle';
    order.customer_status_message = `Delivery partner ${partner.name} assigned and heading to the restaurant.`;
    order.status_timeline.push({
      status: 'partner_assigned',
      time: new Date().toISOString(),
      note: `Delivery partner ${partner.name} accepted delivery.`
    });

    db.save();
    return { assignment, order };
  }

  // Delivery Partner declines offer or times out
  partnerDeclineOffer(assignmentId, partnerId, reason = 'Partner declined') {
    const assignment = db.data.delivery_assignments.find(a => a.id === assignmentId && a.partner_id === partnerId);
    if (!assignment) throw new Error('Offer not found');

    assignment.status = 'declined';
    assignment.responded_at = new Date().toISOString();

    const order = db.data.orders.find(o => o.id === assignment.order_id);
    if (order && !order.delivery_partner_id) {
      // Reassign to next partner
      this.assignDeliveryPartner(order);
    }

    db.save();
    return assignment;
  }

  // Restaurant marks Ready for Pickup
  restaurantMarkReady(orderId, restaurantUserId) {
    const order = db.data.orders.find(o => o.id === orderId);
    if (!order) throw new Error('Order not found');

    const restaurant = db.data.restaurants.find(r => r.id === order.restaurant_id);
    const user = db.data.users.find(u => u.id === restaurantUserId);
    if (user.role !== 'admin' && restaurant.owner_user_id !== restaurantUserId) {
      throw new Error('Unauthorized');
    }

    if (order.status !== 'preparing' && order.status !== 'restaurant_confirmed') {
      throw new Error(`Cannot mark ready from status: ${order.status}`);
    }

    order.status = 'ready_for_pickup';
    order.customer_status_message = 'Your food is freshly packed and waiting for delivery partner pickup.';
    order.status_timeline.push({
      status: 'ready_for_pickup',
      time: new Date().toISOString(),
      note: 'Food is packed and waiting for delivery pickup.'
    });

    db.save();
    return order;
  }

  // Partner confirms pickup
  partnerConfirmPickup(orderId, partnerId) {
    const order = db.data.orders.find(o => o.id === orderId);
    if (!order) throw new Error('Order not found');

    if (order.delivery_partner_id !== partnerId) {
      throw new Error('Unauthorized. You are not the assigned delivery partner.');
    }

    if (order.status !== 'ready_for_pickup' && order.status !== 'preparing') {
      throw new Error(`Cannot confirm pickup when status is ${order.status}`);
    }

    order.status = 'picked_up';
    order.customer_status_message = `${order.partner_name} picked up your order and is heading your way.`;
    order.status_timeline.push({
      status: 'picked_up',
      time: new Date().toISOString(),
      note: 'Delivery partner has picked up order from restaurant.'
    });

    // Auto transition to out for delivery
    order.status = 'out_for_delivery';
    order.status_timeline.push({
      status: 'out_for_delivery',
      time: new Date().toISOString(),
      note: 'Order is out for delivery to your address.'
    });

    db.save();
    return order;
  }

  // Delivery Partner submits customer OTP
  verifyDeliveryOTP(orderId, partnerId, submittedOtp) {
    const order = db.data.orders.find(o => o.id === orderId);
    if (!order) throw new Error('Order not found');

    if (order.delivery_partner_id !== partnerId) {
      throw new Error('Unauthorized. You are not the assigned delivery partner for this order.');
    }

    if (order.status !== 'out_for_delivery' && order.status !== 'picked_up') {
      throw new Error(`Order is not out for delivery (Current status: ${order.status})`);
    }

    if (order.otp_verified) {
      throw new Error('Delivery OTP has already been verified for this order.');
    }

    // Check attempts limit (max 3)
    if (order.otp_attempts >= 3) {
      throw new Error('Maximum OTP verification attempts exceeded. Please contact Admin Support.');
    }

    const cleanInput = (submittedOtp || '').toString().trim();
    const cleanExpected = (order.delivery_otp || '').toString().trim();

    if (cleanInput !== cleanExpected) {
      order.otp_attempts = (order.otp_attempts || 0) + 1;
      db.save();
      const remaining = 3 - order.otp_attempts;
      throw new Error(`Incorrect delivery OTP. ${remaining} attempt(s) remaining.`);
    }

    // Success! Mark delivered
    order.otp_verified = true;
    order.status = 'delivered';
    order.customer_status_message = 'Order delivered successfully. Enjoy your Kite Meal!';
    order.status_timeline.push({
      status: 'delivered',
      time: new Date().toISOString(),
      note: `Delivered successfully by ${order.partner_name} after OTP verification.`
    });

    // Credit delivery partner earnings (₹45 per delivery + tips if any)
    const partner = db.data.users.find(u => u.id === partnerId);
    if (partner) {
      partner.total_deliveries = (partner.total_deliveries || 0) + 1;
      partner.earnings_today = (partner.earnings_today || 0) + 45;
    }

    // Audit log
    db.data.audit_logs.unshift({
      id: uuidv4(),
      action: 'ORDER_DELIVERED_OTP_VERIFIED',
      order_id: order.id,
      user_id: partnerId,
      details: `Order ${order.id} delivered via OTP verification.`,
      timestamp: new Date().toISOString()
    });

    db.save();
    return order;
  }

  // Sanitize order for delivery partner view (HIDE OTP!)
  sanitizeForPartner(order) {
    const copy = JSON.parse(JSON.stringify(order));
    delete copy.delivery_otp; // SECURE: never expose OTP to delivery partner
    return copy;
  }
}

const workflow = new OrderWorkflowManager();
module.exports = workflow;
