const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const db = require('./db');
const { generateToken, authenticate, optionalAuth, requireRole } = require('./auth');
const workflow = require('./orderWorkflow');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Public settings endpoint
app.get('/api/settings', (req, res) => {
  res.json({
    settings: db.data.system_settings,
    zones: db.data.delivery_zones.filter(z => z.is_active)
  });
});

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password, expectedRole } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = db.data.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  if (user.status === 'suspended') {
    return res.status(403).json({ error: 'Account has been suspended. Please contact admin support.' });
  }

  const isValid = bcrypt.compareSync(password, user.password_hash);
  if (!isValid) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  // If specific role login page is used, verify role match
  if (expectedRole && user.role !== expectedRole) {
    return res.status(403).json({
      error: `This account is registered as '${user.role}', not '${expectedRole}'. Please use the appropriate login portal.`
    });
  }

  // Find associated restaurant if user is a restaurant owner
  let restaurant = null;
  if (user.role === 'restaurant') {
    restaurant = db.data.restaurants.find(r => r.owner_user_id === user.id);
  }

  const token = generateToken(user);
  res.json({
    message: 'Login successful',
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      is_online: user.is_online,
      current_zone: user.current_zone,
      vehicle_type: user.vehicle_type,
      addresses: user.addresses || []
    },
    restaurant: restaurant ? { id: restaurant.id, name: restaurant.name, slug: restaurant.slug } : null
  });
});

// Register
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, phone, role = 'customer', vehicle_type, zone } = req.body;
  if (!name || !email || !password || !phone) {
    return res.status(400).json({ error: 'Name, email, password, and phone are required' });
  }

  const existing = db.data.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
  if (existing) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  const salt = bcrypt.genSaltSync(10);
  const password_hash = bcrypt.hashSync(password, salt);

  const newUser = {
    id: `usr-${uuidv4().slice(0, 8)}`,
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password_hash,
    role: ['customer', 'delivery_partner'].includes(role) ? role : 'customer',
    phone: phone.trim(),
    status: 'active',
    is_online: role === 'delivery_partner' ? true : undefined,
    current_zone: zone || 'Hanamkonda',
    vehicle_type: vehicle_type || (role === 'delivery_partner' ? 'Motorcycle' : undefined),
    addresses: role === 'customer' ? [
      {
        id: `addr-${uuidv4().slice(0, 6)}`,
        title: 'Home',
        area: zone || 'Hanamkonda',
        street: 'Main Road',
        landmark: 'Near Bus Station',
        pincode: '506001',
        is_default: true
      }
    ] : [],
    created_at: new Date().toISOString()
  };

  db.data.users.push(newUser);
  db.save();

  const token = generateToken(newUser);
  res.status(201).json({
    message: 'Registration successful',
    token,
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      phone: newUser.phone,
      addresses: newUser.addresses || []
    }
  });
});

// Get current user profile
app.get('/api/auth/me', authenticate, (req, res) => {
  const user = req.user;
  let restaurant = null;
  if (user.role === 'restaurant') {
    restaurant = db.data.restaurants.find(r => r.owner_user_id === user.id);
  }

  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      is_online: user.is_online,
      current_zone: user.current_zone,
      vehicle_type: user.vehicle_type,
      addresses: user.addresses || [],
      earnings_today: user.earnings_today || 0,
      total_deliveries: user.total_deliveries || 0
    },
    restaurant: restaurant || null
  });
});

// Update profile / addresses
app.put('/api/auth/profile', authenticate, (req, res) => {
  const user = req.user;
  const { name, phone, addresses, is_online, current_zone, vehicle_type } = req.body;

  if (name) user.name = name.trim();
  if (phone) user.phone = phone.trim();
  if (Array.isArray(addresses)) user.addresses = addresses;
  if (typeof is_online === 'boolean') user.is_online = is_online;
  if (current_zone) user.current_zone = current_zone;
  if (vehicle_type) user.vehicle_type = vehicle_type;

  db.save();
  res.json({ message: 'Profile updated successfully', user });
});

// ==========================================
// RESTAURANT DISCOVERY & MENU ROUTES
// ==========================================

