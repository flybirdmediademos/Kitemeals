import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ChevronRight, Clock, MapPin, Star, ArrowRight } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MobileBottomNav from '../components/MobileBottomNav';
import { useAuth } from '../context/AuthContext';

export default function OrdersHistoryPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('km_token');
      const res = await fetch('/api/orders', {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = await res.json();
      setOrders(data.orders || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#181A1F] flex flex-col selection:bg-[#FF5A1F] selection:text-white">
      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-8 w-full">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#181A1F]">
              Your Kite Meals Orders
            </h1>
            <p className="text-xs text-[#5E6470]">Track live deliveries and view past Warangal food orders</p>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(n => (
              <div key={n} className="h-32 rounded-3xl skeleton-loading" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#EAE3D5]">
            <div className="w-16 h-16 rounded-full bg-[#FFF2EC] text-[#FF5A1F] flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-[#181A1F]">No orders placed yet</h3>
            <p className="text-xs text-[#5E6470] mt-1 max-w-sm mx-auto">
              Discover local culinary legends in Warangal and order authentic dishes today!
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#FF5A1F] text-white font-bold text-xs shadow-md"
            >
              <span>Explore Restaurants</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const isDelivered = order.status === 'delivered';
              const isRejected = order.status === 'rejected';

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EAE3D5] shadow-sm hover:border-[#FF5A1F]/40 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F2ECE1]">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black px-2 py-0.5 rounded bg-[#FFF2EC] text-[#FF5A1F]">
                          {order.id}
                        </span>
                        <span className="text-[11px] text-[#8E95A2]">
                          {new Date(order.created_at).toLocaleDateString()} at {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <h3 className="text-base font-black text-[#181A1F] mt-1">
                        {order.restaurant_name}
                      </h3>
                      <p className="text-xs text-[#5E6470] mt-0.5">
                        {order.items?.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                      </p>
                    </div>

                    <div className="sm:text-right">
                      <span className="text-base font-black text-[#181A1F]">₹{order.total_amount}</span>
                      <span className={`block mt-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        isDelivered
                          ? 'bg-[#E6F7F5] text-[#0D9488]'
                          : isRejected
                          ? 'bg-red-50 text-red-600'
                          : 'bg-[#FFF2EC] text-[#FF5A1F]'
                      }`}>
                        {order.status.replace(/_/g, ' ').toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-between text-xs">
                    <div className="text-[#5E6470]">
                      Status: <strong className="text-[#181A1F]">{order.customer_status_message}</strong>
                    </div>

                    <Link
                      to={`/orders/${order.id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#181A1F] hover:bg-[#2D3136] text-white font-bold text-xs shadow-sm transition-all"
                    >
                      <span>Track & View Details</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
