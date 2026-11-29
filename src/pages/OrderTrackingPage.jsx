import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Phone, 
  Bike, 
  Store, 
  ShieldCheck, 
  Printer, 
  Star, 
  RefreshCw, 
  ChevronLeft,
  AlertCircle,
  XCircle,
  Sparkles
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MobileBottomNav from '../components/MobileBottomNav';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const WORKFLOW_STEPS = [
  { key: 'placed', label: 'Order Placed', desc: 'Sent to restaurant for confirmation' },
  { key: 'restaurant_confirmed', label: 'Confirmed', desc: 'Kitchen accepted with prep time' },
  { key: 'preparing', label: 'Preparing', desc: 'Freshly cooking your food' },
  { key: 'ready_for_pickup', label: 'Ready for Pickup', desc: 'Packed and ready for partner' },
  { key: 'picked_up', label: 'Picked Up', desc: 'Partner received package' },
  { key: 'out_for_delivery', label: 'Out for Delivery', desc: 'Heading towards your location' },
  { key: 'delivered', label: 'Delivered', desc: 'Verified via customer OTP' }
];

export default function OrderTrackingPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addItem, clearCart } = useCart();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [reordering, setReordering] = useState(false);

  useEffect(() => {
    fetchOrder();
    const interval = setInterval(fetchOrder, 3500); // Live polling for instant state changes
    return () => clearInterval(interval);
  }, [id]);

  const fetchOrder = async () => {
    try {
      const token = localStorage.getItem('km_token');
      const res = await fetch(`/api/orders/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!res.ok) throw new Error('Order not found');
      const data = await res.json();
      setOrder(data.order);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('km_token');
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          order_id: order.id,
          rating: reviewRating,
          comment: reviewComment
        })
      });
      if (res.ok) {
        setReviewSubmitted(true);
        setTimeout(() => setReviewModalOpen(false), 1500);
      }
    } catch (err) {
      alert('Failed to submit review');
    }
  };

  const handleReorder = async () => {
    try {
      setReordering(true);
      // Fetch latest restaurant details to revalidate
      const res = await fetch(`/api/restaurants/${order.restaurant_id}`);
      if (!res.ok) throw new Error('Restaurant is currently unavailable');
      const restData = await res.json();

      if (!restData.restaurant.is_open || !restData.restaurant.is_accepting_orders) {
        alert('This restaurant is currently closed or not taking orders.');
        return;
      }

      clearCart();
      for (const ordItem of order.items) {
        const matchingDbItem = restData.items.find(i => i.id === ordItem.item_id);
        if (matchingDbItem && matchingDbItem.is_available) {
          addItem(matchingDbItem, restData.restaurant);
        }
      }
      navigate('/checkout');
    } catch (err) {
      alert(err.message || 'Error reordering');
    } finally {
      setReordering(false);
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF7F2]">
        <Header />
        <div className="max-w-3xl mx-auto px-4 py-12 space-y-4">
          <div className="h-40 rounded-3xl skeleton-loading" />
          <div className="h-64 rounded-3xl skeleton-loading" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#FAF7F2]">
        <Header />
        <div className="max-w-md mx-auto py-20 px-4 text-center">
          <h2 className="text-xl font-bold text-[#181A1F]">Order Not Found</h2>
          <Link to="/" className="mt-4 inline-block px-5 py-2.5 rounded-full bg-[#FF5A1F] text-white font-bold text-xs">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const currentStepIdx = WORKFLOW_STEPS.findIndex(s => s.key === order.status);
  const isRejected = order.status === 'rejected';
  const isDelivered = order.status === 'delivered';

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#181A1F] flex flex-col selection:bg-[#FF5A1F] selection:text-white">
      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-8 w-full">
        {/* Navigation back */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <Link to="/orders" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5E6470] hover:text-[#FF5A1F]">
            <ChevronLeft className="w-4 h-4" />
            <span>All Orders</span>
          </Link>

          <button
            onClick={handlePrintReceipt}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#EAE3D5] text-xs font-bold text-[#181A1F] hover:border-[#FF5A1F] transition-all shadow-sm"
          >
            <Printer className="w-3.5 h-3.5 text-[#FF5A1F]" />
            <span>Print Receipt</span>
          </button>
        </div>

        {/* ORDER HEADER & STATUS BANNER */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE3D5] shadow-sm mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#F2ECE1]">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black px-2.5 py-0.5 rounded-md bg-[#FFF2EC] text-[#FF5A1F]">
                  {order.id}
                </span>
                <span className="text-xs text-[#8E95A2]">
                  {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <h1 className="text-2xl font-black text-[#181A1F] mt-1.5">
                {order.restaurant_name}
              </h1>
              <p className="text-xs text-[#5E6470] mt-0.5">
                Delivery to: <strong className="text-[#181A1F]">{order.delivery_address?.area}, Warangal</strong>
              </p>
            </div>

            <div className="sm:text-right">
              <span className="text-xs text-[#8E95A2] block">Total Amount</span>
              <span className="text-2xl font-black text-[#181A1F]">₹{order.total_amount}</span>
              <span className={`inline-block mt-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                order.payment_status === 'completed'
                  ? 'bg-[#E6F7F5] text-[#0D9488]'
                  : order.payment_status === 'refunded'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-neutral-100 text-neutral-700'
              }`}>
                Payment: {order.payment_status.toUpperCase()} ({order.payment_method.toUpperCase()})
              </span>
            </div>
          </div>

          {/* Current Honest Status Message */}
          <div className={`mt-6 p-4 rounded-2xl flex items-start gap-3 ${
            isRejected
              ? 'bg-red-50 border border-red-200 text-red-700'
              : isDelivered
              ? 'bg-[#E6F7F5] border border-[#99F6E4] text-[#0D9488]'
              : 'bg-[#FFF2EC] border border-[#FFD5C2] text-[#FF5A1F]'
          }`}>
            <div className="w-8 h-8 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0">
              {isRejected ? (
                <XCircle className="w-5 h-5 text-red-600" />
              ) : isDelivered ? (
                <CheckCircle2 className="w-5 h-5 text-[#0D9488]" />
              ) : (
                <Clock className="w-5 h-5 text-[#FF5A1F] animate-spin" />
              )}
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-wider">
                Current Status
              </div>
              <div className="text-sm font-bold mt-0.5">
                {order.customer_status_message}
              </div>
              {order.prep_time_mins && !isDelivered && (
                <div className="text-xs text-[#5E6470] mt-1">
                  Estimated kitchen preparation time: ~{order.prep_time_mins} minutes.
                </div>
              )}
            </div>
          </div>

          {/* SECURE CUSTOMER DELIVERY OTP BANNER (MANDATORY REQUIREMENT) */}
          {!isDelivered && !isRejected && order.delivery_otp && (
            <div className="mt-6 p-5 rounded-3xl bg-gradient-to-r from-[#181A1F] to-[#2D3436] text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#FF5A1F] text-white flex items-center justify-center font-bold text-xl shadow-md shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#FF7A00] uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Secure Delivery OTP
                  </div>
                  <div className="text-xs text-[#D1D5DB] mt-0.5">
                    Share this code with your delivery partner only when you receive your package
                  </div>
                </div>
              </div>

              <div className="bg-white/10 px-6 py-3 rounded-2xl border border-white/20 text-center shrink-0">
                <span className="text-[10px] text-neutral-300 font-bold tracking-widest uppercase block">
                  Delivery OTP
                </span>
                <span className="text-3xl font-black tracking-widest text-[#FF7A00]">
                  {order.delivery_otp}
                </span>
              </div>
            </div>
          )}

          {/* Assigned Delivery Partner Details */}
          {order.partner_name && (
            <div className="mt-6 p-4 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D5] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#2563EB] text-white flex items-center justify-center font-bold shadow-md">
                  <Bike className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-extrabold text-[#181A1F]">
                    Assigned Delivery Partner: {order.partner_name}
                  </div>
                  <div className="text-[11px] text-[#5E6470]">
                    {order.partner_vehicle || 'Motorcycle'} • Warangal Express Fleet
                  </div>
                </div>
              </div>

              {order.partner_phone && (
                <a
                  href={`tel:${order.partner_phone}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#EAE3D5] text-xs font-bold text-[#2563EB] hover:bg-[#EFF6FF]"
                >
                  <Phone className="w-3.5 h-3.5" /> Call Partner
                </a>
              )}
            </div>
          )}
        </div>

        {/* WORKFLOW TIMELINE STEPPER */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE3D5] shadow-sm mb-6">
          <h2 className="text-base font-black text-[#181A1F] mb-6">
            Live Order Workflow Status
          </h2>

          <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#EAE3D5]">
            {WORKFLOW_STEPS.map((step, idx) => {
              const isPast = currentStepIdx > idx;
              const isCurrent = currentStepIdx === idx;
              const isPending = currentStepIdx < idx;

              return (
                <div key={step.key} className="relative flex items-start gap-4">
                  {/* Step Dot */}
                  <div className={`absolute -left-6 top-1 w-5 h-5 rounded-full border-2 flex items-center justify-center z-10 transition-all ${
                    isPast
                      ? 'bg-[#0D9488] border-[#0D9488] text-white'
                      : isCurrent
                      ? 'bg-[#FF5A1F] border-[#FF5A1F] text-white ring-4 ring-[#FF5A1F]/20'
                      : 'bg-white border-[#D1C7B5]'
                  }`}>
                    {isPast && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {isCurrent && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>

                  {/* Step Content */}
                  <div>
                    <h3 className={`text-xs font-black ${
                      isCurrent ? 'text-[#FF5A1F]' : isPast ? 'text-[#181A1F]' : 'text-[#8E95A2]'
                    }`}>
                      {step.label}
                    </h3>
                    <p className="text-[11px] text-[#5E6470] mt-0.5">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ORDER ITEMS & BREAKDOWN RECEIPT (Printable) */}
        <div id="printable-receipt" className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE3D5] shadow-sm mb-8">
          <div className="flex items-center justify-between pb-4 border-b border-[#F2ECE1] mb-4">
            <div>
              <h2 className="text-base font-black text-[#181A1F]">Order Receipt & Details</h2>
              <p className="text-xs text-[#5E6470]">Kite Meals Warangal • Official Order Summary</p>
            </div>
            <span className="text-xs font-mono font-bold text-[#8E95A2]">
              {order.payment_ref}
            </span>
          </div>

          <div className="divide-y divide-[#F2ECE1]">
            {order.items?.map((item, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-[#181A1F]">
                    {item.quantity}x {item.name}
                  </div>
                  {item.selected_variant && (
                    <div className="text-[10px] text-[#FF5A1F]">{item.selected_variant}</div>
                  )}
                  {item.selected_addons && item.selected_addons.length > 0 && (
                    <div className="text-[10px] text-[#5E6470]">
                      +{item.selected_addons.map(a => a.name).join(', ')}
                    </div>
                  )}
                </div>
                <div className="font-bold text-[#181A1F]">₹{item.price * item.quantity}</div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-[#F2ECE1] space-y-1.5 text-xs text-[#5E6470]">
            <div className="flex justify-between">
              <span>Item Subtotal</span>
              <span className="font-bold text-[#181A1F]">₹{order.subtotal}</span>
            </div>
            <div className="flex justify-between">
              <span>Packaging Charge</span>
              <span className="font-bold text-[#181A1F]">₹{order.packaging_charge}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Partner Fee</span>
              <span className="font-bold text-[#181A1F]">
                {order.delivery_charge === 0 ? 'FREE' : `₹${order.delivery_charge}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span>GST / Taxes (5%)</span>
              <span className="font-bold text-[#181A1F]">₹{order.tax}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-[#0D9488] font-bold">
                <span>Coupon Applied ({order.coupon_applied})</span>
                <span>-₹{order.discount}</span>
              </div>
            )}
            <div className="pt-2 border-t border-[#F2ECE1] flex justify-between items-center text-sm font-black text-[#181A1F]">
              <span>Total Paid</span>
              <span className="text-base text-[#FF5A1F]">₹{order.total_amount}</span>
            </div>
          </div>
        </div>

        {/* POST-DELIVERY ACTIONS & REORDER */}
        <div className="flex flex-wrap items-center gap-3">
          {isDelivered && (
            <button
              onClick={() => setReviewModalOpen(true)}
              className="px-5 py-2.5 rounded-2xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all"
            >
              <Star className="w-4 h-4 fill-white" />
              <span>Leave Restaurant Review</span>
            </button>
          )}

          <button
            onClick={handleReorder}
            disabled={reordering}
            className="px-5 py-2.5 rounded-2xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${reordering ? 'animate-spin' : ''}`} />
            <span>{reordering ? 'Validating Prices...' : 'Reorder Dishes'}</span>
          </button>
        </div>
      </main>

      {/* Review Modal */}
      {reviewModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#EAE3D5]">
            <h3 className="text-base font-black text-[#181A1F]">
              Rate {order.restaurant_name}
            </h3>
            <p className="text-xs text-[#5E6470] mt-0.5">
              How was your meal delivered to {order.delivery_address?.area}?
            </p>

            {reviewSubmitted ? (
              <div className="py-6 text-center text-[#0D9488] font-bold text-sm">
                ✓ Thank you! Review submitted.
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setReviewRating(star)}
                      className="p-1 text-2xl transition-transform hover:scale-110"
                    >
                      <Star className={`w-7 h-7 ${star <= reviewRating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#D1C7B5]'}`} />
                    </button>
                  ))}
                </div>

                <textarea
                  rows="3"
                  placeholder="Write a comment about food quality, taste and packaging..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full p-3 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D5] text-xs text-[#181A1F] focus:outline-none focus:border-[#FF5A1F]"
                />

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-[#0D9488] text-white font-bold text-xs"
                  >
                    Submit Review
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-[#FAF7F2] text-[#5E6470] font-bold text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
