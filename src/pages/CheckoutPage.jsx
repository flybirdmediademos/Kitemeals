import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  MapPin, 
  ShoppingBag, 
  Tag, 
  CreditCard, 
  Banknote, 
  CheckCircle2, 
  ChevronRight, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  Clock,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MobileBottomNav from '../components/MobileBottomNav';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../context/LocationContext';

export default function CheckoutPage() {
  const { cart, subtotal, updateQuantity, removeItem, clearCart } = useCart();
  const { user } = useAuth();
  const { selectedLocation } = useLocation();
  const navigate = useNavigate();

  // Address selection
  const [selectedAddress, setSelectedAddress] = useState({
    area: selectedLocation.name || 'Hanamkonda',
    street: 'Flat 302, Kakatiya Residency, Near Collectorate',
    landmark: 'Opposite Asian Sridevi Mall',
    pincode: selectedLocation.pincode || '506001'
  });

  const [cookingInstructions, setCookingInstructions] = useState('');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState('online'); // 'online' or 'cod'
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  const packagingCharge = cart.restaurant?.packaging_charge || 20;
  const deliveryCharge = subtotal >= 499 ? 0 : (selectedLocation.delivery_fee || 25);
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const tax = Math.round(subtotal * 0.05); // 5% GST
  const grandTotal = Math.max(0, subtotal + packagingCharge + deliveryCharge + tax - discount);

  // Handle coupon validation
  const handleApplyCoupon = async (codeToTry) => {
    const code = codeToTry || couponCode;
    if (!code) return;

    setValidatingCoupon(true);
    setCouponError('');

    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal })
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setAppliedCoupon(data);
        setCouponCode(data.code);
      } else {
        setCouponError(data.message || 'Invalid coupon code');
        setAppliedCoupon(null);
      }
    } catch (err) {
      setCouponError('Error validating coupon');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      navigate('/login?redirect=/checkout');
      return;
    }

    if (cart.items.length === 0) return;

    if (paymentMethod === 'online') {
      // Show simulated Razorpay online payment modal
      setPaymentModalOpen(true);
    } else {
      // Direct Cash on Delivery
      await submitOrderToBackend('cod');
    }
  };

  const submitOrderToBackend = async (method, paymentRef = null) => {
    setIsProcessing(true);
    try {
      const token = localStorage.getItem('km_token');
      const payload = {
        restaurant_id: cart.restaurant.id,
        items: cart.items,
        delivery_address: selectedAddress,
        cooking_instructions: cookingInstructions,
        delivery_instructions: deliveryInstructions,
        coupon_code: appliedCoupon ? appliedCoupon.code : null,
        payment_method: method,
        payment_ref: paymentRef
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to place order');

      // Clear cart
      clearCart();
      setPaymentModalOpen(false);

      // Redirect to Order Live Tracking
      navigate(`/orders/${data.order.id}`);
    } catch (err) {
      alert(err.message || 'Failed to create order');
    } finally {
      setIsProcessing(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex flex-col">
        <Header />
        <main className="flex-1 max-w-md mx-auto py-20 px-4 text-center">
          <div className="w-20 h-20 rounded-full bg-[#FFF2EC] text-[#FF5A1F] flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-black text-[#181A1F]">Your cart is empty</h2>
          <p className="text-xs text-[#5E6470] mt-1">
            Explore delicious food from top restaurants in Warangal, Hanamkonda & Kazipet.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FF5A1F] text-white font-bold text-xs shadow-md hover:bg-[#E44811] transition-all"
          >
            <span>Browse Restaurants</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </main>
        <Footer />
        <MobileBottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#181A1F] flex flex-col selection:bg-[#FF5A1F] selection:text-white">
      <Header />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-8 w-full">
        <h1 className="text-2xl sm:text-3xl font-black text-[#181A1F] mb-6">
          Review & Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Delivery Address & Instructions & Payment */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Delivery Address */}
            <div className="bg-white rounded-3xl p-6 border border-[#EAE3D5] shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-[#F2ECE1] mb-4">
                <div className="flex items-center gap-2 font-black text-sm text-[#181A1F]">
                  <MapPin className="w-4 h-4 text-[#FF5A1F]" />
                  <span>Delivery Address</span>
                </div>
                <span className="text-[11px] font-bold text-[#0D9488] bg-[#E6F7F5] px-2 py-0.5 rounded-full">
                  Warangal Serviceable
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-[#181A1F] block mb-1">Area / Suburb</label>
                  <input
                    type="text"
                    value={selectedAddress.area}
                    onChange={(e) => setSelectedAddress({ ...selectedAddress, area: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D5] font-semibold text-[#181A1F] focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>

                <div>
                  <label className="font-bold text-[#181A1F] block mb-1">House / Flat / Street</label>
                  <input
                    type="text"
                    value={selectedAddress.street}
                    onChange={(e) => setSelectedAddress({ ...selectedAddress, street: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D5] text-[#181A1F] focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-[#181A1F] block mb-1">Landmark</label>
                    <input
                      type="text"
                      value={selectedAddress.landmark}
                      onChange={(e) => setSelectedAddress({ ...selectedAddress, landmark: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D5] text-[#181A1F] focus:outline-none focus:border-[#FF5A1F]"
                      placeholder="e.g. Near Asian Mall"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#181A1F] block mb-1">Pincode</label>
                    <input
                      type="text"
                      value={selectedAddress.pincode}
                      onChange={(e) => setSelectedAddress({ ...selectedAddress, pincode: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D5] text-[#181A1F] focus:outline-none focus:border-[#FF5A1F]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Cooking & Delivery Notes */}
            <div className="bg-white rounded-3xl p-6 border border-[#EAE3D5] shadow-sm">
              <h3 className="font-black text-sm text-[#181A1F] mb-3">Special Instructions</h3>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Cooking note: e.g. Less spicy, extra salan..."
                  value={cookingInstructions}
                  onChange={(e) => setCookingInstructions(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D5] text-xs text-[#181A1F] focus:outline-none focus:border-[#FF5A1F]"
                />
                <input
                  type="text"
                  placeholder="Delivery note: e.g. Leave at door, ring bell twice..."
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D5] text-xs text-[#181A1F] focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-3xl p-6 border border-[#EAE3D5] shadow-sm">
              <h3 className="font-black text-sm text-[#181A1F] mb-3">Payment Method</h3>
              <div className="space-y-2.5">
                <label
                  onClick={() => setPaymentMethod('online')}
                  className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === 'online'
                      ? 'bg-[#FFFDF9] border-[#FF5A1F] ring-1 ring-[#FF5A1F]'
                      : 'border-[#EAE3D5] hover:bg-[#FAF7F2]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#FFF2EC] text-[#FF5A1F] flex items-center justify-center">
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#181A1F]">Instant Online Payment (UPI / Cards / NetBanking)</div>
                      <div className="text-[11px] text-[#8E95A2]">Simulated Razorpay test gateway with instant confirmation</div>
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    paymentMethod === 'online' ? 'border-[#FF5A1F] bg-[#FF5A1F]' : 'border-[#8E95A2]'
                  }`}>
                    {paymentMethod === 'online' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </label>

                <label
                  onClick={() => setPaymentMethod('cod')}
                  className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === 'cod'
                      ? 'bg-[#FFFDF9] border-[#FF5A1F] ring-1 ring-[#FF5A1F]'
                      : 'border-[#EAE3D5] hover:bg-[#FAF7F2]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#E6F7F5] text-[#0D9488] flex items-center justify-center">
                      <Banknote className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#181A1F]">Cash on Delivery (COD)</div>
                      <div className="text-[11px] text-[#8E95A2]">Pay in cash or UPI directly upon delivery</div>
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    paymentMethod === 'cod' ? 'border-[#FF5A1F] bg-[#FF5A1F]' : 'border-[#8E95A2]'
                  }`}>
                    {paymentMethod === 'cod' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Right Column: Order Items, Coupons & Detailed Bill */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Items Summary Card */}
            <div className="bg-white rounded-3xl p-6 border border-[#EAE3D5] shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-[#F2ECE1] mb-4">
                <div>
                  <h3 className="font-extrabold text-sm text-[#181A1F]">{cart.restaurant?.name}</h3>
                  <p className="text-[11px] text-[#8E95A2]">{cart.restaurant?.address}</p>
                </div>
                <button
                  onClick={clearCart}
                  className="text-xs text-red-500 font-bold hover:underline flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear
                </button>
              </div>

              {/* Items List */}
              <div className="divide-y divide-[#F2ECE1] max-h-64 overflow-y-auto pr-1">
                {cart.items.map((item) => (
                  <div key={item.itemKey} className="py-3 flex items-start justify-between gap-3 text-xs">
                    <div className="flex items-start gap-2">
                      <span className={`diet-symbol ${item.is_veg ? 'diet-veg' : 'diet-non-veg'} mt-0.5`} />
                      <div>
                        <div className="font-bold text-[#181A1F]">{item.name}</div>
                        {item.selectedVariant && (
                          <div className="text-[10px] text-[#FF5A1F] font-semibold">{item.selectedVariant.name}</div>
                        )}
                        {item.selectedAddons && item.selectedAddons.length > 0 && (
                          <div className="text-[10px] text-[#5E6470]">
                            +{item.selectedAddons.map(a => a.name).join(', ')}
                          </div>
                        )}
                        <div className="font-extrabold text-[#181A1F] mt-1">₹{item.price * item.quantity}</div>
                      </div>
                    </div>

                    {/* Quantity Pill */}
                    <div className="flex items-center gap-2 bg-[#FAF7F2] rounded-xl px-2 py-1 border border-[#EAE3D5]">
                      <button
                        onClick={() => updateQuantity(item.itemKey, -1)}
                        className="w-4 h-4 flex items-center justify-center font-bold text-[#FF5A1F]"
                      >
                        -
                      </button>
                      <span className="font-bold text-[#181A1F]">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.itemKey, 1)}
                        className="w-4 h-4 flex items-center justify-center font-bold text-[#FF5A1F]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Coupons Card */}
            <div className="bg-white rounded-3xl p-6 border border-[#EAE3D5] shadow-sm">
              <div className="flex items-center gap-2 text-xs font-black text-[#181A1F] mb-3">
                <Tag className="w-4 h-4 text-[#FF5A1F]" />
                <span>Apply Warangal Discount Coupon</span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. WARANGAL50 or KITEMEALS"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  className="flex-1 px-3.5 py-2 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D5] text-xs uppercase font-bold focus:outline-none focus:border-[#FF5A1F]"
                />
                <button
                  onClick={() => handleApplyCoupon()}
                  disabled={validatingCoupon || !couponCode}
                  className="px-4 py-2 rounded-2xl bg-[#181A1F] text-white text-xs font-bold hover:bg-[#2D3136] disabled:opacity-50"
                >
                  {validatingCoupon ? 'Checking...' : 'Apply'}
                </button>
              </div>

              {couponError && (
                <p className="text-[11px] text-red-600 font-semibold mt-2 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {couponError}
                </p>
              )}

              {appliedCoupon && (
                <div className="mt-2 p-2.5 rounded-xl bg-[#E6F7F5] border border-[#99F6E4] flex items-center justify-between text-xs text-[#0D9488]">
                  <div className="font-bold">
                    ✓ {appliedCoupon.code} applied! Saved ₹{appliedCoupon.discount}
                  </div>
                  <button
                    onClick={() => setAppliedCoupon(null)}
                    className="text-[10px] underline font-bold"
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* Quick coupons pills */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                <button
                  onClick={() => handleApplyCoupon('WARANGAL50')}
                  className="px-2 py-1 rounded-lg bg-[#FFF2EC] border border-[#FFD5C2] text-[10px] font-bold text-[#FF5A1F]"
                >
                  WARANGAL50 (50% OFF)
                </button>
                <button
                  onClick={() => handleApplyCoupon('KITEMEALS')}
                  className="px-2 py-1 rounded-lg bg-[#FFF2EC] border border-[#FFD5C2] text-[10px] font-bold text-[#FF5A1F]"
                >
                  KITEMEALS (₹75 OFF)
                </button>
              </div>
            </div>

            {/* Bill Details */}
            <div className="bg-white rounded-3xl p-6 border border-[#EAE3D5] shadow-sm text-xs space-y-2.5">
              <h3 className="font-black text-sm text-[#181A1F] pb-2 border-b border-[#F2ECE1]">
                Bill Details
              </h3>

              <div className="flex justify-between text-[#5E6470]">
                <span>Item Subtotal</span>
                <span className="font-bold text-[#181A1F]">₹{subtotal}</span>
              </div>

              <div className="flex justify-between text-[#5E6470]">
                <span>Restaurant Packaging Charge</span>
                <span className="font-bold text-[#181A1F]">₹{packagingCharge}</span>
              </div>

              <div className="flex justify-between text-[#5E6470]">
                <span>Delivery Partner Fee ({selectedLocation.name})</span>
                <span className="font-bold text-[#181A1F]">
                  {deliveryCharge === 0 ? <span className="text-[#0D9488]">FREE</span> : `₹${deliveryCharge}`}
                </span>
              </div>

              <div className="flex justify-between text-[#5E6470]">
                <span>GST & Restaurant Taxes (5%)</span>
                <span className="font-bold text-[#181A1F]">₹{tax}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-[#0D9488] font-bold">
                  <span>Coupon Discount</span>
                  <span>-₹{discount}</span>
                </div>
              )}

              <div className="pt-3 border-t border-[#F2ECE1] flex justify-between items-center text-sm font-black text-[#181A1F]">
                <span>To Pay</span>
                <span className="text-lg text-[#FF5A1F]">₹{grandTotal}</span>
              </div>

              {/* Secure Checkout CTA */}
              <button
                onClick={handlePlaceOrder}
                disabled={isProcessing}
                className="w-full mt-4 py-3.5 px-6 rounded-2xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-black text-sm shadow-xl shadow-orange-500/25 transition-all active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2"
              >
                <span>{isProcessing ? 'Confirming Order...' : `Proceed to Pay ₹${grandTotal}`}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-1 text-[11px] text-[#8E95A2] pt-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>Warangal OTP Verification Guaranteed</span>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* Simulated Online Payment Modal (Razorpay Flow) */}
      {paymentModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#EAE3D5]">
            <div className="flex items-center justify-between pb-3 border-b border-[#F2ECE1]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#FF5A1F] text-white flex items-center justify-center text-xs font-black">
                  KM
                </div>
                <span className="font-black text-sm text-[#181A1F]">Kite Meals Pay</span>
              </div>
              <span className="text-[10px] font-bold bg-[#E6F7F5] text-[#0D9488] px-2 py-0.5 rounded-full">
                Test Mode
              </span>
            </div>

            <div className="my-6 text-center">
              <span className="text-xs text-[#8E95A2] block">Paying To {cart.restaurant?.name}</span>
              <span className="text-3xl font-black text-[#181A1F] mt-1 block">₹{grandTotal}</span>
              <p className="text-xs text-[#5E6470] mt-2">
                Select test payment outcome to complete your order:
              </p>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={() => submitOrderToBackend('online', `RZP-SUCCESS-${Date.now()}`)}
                disabled={isProcessing}
                className="w-full py-3 px-4 rounded-2xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Simulate Successful Payment</span>
              </button>

              <button
                onClick={() => setPaymentModalOpen(false)}
                className="w-full py-2.5 px-4 rounded-2xl bg-[#FAF7F2] text-[#5E6470] font-bold text-xs hover:bg-[#F2ECE1]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