// List restaurants with filters
app.get('/api/restaurants', (req, res) => {
  const { zone, search, cuisine, isVeg, sort, filter } = req.query;
  let list = db.data.restaurants.filter(r => r.is_open);

  // Search by name, cuisine, or dishes
  if (search && search.trim()) {
    const q = search.toLowerCase().trim();
    list = list.filter(r => {
      const matchName = r.name.toLowerCase().includes(q);
      const matchCuisine = (r.cuisines || []).some(c => c.toLowerCase().includes(q));
      // Check dishes from this restaurant
      const matchDish = db.data.menu_items
        .filter(m => m.restaurant_id === r.id)
        .some(m => m.name.toLowerCase().includes(q));
      return matchName || matchCuisine || matchDish;
    });
  }

  // Filter by cuisine or category of dishes
  if (cuisine && cuisine !== 'All') {
    const cLower = cuisine.toLowerCase().trim();
    list = list.filter(r => {
      const matchCuisine = (r.cuisines || []).some(c => c.toLowerCase().includes(cLower) || cLower.includes(c.toLowerCase()));
      const matchDishCategory = db.data.menu_items
        .filter(m => m.restaurant_id === r.id)
        .some(m => (m.category || '').toLowerCase().includes(cLower) || cLower.includes((m.category || '').toLowerCase()));
      return matchCuisine || matchDishCategory;
    });
  }

  // Filter veg only
  if (isVeg === 'true') {
    list = list.filter(r => r.is_veg_only === true);
  }

  // Quick filters
  if (filter === 'local_favourite') {
    list = list.filter(r => r.is_local_favourite);
  } else if (filter === 'popular') {
    list = list.filter(r => r.is_popular);
  }

  // Sorting
  if (sort === 'rating') {
    list.sort((a, b) => b.avg_rating - a.avg_rating);
  } else if (sort === 'delivery_time') {
    list.sort((a, b) => parseInt(a.delivery_time_mins) - parseInt(b.delivery_time_mins));
  } else if (sort === 'cost_low') {
    list.sort((a, b) => a.cost_for_two - b.cost_for_two);
  } else if (sort === 'cost_high') {
    list.sort((a, b) => b.cost_for_two - a.cost_for_two);
  }

  // Prioritize restaurants in current zone without hiding other open restaurants in Warangal
  if (zone && zone !== 'All' && zone !== 'all') {
    const inZone = list.filter(r => r.zone.toLowerCase() === zone.toLowerCase());
    const outZone = list.filter(r => r.zone.toLowerCase() !== zone.toLowerCase());
    list = [...inZone, ...outZone];
  }

  res.json({
    total: list.length,
    restaurants: list
  });
});

// List dishes across Warangal restaurants by category, search, or veg filter
app.get('/api/dishes', (req, res) => {
  const { category, search, isVeg, sort } = req.query;
  let items = db.data.menu_items.filter(item => item.is_available !== false);

  if (category && category !== 'All' && category !== 'all') {
    const catLower = category.toLowerCase().trim();
    items = items.filter(item => {
      const itemCat = (item.category || item.category_name || '').toLowerCase().trim();
      return itemCat === catLower || itemCat.includes(catLower) || catLower.includes(itemCat);
    });
  }

  if (isVeg === 'true') {
    items = items.filter(item => item.is_veg === true);
  }

  if (search && search.trim()) {
    const q = search.toLowerCase().trim();
    items = items.filter(item =>
      item.name.toLowerCase().includes(q) ||
      (item.description && item.description.toLowerCase().includes(q))
    );
  }

  // Attach restaurant details
  const enriched = items.map(item => {
    const rest = db.data.restaurants.find(r => r.id === item.restaurant_id);
    return {
      ...item,
      restaurant: rest ? {
        id: rest.id,
        name: rest.name,
        slug: rest.slug,
        zone: rest.zone,
        avg_rating: rest.avg_rating,
        delivery_time_mins: rest.delivery_time_mins,
        cost_for_two: rest.cost_for_two,
        image_url: rest.image_url
      } : null
    };
  });

  if (sort === 'price_low') {
    enriched.sort((a, b) => a.price - b.price);
  } else if (sort === 'price_high') {
    enriched.sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    enriched.sort((a, b) => (b.restaurant?.avg_rating || 0) - (a.restaurant?.avg_rating || 0));
  }

  res.json({
    total: enriched.length,
    dishes: enriched
  });
});

