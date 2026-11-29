import React, { useState, useEffect } from 'react';
import { 
  Bike, 
  MapPin, 
  Phone, 
  Store, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  DollarSign, 
  AlertCircle, 
  Power,
  Navigation,
  KeyRound
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function DeliveryPartnerDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isOnline, setIsOnline] = useState(user?.is_online ?? true);
  const [offers, setOffers] = useState([]);
  const [activeOrders, setActiveOrders] = useState([]);
  const [completedOrders, setCompletedOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // OTP Verification Modal
  const [otpModalOrder, setOtpModalOrder] = useState(null);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  useEffect(() => {
    if (user && user.role !== 'delivery_partner' && user.role !== 'admin') {
      navigate('/delivery-partner/login');
      return;
    }
    fetchPartnerData();
    const interval = setInterval(fetchPartnerData, 3500); // Poll for live dispatch offers
    return () => clearInterval(interval);
  }, [user]);

  const fetchPartnerData = async () => {
    try {
      const token = localStorage.getItem('km_token');
      const authHeaders = { Authorization: `Bearer ${token}` };

      // 1. Fetch pending offers
      const offRes = await fetch('/api/delivery/offers', { headers: authHeaders });
      if (offRes.ok) {
        const offData = await offRes.json();
        setOffers(offData.offers || []);
      }

      // 2. Fetch assigned orders
      const ordRes = await fetch('/api/orders', { headers: authHeaders });
      if (ordRes.ok) {
        const ordData = await ordRes.json();
        const myOrders = ordData.orders || [];
        setActiveOrders(myOrders.filter(o => ['restaurant_confirmed', 'preparing', 'ready_for_pickup', 'picked_up', 'out_for_delivery'].includes(o.status)));
        setCompletedOrders(myOrders.filter(o => o.status === 'delivered'));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Toggle Shift Online / Offline
  const handleToggleOnline = async () => {
    try {
      const token = localStorage.getItem('km_token');
      const newStatus = !isOnline;
      const res = await fetch('/api/delivery/status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ is_online: newStatus })
      });
      if (res.ok) {
        setIsOnline(newStatus);
      }
    } catch (err) {
      alert('Error updating availability');
    }
  };

  // Accept Offer
  const handleAcceptOffer = async (assignmentId) => {
    try {
      const token = localStorage.getItem('km_token');
      const res = await fetch(`/api/delivery/offers/${assignmentId}/accept`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to accept offer');
      fetchPartnerData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Decline Offer
  const handleDeclineOffer = async (assignmentId) => {
    try {
      const token = localStorage.getItem('km_token');
      const res = await fetch(`/api/delivery/offers/${assignmentId}/decline`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchPartnerData();
      }
    } catch (err) {
      alert('Error declining offer');
    }
  };

  // Confirm Pickup at Restaurant
  const handleConfirmPickup = async (orderId) => {
    try {
      const token = localStorage.getItem('km_token');
      const res = await fetch(`/api/delivery/orders/${orderId}/pickup`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to confirm pickup');
      fetchPartnerData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Submit OTP to complete delivery
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpInput || otpInput.trim().length !== 6) {
      setOtpError('Please enter a valid 6-digit OTP provided by the customer.');
      return;
    }

    setVerifyingOtp(true);
    setOtpError('');

    try {
      const token = localStorage.getItem('km_token');
      const res = await fetch(`/api/delivery/orders/${otpModalOrder.id}/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ otp: otpInput.trim() })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Invalid OTP');
      }

      // Successfully delivered!
      setOtpModalOrder(null);
      setOtpInput('');
      fetchPartnerData();
      alert('🎉 Order Delivered Successfully! Delivery fee credited to your account.');
    } catch (err) {
      setOtpError(err.message || 'OTP verification failed');
    } finally {
      setVerifyingOtp(false);
    }
  };

  const totalEarnings = (completedOrders.length * 45) + (user?.earnings_today || 0);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#181A1F] flex flex-col selection:bg-[#FF5A1F] selection:text-white">
      <Header />

      {/* Top Banner with Rider Info & Online Toggle */}
      <div className="bg-[#181A1F] text-white py-4 px-4 sm:px-8 border-b border-[#2D3136]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#2563EB] flex items-center justify-center font-bold text-white shadow-md">
              <Bike className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black text-white">{user?.name || 'Rider Dashboard'}</h1>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#2563EB] text-white uppercase">
                  Warangal Fleet
                </span>
              </div>
              <p className="text-xs text-[#9DA5B4]">
                Vehicle: {user?.vehicle_type || 'Hero Splendor (TS 03 EA 4589)'} • Zone: {user?.current_zone || 'Hanamkonda'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleOnline}
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-xs transition-all shadow-md ${
                isOnline ? 'bg-[#0D9488] text-white hover:bg-[#0F766E]' : 'bg-red-600 text-white hover:bg-red-700'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>{isOnline ? 'Online (Receiving Trips)' : 'Offline'}</span>
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-6 w-full">
        
        {/* KPI Strip */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-3xl p-5 border border-[#EAE3D5] shadow-sm">
            <span className="text-xs text-[#8E95A2] font-bold block">Active Trips</span>
            <div className="text-2xl font-black text-[#2563EB] mt-1">{activeOrders.length}</div>
            <span className="text-[10px] text-[#5E6470]">In progress</span>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-[#EAE3D5] shadow-sm">
            <span className="text-xs text-[#8E95A2] font-bold block">Completed Deliveries</span>
            <div className="text-2xl font-black text-[#0D9488] mt-1">{completedOrders.length}</div>
            <span className="text-[10px] text-[#5E6470]">OTP verified</span>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-[#EAE3D5] shadow-sm">
            <span className="text-xs text-[#8E95A2] font-bold block">Today's Earnings</span>
            <div className="text-2xl font-black text-[#FF5A1F] mt-1">₹{totalEarnings}</div>
            <span className="text-[10px] text-[#5E6470]">₹45 per delivery + incentives</span>
          </div>
        </div>

        {/* INCOMING DELIVERY OFFERS (WITH 45S WINDOW) */}
        {offers.length > 0 && (
          <section className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A1F] animate-ping" />
              <h2 className="text-lg font-black text-[#181A1F]">
                New Delivery Offer Incoming!
              </h2>
            </div>

            <div className="space-y-4">
              {offers.map((offer) => (
                <div
                  key={offer.assignment_id}
                  className="bg-white rounded-3xl p-6 border-2 border-[#FF5A1F] shadow-xl animate-pulseSlow flex flex-col sm:flex-row items-center justify-between gap-6"
                >
                  <div className="space-y-2 text-center sm:text-left">
                    <div className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFF2EC] text-[#FF5A1F] text-xs font-black">
                      Order {offer.order_id}
                    </div>
                    <h3 className="text-xl font-black text-[#181A1F]">
                      Pickup: {offer.restaurant_name}
                    </h3>
                    <p className="text-xs text-[#5E6470]">
                      📍 {offer.restaurant_address} ➔ Delivery to <strong>{offer.delivery_area}, Warangal</strong>
                    </p>
                    <div className="flex items-center justify-center sm:justify-start gap-4 text-xs font-bold pt-1">
                      <span className="text-[#0D9488]">Estimated Payout: ₹{offer.estimated_earnings}</span>
                      <span className="text-[#8E95A2]">• {offer.items_count} items</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
                    <button
                      onClick={() => handleAcceptOffer(offer.assignment_id)}
                      className="flex-1 sm:flex-initial py-3 px-6 rounded-2xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-extrabold text-xs shadow-lg shadow-teal-500/20 active:scale-95 transition-all"
                    >
                      Accept Delivery
                    </button>
                    <button
                      onClick={() => handleDeclineOffer(offer.assignment_id)}
                      className="flex-1 sm:flex-initial py-3 px-5 rounded-2xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold text-xs transition-all"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ACTIVE DELIVERIES & OTP VERIFICATION */}
        <section className="mb-10">
          <h2 className="text-lg font-black text-[#181A1F] mb-4">
            Active Deliveries ({activeOrders.length})
          </h2>

          {activeOrders.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-[#EAE3D5]">
              <Bike className="w-12 h-12 text-[#8E95A2] mx-auto mb-2" />
              <h3 className="text-sm font-bold text-[#181A1F]">No active deliveries right now</h3>
              <p className="text-xs text-[#5E6470] mt-1">
                Stay online to receive instant dispatch offers in Warangal, Hanamkonda & Kazipet.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeOrders.map((order) => {
                const isReadyForPickup = order.status === 'ready_for_pickup';
                const isPreparing = order.status === 'preparing' || order.status === 'restaurant_confirmed';
                const isOutForDelivery = order.status === 'out_for_delivery' || order.status === 'picked_up';

                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-3xl p-6 border border-[#EAE3D5] shadow-sm space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#F2ECE1]">
                      <div>
                        <span className="text-xs font-black text-[#FF5A1F]">{order.id}</span>
                        <h3 className="text-base font-black text-[#181A1F]">{order.restaurant_name}</h3>
                      </div>
                      <div className="sm:text-right">
                        <span className="text-xs font-black uppercase text-[#2563EB]">
                          Status: {order.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>

                    {/* Step 1: Restaurant Pickup */}
                    <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D5] flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#181A1F]">
                          <Store className="w-4 h-4 text-[#FF5A1F]" />
                          <span>Pickup Address</span>
                        </div>
                        <p className="text-xs text-[#5E6470] mt-0.5">
                          {order.restaurant_address}
                        </p>
                        <div className="text-[11px] text-[#8E95A2] mt-1">
                          Phone: {order.restaurant_phone || '+91 870 245 8900'}
                        </div>
                      </div>

                      {/* Confirm Pickup Action */}
                      {order.status !== 'out_for_delivery' && order.status !== 'picked_up' && (
                        <button
                          onClick={() => handleConfirmPickup(order.id)}
                          className="px-4 py-2 rounded-xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-bold text-xs shadow-md shrink-0"
                        >
                          Confirm Pickup
                        </button>
                      )}
                    </div>

                    {/* Step 2: Customer Destination */}
                    <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#EAE3D5] flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#181A1F]">
                          <MapPin className="w-4 h-4 text-[#0D9488]" />
                          <span>Delivery Destination</span>
                        </div>
                        <p className="text-xs font-bold text-[#181A1F] mt-0.5">
                          {order.customer_name} ({order.customer_phone})
                        </p>
                        <p className="text-xs text-[#5E6470]">
                          {order.delivery_address?.street}, {order.delivery_address?.landmark}, {order.delivery_address?.area}
                        </p>
                        {order.delivery_instructions && (
                          <p className="text-[11px] text-[#2563EB] mt-1 font-semibold">
                            Note: "{order.delivery_instructions}"
                          </p>
                        )}
                      </div>

                      {order.customer_phone && (
                        <a
                          href={`tel:${order.customer_phone}`}
                          className="px-3 py-1.5 rounded-xl border border-[#EAE3D5] bg-white text-[#181A1F] hover:bg-[#FAF7F2] font-bold text-xs flex items-center gap-1 shrink-0"
                        >
                          <Phone className="w-3.5 h-3.5" /> Call
                        </a>
                      )}
                    </div>

                    {/* Step 3: Enter Customer OTP Action */}
                    {isOutForDelivery && (
                      <div className="pt-2 flex justify-end">
                        <button
                          onClick={() => {
                            setOtpModalOrder(order);
                            setOtpInput('');
                            setOtpError('');
                          }}
                          className="w-full sm:w-auto py-3 px-6 rounded-2xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-black text-xs shadow-lg shadow-teal-500/20 flex items-center justify-center gap-2"
                        >
                          <KeyRound className="w-4 h-4" />
                          <span>Arrived at Customer — Verify Delivery OTP</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* COMPLETED TRIPS */}
        {completedOrders.length > 0 && (
          <section>
            <h2 className="text-lg font-black text-[#181A1F] mb-4">
              Recently Completed Deliveries
            </h2>
            <div className="space-y-3">
              {completedOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl p-4 border border-[#EAE3D5] flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[#E6F7F5] text-[#0D9488] flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-bold text-[#181A1F]">{order.id} • {order.restaurant_name}</span>
                      <div className="text-[11px] text-[#5E6470]">
                        Delivered to {order.delivery_address?.area} via OTP
                      </div>
                    </div>
                  </div>
                  <span className="font-black text-[#0D9488]">+₹45</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* OTP Verification Modal */}
      {otpModalOrder && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#EAE3D5]">
            <div className="w-12 h-12 rounded-2xl bg-[#E6F7F5] text-[#0D9488] flex items-center justify-center mx-auto mb-3">
              <ShieldCheck className="w-6 h-6" />
            </div>

            <h3 className="text-base font-black text-center text-[#181A1F]">
              Enter Customer Delivery OTP
            </h3>
            
            <p className="text-xs text-center text-[#5E6470] mt-1">
              Ask customer <strong>{otpModalOrder.customer_name}</strong> for the 6-digit OTP displayed on their order screen.
            </p>

            <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
              <div>
                <input
                  type="text"
                  maxLength="6"
                  required
                  placeholder="• • • • • •"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                  className="w-full text-center tracking-[0.6em] font-black text-2xl py-3 rounded-2xl bg-[#FAF7F2] border-2 border-[#EAE3D5] text-[#181A1F] focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              {otpError && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{otpError}</span>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={verifyingOtp || otpInput.length !== 6}
                  className="flex-1 py-3 rounded-2xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-xs shadow-md disabled:opacity-50"
                >
                  {verifyingOtp ? 'Verifying OTP...' : 'Confirm & Complete'}
                </button>
                <button
                  type="button"
                  onClick={() => setOtpModalOrder(null)}
                  className="px-4 py-3 rounded-2xl bg-[#FAF7F2] text-[#5E6470] font-bold text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