// Get restaurant detail with categories and items
app.get('/api/restaurants/:id', (req, res) => {
  const restaurant = db.data.restaurants.find(r => r.id === req.params.id || r.slug === req.params.id);
  if (!restaurant) {
    return res.status(404).json({ error: 'Restaurant not found' });
  }

  const categories = db.data.menu_categories
    .filter(c => c.restaurant_id === restaurant.id && c.is_active)
    .sort((a, b) => a.display_order - b.display_order);

  const items = db.data.menu_items.filter(i => i.restaurant_id === restaurant.id);
  const reviews = (db.data.reviews || []).filter(rev => rev.restaurant_id === restaurant.id);

  res.json({
    restaurant,
    categories,
    items,
    reviews
  });
});

// Update restaurant settings (e.g. toggle open/closed, accepting orders, prep times)
app.put('/api/restaurants/:id', authenticate, (req, res) => {
  const restaurant = db.data.restaurants.find(r => r.id === req.params.id);
  if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });

  // Guard: Must be admin or the restaurant owner
  if (req.user.role !== 'admin' && restaurant.owner_user_id !== req.user.id) {
    return res.status(403).json({ error: 'Unauthorized to edit this restaurant' });
  }

  const {
    name, tagline, description, phone, email, address, zone,
    is_open, is_accepting_orders, is_veg_only, delivery_radius_km,
    packaging_charge, opening_hours, cuisines, cost_for_two, delivery_time_mins,
    image_url, banner_url, is_demo
  } = req.body;

  if (name !== undefined) restaurant.name = name;
  if (tagline !== undefined) restaurant.tagline = tagline;
  if (description !== undefined) restaurant.description = description;
  if (phone !== undefined) restaurant.phone = phone;
  if (email !== undefined) restaurant.email = email;
  if (address !== undefined) restaurant.address = address;
  if (zone !== undefined) restaurant.zone = zone;
  if (is_open !== undefined) restaurant.is_open = is_open;
  if (is_accepting_orders !== undefined) restaurant.is_accepting_orders = is_accepting_orders;
  if (is_veg_only !== undefined) restaurant.is_veg_only = is_veg_only;
  if (delivery_radius_km !== undefined) restaurant.delivery_radius_km = Number(delivery_radius_km);
  if (packaging_charge !== undefined) restaurant.packaging_charge = Number(packaging_charge);
  if (opening_hours !== undefined) restaurant.opening_hours = opening_hours;
  if (Array.isArray(cuisines)) restaurant.cuisines = cuisines;
  if (cost_for_two !== undefined) restaurant.cost_for_two = Number(cost_for_two);
  if (delivery_time_mins !== undefined) restaurant.delivery_time_mins = delivery_time_mins;
  if (image_url) restaurant.image_url = image_url;
  if (banner_url) restaurant.banner_url = banner_url;
  if (is_demo !== undefined) restaurant.is_demo = is_demo;

  db.save();
  res.json({ message: 'Restaurant updated successfully', restaurant });
});

// Add Menu Item
app.post('/api/restaurants/:id/menu', authenticate, (req, res) => {
  const restaurant = db.data.restaurants.find(r => r.id === req.params.id);
  if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });

  if (req.user.role !== 'admin' && restaurant.owner_user_id !== req.user.id) {
    return res.status(403).json({ error: 'Unauthorized to add menu items' });
  }

  const { name, category_id, description, price, is_veg, image_url, prep_time_mins, variants, addons } = req.body;
  if (!name || price === undefined) {
    return res.status(400).json({ error: 'Name and price are required' });
  }

  const newItem = {
    id: `item-${uuidv4().slice(0, 8)}`,
    restaurant_id: restaurant.id,
    category_id: category_id || (db.data.menu_categories.find(c => c.restaurant_id === restaurant.id)?.id || 'cat-gen'),
    name: name.trim(),
    description: description || '',
    price: Number(price),
    is_veg: Boolean(is_veg),
    image_url: image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80',
    is_available: true,
    prep_time_mins: Number(prep_time_mins) || 15,
    has_variants: Array.isArray(variants) && variants.length > 0,
    variants: Array.isArray(variants) ? variants : [],
    addons: Array.isArray(addons) ? addons : []
  };

  db.data.menu_items.push(newItem);
  db.save();

  res.status(201).json({ message: 'Menu item created successfully', item: newItem });
});

// Update Menu Item (or toggle availability)
app.put('/api/restaurants/:id/menu/:itemId', authenticate, (req, res) => {
  const restaurant = db.data.restaurants.find(r => r.id === req.params.id);
  if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });

  if (req.user.role !== 'admin' && restaurant.owner_user_id !== req.user.id) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  const item = db.data.menu_items.find(i => i.id === req.params.itemId && i.restaurant_id === restaurant.id);
  if (!item) return res.status(404).json({ error: 'Menu item not found' });

  const { name, category_id, description, price, is_veg, is_available, image_url, prep_time_mins, variants, addons } = req.body;

  if (name !== undefined) item.name = name.trim();
  if (category_id !== undefined) item.category_id = category_id;
  if (description !== undefined) item.description = description;
  if (price !== undefined) item.price = Number(price);
  if (is_veg !== undefined) item.is_veg = Boolean(is_veg);
  if (is_available !== undefined) item.is_available = Boolean(is_available);
  if (image_url !== undefined) item.image_url = image_url;
  if (prep_time_mins !== undefined) item.prep_time_mins = Number(prep_time_mins);
  if (variants !== undefined) {
    item.variants = variants;
    item.has_variants = variants.length > 0;
  }
  if (addons !== undefined) item.addons = addons;

  db.save();
  res.json({ message: 'Menu item updated successfully', item });
});

// Delete Menu Item
app.delete('/api/restaurants/:id/menu/:itemId', authenticate, (req, res) => {
  const restaurant = db.data.restaurants.find(r => r.id === req.params.id);
  if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });

  if (req.user.role !== 'admin' && restaurant.owner_user_id !== req.user.id) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  const index = db.data.menu_items.findIndex(i => i.id === req.params.itemId && i.restaurant_id === restaurant.id);
  if (index === -1) return res.status(404).json({ error: 'Menu item not found' });

  db.data.menu_items.splice(index, 1);
  db.save();
  res.json({ message: 'Menu item deleted successfully' });
});

// Categories Management
app.post('/api/restaurants/:id/categories', authenticate, (req, res) => {
  const restaurant = db.data.restaurants.find(r => r.id === req.params.id);
  if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });

  if (req.user.role !== 'admin' && restaurant.owner_user_id !== req.user.id) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Category name required' });

  const newCat = {
    id: `cat-${uuidv4().slice(0, 8)}`,
    restaurant_id: restaurant.id,
    name: name.trim(),
    display_order: db.data.menu_categories.filter(c => c.restaurant_id === restaurant.id).length + 1,
    is_active: true
  };

  db.data.menu_categories.push(newCat);
  db.save();
  res.status(201).json({ message: 'Category created', category: newCat });
});

// ==========================================
// COUPONS & BANNERS ROUTES
// ==========================================

app.get('/api/banners', (req, res) => {
  res.json({ banners: db.data.banners.filter(b => b.is_active) });
});

app.get('/api/coupons', (req, res) => {
  res.json({ coupons: db.data.coupons.filter(c => c.is_active) });
});

app.post('/api/coupons/validate', (req, res) => {
  const { code, subtotal } = req.body;
  if (!code) return res.status(400).json({ error: 'Coupon code required' });

  const coupon = db.data.coupons.find(c => c.code.toUpperCase() === code.toUpperCase().trim() && c.is_active);
  if (!coupon) {
    return res.status(404).json({ valid: false, message: 'Invalid or expired coupon code' });
  }

  const orderSubtotal = Number(subtotal) || 0;
  if (coupon.min_order_value && orderSubtotal < coupon.min_order_value) {
    return res.status(400).json({
      valid: false,
      message: `Minimum order value of ₹${coupon.min_order_value} required for ${coupon.code}. Add ₹${coupon.min_order_value - orderSubtotal} more.`
    });
  }

  let discount = 0;
  if (coupon.discount_percent) {
    discount = Math.round((orderSubtotal * coupon.discount_percent) / 100);
    if (coupon.max_discount && discount > coupon.max_discount) {
      discount = coupon.max_discount;
    }
  } else if (coupon.discount_amount) {
    discount = coupon.discount_amount;
  }

  res.json({
    valid: true,
    code: coupon.code,
    discount,
    description: coupon.description
  });
});

// ==========================================
// ORDER WORKFLOW ROUTES
// ==========================================

// Customer checkout - place new order
app.post('/api/orders', authenticate, (req, res) => {
  try {
    const {
      restaurant_id,
      items,
      delivery_address,
      cooking_instructions,
      delivery_instructions,
      coupon_code,
      payment_method,
      payment_ref
    } = req.body;

    if (!restaurant_id || !Array.isArray(items) || items.length === 0 || !delivery_address) {
      return res.status(400).json({ error: 'Missing required order details' });
    }

    const restaurant = db.data.restaurants.find(r => r.id === restaurant_id);
    if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });

    // Server-side calculation & validation of totals
    let subtotal = 0;
    for (const orderItem of items) {
      const dbItem = db.data.menu_items.find(m => m.id === orderItem.id && m.restaurant_id === restaurant.id);
      if (!dbItem) {
        return res.status(400).json({ error: `Item ${orderItem.name} is not available at this restaurant` });
      }
      if (!dbItem.is_available) {
        return res.status(400).json({ error: `Item '${dbItem.name}' is currently out of stock` });
      }

      let itemPrice = dbItem.price;
      if (orderItem.selectedVariant) {
        const foundVariant = (dbItem.variants || []).find(v => v.name === orderItem.selectedVariant.name);
        if (foundVariant) itemPrice = foundVariant.price;
      }
      if (Array.isArray(orderItem.selectedAddons)) {
        for (const addon of orderItem.selectedAddons) {
          itemPrice += Number(addon.price || 0);
        }
      }
      subtotal += itemPrice * (orderItem.quantity || 1);
    }

    const packagingCharge = restaurant.packaging_charge || 20;
    
    // Delivery fee calculation based on zone
    const zoneObj = db.data.delivery_zones.find(z => z.name.toLowerCase() === (delivery_address.area || '').toLowerCase());
    let deliveryCharge = zoneObj ? zoneObj.delivery_fee : 35;
    if (subtotal >= db.data.system_settings.free_delivery_threshold) {
      deliveryCharge = 0;
    }

    // Coupon calculation
    let discount = 0;
    if (coupon_code) {
      const coupon = db.data.coupons.find(c => c.code.toUpperCase() === coupon_code.toUpperCase().trim() && c.is_active);
      if (coupon && (!coupon.min_order_value || subtotal >= coupon.min_order_value)) {
        if (coupon.discount_percent) {
          discount = Math.round((subtotal * coupon.discount_percent) / 100);
          if (coupon.max_discount && discount > coupon.max_discount) discount = coupon.max_discount;
        } else if (coupon.discount_amount) {
          discount = coupon.discount_amount;
        }
      }
    }

    const tax = Math.round((subtotal * 0.05)); // 5% GST
    const totalAmount = Math.max(0, subtotal + packagingCharge + deliveryCharge + tax - discount);

    // Create order using workflow engine
    const order = workflow.createOrder({
      customerId: req.user.id,
      customerName: req.user.name,
      customerPhone: req.user.phone,
      restaurantId: restaurant.id,
      items,
      deliveryAddress: delivery_address,
      cookingInstructions: cooking_instructions,
      deliveryInstructions: delivery_instructions,
      subtotal,
      packagingCharge,
      deliveryCharge,
      tax,
      discount,
      couponApplied: discount > 0 ? coupon_code : null,
      totalAmount,
      paymentMethod: payment_method || 'online',
      paymentStatus: payment_method === 'cod' ? 'pending' : 'completed',
      paymentRef: payment_ref
    });

    res.status(201).json({
      message: 'Order placed successfully',
      order: {
        ...order,
        delivery_otp: order.delivery_otp // Customer receives their OTP
      }
    });
  } catch (err) {
    console.error('Error placing order:', err);
    res.status(500).json({ error: err.message || 'Failed to place order' });
  }
});

// List orders with strict role isolation
app.get('/api/orders', authenticate, (req, res) => {
  const user = req.user;
  let userOrders = [];

  if (user.role === 'customer') {
    userOrders = db.data.orders.filter(o => o.customer_id === user.id);
  } else if (user.role === 'restaurant') {
    // Strictly isolate to only this restaurant's orders!
    const restaurant = db.data.restaurants.find(r => r.owner_user_id === user.id);
    if (restaurant) {
      userOrders = db.data.orders.filter(o => o.restaurant_id === restaurant.id);
    }
  } else if (user.role === 'delivery_partner') {
    userOrders = db.data.orders
      .filter(o => o.delivery_partner_id === user.id)
      .map(o => workflow.sanitizeForPartner(o)); // Delivery partner MUST NOT see customer OTP in list
  } else if (user.role === 'admin') {
    userOrders = db.data.orders;
  }

  res.json({ orders: userOrders });
});

// Get specific order details
app.get('/api/orders/:id', authenticate, (req, res) => {
  const order = db.data.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  const user = req.user;

  // Authorization check
  const isCustomer = user.id === order.customer_id;
  const isRestaurantOwner = db.data.restaurants.some(r => r.id === order.restaurant_id && r.owner_user_id === user.id);
  const isAssignedPartner = user.id === order.delivery_partner_id;
  const isAdmin = user.role === 'admin';

  if (!isCustomer && !isRestaurantOwner && !isAssignedPartner && !isAdmin) {
    return res.status(403).json({ error: 'Access denied to this order' });
  }

  // Sanitization rule: Delivery partner must NEVER see the OTP!
  if (isAssignedPartner && !isCustomer && !isAdmin) {
    return res.json({ order: workflow.sanitizeForPartner(order) });
  }

  // Customer, restaurant, or admin gets order (Customer sees their OTP to show upon delivery)
  res.json({ order });
});

// Restaurant actions: Accept order
app.post('/api/orders/:id/restaurant/accept', authenticate, requireRole('restaurant', 'admin'), (req, res) => {
  try {
    const { prep_time_mins = 25 } = req.body;
    const order = workflow.restaurantAcceptOrder(req.params.id, req.user.id, prep_time_mins);
    res.json({ message: 'Order accepted and in preparation', order });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Restaurant actions: Reject order
app.post('/api/orders/:id/restaurant/reject', authenticate, requireRole('restaurant', 'admin'), (req, res) => {
  try {
    const { reason = 'Items unavailable' } = req.body;
    const order = workflow.restaurantRejectOrder(req.params.id, req.user.id, reason);
    res.json({ message: 'Order rejected', order });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Restaurant actions: Mark ready for pickup
app.post('/api/orders/:id/restaurant/ready', authenticate, requireRole('restaurant', 'admin'), (req, res) => {
  try {
    const order = workflow.restaurantMarkReady(req.params.id, req.user.id);
    res.json({ message: 'Order is ready for pickup', order });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ==========================================
// DELIVERY PARTNER WORKFLOW ROUTES
// ==========================================

// Get pending offers for delivery partner
app.get('/api/delivery/offers', authenticate, requireRole('delivery_partner'), (req, res) => {
  const partnerId = req.user.id;
  const now = new Date();

  // Find active assignments offered to this partner that haven't expired
  const offers = (db.data.delivery_assignments || []).filter(a => 
    a.partner_id === partnerId && 
    a.status === 'offered' &&
    new Date(a.expires_at) > now
  );

  const enrichedOffers = offers.map(offer => {
    const order = db.data.orders.find(o => o.id === offer.order_id);
    return {
      assignment_id: offer.id,
      order_id: offer.order_id,
      expires_at: offer.expires_at,
      restaurant_name: order ? order.restaurant_name : 'Restaurant',
      restaurant_address: order ? order.restaurant_address : '',
      delivery_area: order ? order.delivery_address.area : '',
      items_count: order ? order.items.length : 0,
      total_amount: order ? order.total_amount : 0,
      estimated_earnings: 45
    };
  });

  res.json({ offers: enrichedOffers });
});

// Partner accepts delivery offer
app.post('/api/delivery/offers/:assignmentId/accept', authenticate, requireRole('delivery_partner'), (req, res) => {
  try {
    const result = workflow.partnerAcceptOffer(req.params.assignmentId, req.user.id);
    res.json({
      message: 'Delivery offer accepted',
      order: workflow.sanitizeForPartner(result.order)
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Partner declines delivery offer
app.post('/api/delivery/offers/:assignmentId/decline', authenticate, requireRole('delivery_partner'), (req, res) => {
  try {
    const assignment = workflow.partnerDeclineOffer(req.params.assignmentId, req.user.id, req.body.reason);
    res.json({ message: 'Delivery offer declined', assignment });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Partner confirms pickup at restaurant
app.post('/api/delivery/orders/:id/pickup', authenticate, requireRole('delivery_partner'), (req, res) => {
  try {
    const order = workflow.partnerConfirmPickup(req.params.id, req.user.id);
    res.json({
      message: 'Order picked up. You are out for delivery.',
      order: workflow.sanitizeForPartner(order)
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Partner enters and verifies customer delivery OTP
app.post('/api/delivery/orders/:id/verify-otp', authenticate, requireRole('delivery_partner'), (req, res) => {
  try {
    const { otp } = req.body;
    if (!otp) return res.status(400).json({ error: 'Please enter the customer 6-digit delivery OTP' });

    const order = workflow.verifyDeliveryOTP(req.params.id, req.user.id, otp);
    res.json({
      message: 'Delivery OTP verified successfully! Order completed.',
      order: workflow.sanitizeForPartner(order)
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Partner toggle online/offline
app.post('/api/delivery/status', authenticate, requireRole('delivery_partner'), (req, res) => {
  const { is_online } = req.body;
  req.user.is_online = Boolean(is_online);
  db.save();
  res.json({ message: `Status updated to ${req.user.is_online ? 'Online' : 'Offline'}`, is_online: req.user.is_online });
});

// ==========================================
// ADMIN DASHBOARD ROUTES
// ==========================================

// Admin overview KPIs
app.get('/api/admin/overview', authenticate, requireRole('admin'), (req, res) => {
  const totalOrders = db.data.orders.length;
  const deliveredOrders = db.data.orders.filter(o => o.status === 'delivered');
  const grossSales = db.data.orders
    .filter(o => o.payment_status === 'completed')
    .reduce((sum, o) => sum + (o.total_amount || 0), 0);

  const activeRestaurants = db.data.restaurants.filter(r => r.is_open).length;
  const onlinePartners = db.data.users.filter(u => u.role === 'delivery_partner' && u.is_online).length;
  const totalCustomers = db.data.users.filter(u => u.role === 'customer').length;

  res.json({
    kpis: {
      grossSales,
      totalOrders,
      deliveredOrdersCount: deliveredOrders.length,
      activeRestaurants,
      onlinePartners,
      totalCustomers
    },
    recentOrders: db.data.orders.slice(0, 10),
    restaurants: db.data.restaurants,
    deliveryPartners: db.data.users.filter(u => u.role === 'delivery_partner'),
    auditLogs: (db.data.audit_logs || []).slice(0, 20)
  });
});

// Admin manual partner assignment or reassignment
app.put('/api/admin/orders/:id/assign', authenticate, requireRole('admin'), (req, res) => {
  const { partner_id } = req.body;
  const order = db.data.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  const partner = db.data.users.find(u => u.id === partner_id && u.role === 'delivery_partner');
  if (!partner) return res.status(404).json({ error: 'Delivery partner not found' });

  order.delivery_partner_id = partner.id;
  order.partner_name = partner.name;
  order.partner_phone = partner.phone;
  order.partner_vehicle = partner.vehicle_type || 'Motorcycle';
  order.customer_status_message = `Delivery partner ${partner.name} assigned by Kite Meals dispatch.`;
  order.status_timeline.push({
    status: 'partner_reassigned_by_admin',
    time: new Date().toISOString(),
    note: `Manually assigned to partner ${partner.name} by Admin.`
  });

  db.data.audit_logs.unshift({
    id: uuidv4(),
    action: 'ADMIN_MANUAL_ASSIGNMENT',
    order_id: order.id,
    user_id: req.user.id,
    details: `Assigned order ${order.id} to partner ${partner.name}`,
    timestamp: new Date().toISOString()
  });

  db.save();
  res.json({ message: 'Partner assigned successfully', order });
});

// Admin add new restaurant
app.post('/api/admin/restaurants', authenticate, requireRole('admin'), (req, res) => {
  const { name, tagline, description, address, zone, phone, email, cuisines, cost_for_two, delivery_time_mins, is_veg_only, is_demo } = req.body;
  if (!name || !address || !zone) {
    return res.status(400).json({ error: 'Name, address, and zone are required' });
  }

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const newRest = {
    id: `rest-${uuidv4().slice(0, 8)}`,
    name: name.trim(),
    slug,
    owner_user_id: req.user.id,
    tagline: tagline || 'Warangal Local Delicacy',
    description: description || '',
    phone: phone || '+91 870 200 0000',
    email: email || `${slug}@kitemeals.in`,
    address: address.trim(),
    zone: zone.trim(),
    lat: 18.0000,
    lng: 79.5600,
    image_url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80',
    banner_url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80',
    cuisines: Array.isArray(cuisines) ? cuisines : ['South Indian', 'Biryani'],
    avg_rating: 4.5,
    rating_count: 1,
    cost_for_two: Number(cost_for_two) || 300,
    delivery_time_mins: delivery_time_mins || '25-35',
    is_veg_only: Boolean(is_veg_only),
    is_open: true,
    is_accepting_orders: true,
    is_demo: is_demo !== undefined ? Boolean(is_demo) : true,
    is_local_favourite: false,
    is_popular: false,
    delivery_radius_km: 10,
    packaging_charge: 20,
    opening_hours: '10:00 AM - 11:00 PM',
    created_at: new Date().toISOString()
  };

  db.data.restaurants.push(newRest);
  db.save();
  res.status(201).json({ message: 'Restaurant onboarded successfully', restaurant: newRest });
});

// Admin update system settings
app.put('/api/admin/settings', authenticate, requireRole('admin'), (req, res) => {
  const { settings, zones } = req.body;
  if (settings) {
    db.data.system_settings = { ...db.data.system_settings, ...settings };
  }
  if (Array.isArray(zones)) {
    db.data.delivery_zones = zones;
  }
  db.save();
  res.json({ message: 'Settings saved', settings: db.data.system_settings, zones: db.data.delivery_zones });
});

// ==========================================
// REVIEWS & SUPPORT ROUTES
// ==========================================

// Submit review after delivery
app.post('/api/reviews', authenticate, (req, res) => {
  const { order_id, rating, comment } = req.body;
  const order = db.data.orders.find(o => o.id === order_id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  if (order.customer_id !== req.user.id) {
    return res.status(403).json({ error: 'You can only review your own orders' });
  }

  if (order.status !== 'delivered') {
    return res.status(400).json({ error: 'Reviews can only be submitted after successful delivery' });
  }

  const existing = (db.data.reviews || []).find(r => r.order_id === order_id);
  if (existing) {
    return res.status(400).json({ error: 'You have already submitted a review for this order' });
  }

  const review = {
    id: `rev-${uuidv4().slice(0, 8)}`,
    order_id,
    restaurant_id: order.restaurant_id,
    customer_id: req.user.id,
    customer_name: req.user.name,
    rating: Number(rating) || 5,
    comment: comment || '',
    created_at: new Date().toISOString()
  };

  db.data.reviews.push(review);

  // Recalculate restaurant avg rating
  const restReviews = db.data.reviews.filter(r => r.restaurant_id === order.restaurant_id);
  const avg = restReviews.reduce((sum, r) => sum + r.rating, 0) / restReviews.length;
  const restaurant = db.data.restaurants.find(r => r.id === order.restaurant_id);
  if (restaurant) {
    restaurant.avg_rating = Math.round(avg * 10) / 10;
    restaurant.rating_count = restReviews.length;
  }

  db.save();
  res.status(201).json({ message: 'Thank you! Your review was recorded.', review });
});

// Submit support ticket
app.post('/api/support', authenticate, (req, res) => {
  const { order_id, subject, message } = req.body;
  if (!subject || !message) return res.status(400).json({ error: 'Subject and message are required' });

  const ticket = {
    id: `tkt-${uuidv4().slice(0, 8)}`,
    user_id: req.user.id,
    user_name: req.user.name,
    user_email: req.user.email,
    order_id: order_id || null,
    subject: subject.trim(),
    message: message.trim(),
    status: 'open',
    reply: null,
    created_at: new Date().toISOString()
  };

  db.data.support_tickets.push(ticket);
  db.save();
  res.status(201).json({ message: 'Support ticket submitted. Our Warangal team will assist you shortly.', ticket });
});

// ==========================================
// SERVE CLIENT ASSETS IN PRODUCTION
// ==========================================

const publicPath = path.join(__dirname, '..', 'public');
if (require('fs').existsSync(publicPath)) {
  app.use(express.static(publicPath));
}

const distPath = path.join(__dirname, '..', 'dist');
if (require('fs').existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(distPath, 'index.html'));
    }
  });
}

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 Kite Meals API Server running on port ${PORT}`);
  console.log(`📍 Serving Warangal, Telangana - Client: Ranjith Kumar`);
  console.log(`====================================================`);
});
