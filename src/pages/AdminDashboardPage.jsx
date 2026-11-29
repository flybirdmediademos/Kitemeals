import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  TrendingUp, 
  Store, 
  Bike, 
  Users, 
  ShoppingBag, 
  Download, 
  Settings, 
  Plus, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  FileText,
  DollarSign,
  Tag,
  RefreshCw,
  Search,
  MapPin
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'orders', 'restaurants', 'partners', 'zones', 'settings'
  const [searchFilter, setSearchFilter] = useState('');

  // Manual Assignment Modal
  const [assigningOrder, setAssigningOrder] = useState(null);
  const [selectedPartnerId, setSelectedPartnerId] = useState('');

  // New Restaurant Onboarding Modal
  const [onboardModalOpen, setOnboardModalOpen] = useState(false);
  const [newRestData, setNewRestData] = useState({
    name: '',
    tagline: '',
    address: '',
    zone: 'Hanamkonda',
    phone: '+91 870 256 0000',
    cost_for_two: 350,
    delivery_time_mins: '25-35',
    is_veg_only: false,
    is_demo: false
  });

  useEffect(() => {
    if (user && user.role !== 'admin') {
      navigate('/admin/login');
      return;
    }
    fetchAdminOverview();
  }, [user]);

  const fetchAdminOverview = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('km_token');
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Unauthorized admin access');
      const data = await res.json();
      setOverview(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleManualAssign = async (e) => {
    e.preventDefault();
    if (!assigningOrder || !selectedPartnerId) return;
    try {
      const token = localStorage.getItem('km_token');
      const res = await fetch(`/api/admin/orders/${assigningOrder.id}/assign`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ partner_id: selectedPartnerId })
      });
      if (!res.ok) throw new Error('Failed to assign partner');
      setAssigningOrder(null);
      fetchAdminOverview();
      alert('Partner assigned successfully with audit log entry.');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleOnboardRestaurant = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('km_token');
      const res = await fetch('/api/admin/restaurants', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newRestData)
      });
      if (!res.ok) throw new Error('Failed to onboard restaurant');
      setOnboardModalOpen(false);
      fetchAdminOverview();
      alert('Restaurant successfully onboarded to Warangal platform!');
    } catch (err) {
      alert(err.message);
    }
  };

  // Export CSV Report
  const handleExportCSV = () => {
    if (!overview?.recentOrders) return;
    const headers = 'Order ID,Customer,Restaurant,Partner,Status,Total Amount,Payment,Created At\n';
    const rows = overview.recentOrders.map(o => 
      `"${o.id}","${o.customer_name}","${o.restaurant_name}","${o.partner_name || 'Unassigned'}","${o.status}","${o.total_amount}","${o.payment_method}","${o.created_at}"`
    ).join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `KiteMeals_Warangal_Report_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF7F2]">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-8 space-y-4">
          <div className="h-40 rounded-3xl skeleton-loading" />
          <div className="h-72 rounded-3xl skeleton-loading" />
        </div>
      </div>
    );
  }

  const kpis = overview?.kpis || {};
  const recentOrders = overview?.recentOrders || [];
  const restaurants = overview?.restaurants || [];
  const deliveryPartners = overview?.deliveryPartners || [];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#181A1F] flex flex-col selection:bg-[#FF5A1F] selection:text-white">
      <Header />

      {/* Admin Header Banner */}
      <div className="bg-[#181A1F] text-white py-5 px-4 sm:px-8 border-b border-[#2D3136]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#7C3AED] flex items-center justify-center font-bold text-white shadow-md">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-white">Kite Meals Administration</h1>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#7C3AED] text-white uppercase">
                  Super Admin
                </span>
              </div>
              <p className="text-xs text-[#9DA5B4]">
                Managing Warangal, Telangana • Client: <strong className="text-white">Ranjith Kumar</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#181A1F] hover:bg-[#FAF7F2] font-bold text-xs shadow-md"
            >
              <Download className="w-3.5 h-3.5 text-[#FF5A1F]" />
              <span>Export CSV Report</span>
            </button>
            <button
              onClick={() => setOnboardModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FF5A1F] hover:bg-[#E44811] text-white font-bold text-xs shadow-md"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Onboard Restaurant</span>
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        
        {/* KPI Row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-3xl p-5 border border-[#EAE3D5] shadow-sm">
            <span className="text-xs text-[#8E95A2] font-bold block">Gross Sales</span>
            <div className="text-2xl font-black text-[#0D9488] mt-1">₹{kpis.grossSales || 0}</div>
            <span className="text-[10px] text-[#5E6470]">Completed revenue</span>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-[#EAE3D5] shadow-sm">
            <span className="text-xs text-[#8E95A2] font-bold block">Total Orders</span>
            <div className="text-2xl font-black text-[#181A1F] mt-1">{kpis.totalOrders || 0}</div>
            <span className="text-[10px] text-[#5E6470]">{kpis.deliveredOrdersCount || 0} delivered</span>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-[#EAE3D5] shadow-sm">
            <span className="text-xs text-[#8E95A2] font-bold block">Active Restaurants</span>
            <div className="text-2xl font-black text-[#FF5A1F] mt-1">{kpis.activeRestaurants || 0}</div>
            <span className="text-[10px] text-[#5E6470]">Warangal kitchens</span>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-[#EAE3D5] shadow-sm">
            <span className="text-xs text-[#8E95A2] font-bold block">Online Fleet</span>
            <div className="text-2xl font-black text-[#2563EB] mt-1">{kpis.onlinePartners || 0}</div>
            <span className="text-[10px] text-[#5E6470]">Riders available</span>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-[#EAE3D5] shadow-sm">
            <span className="text-xs text-[#8E95A2] font-bold block">Total Customers</span>
            <div className="text-2xl font-black text-[#7C3AED] mt-1">{kpis.totalCustomers || 0}</div>
            <span className="text-[10px] text-[#5E6470]">Registered accounts</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-[#EAE3D5] mb-6 gap-6 text-sm font-bold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'overview' ? 'border-[#FF5A1F] text-[#FF5A1F]' : 'border-transparent text-[#5E6470] hover:text-[#181A1F]'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Orders Dispatch & Live Stream</span>
          </button>

          <button
            onClick={() => setActiveTab('restaurants')}
            className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'restaurants' ? 'border-[#FF5A1F] text-[#FF5A1F]' : 'border-transparent text-[#5E6470] hover:text-[#181A1F]'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Restaurants ({restaurants.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('partners')}
            className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'partners' ? 'border-[#FF5A1F] text-[#FF5A1F]' : 'border-transparent text-[#5E6470] hover:text-[#181A1F]'
            }`}
          >
            <Bike className="w-4 h-4" />
            <span>Delivery Fleet ({deliveryPartners.length})</span>
          </button>
        </div>

        {/* TAB 1: ALL ORDERS & DISPATCH OVERRIDE */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-[#181A1F]">Platform Order Stream</h2>
                <p className="text-xs text-[#5E6470]">Live monitoring, audit trails, and manual delivery dispatch</p>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-[#EAE3D5] overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF7F2] text-[#8E95A2] font-black uppercase text-[10px] tracking-wider border-b border-[#EAE3D5]">
                    <tr>
                      <th className="p-4">Order ID</th>
                      <th className="p-4">Restaurant</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Assigned Partner</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2ECE1]">
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-[#FAF7F2]/50">
                        <td className="p-4 font-black text-[#FF5A1F]">{order.id}</td>
                        <td className="p-4 font-bold text-[#181A1F]">{order.restaurant_name}</td>
                        <td className="p-4 text-[#5E6470]">
                          <div className="font-bold text-[#181A1F]">{order.customer_name}</div>
                          <div className="text-[10px]">{order.delivery_address?.area}</div>
                        </td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-[#FFF2EC] text-[#FF5A1F]">
                            {order.status.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="p-4 text-[#5E6470]">
                          {order.partner_name ? (
                            <span className="font-bold text-[#2563EB]">{order.partner_name}</span>
                          ) : (
                            <span className="text-[#8E95A2] italic">Pending Assignment</span>
                          )}
                        </td>
                        <td className="p-4 font-black text-[#181A1F]">₹{order.total_amount}</td>
                        <td className="p-4">
                          <button
                            onClick={() => {
                              setAssigningOrder(order);
                              setSelectedPartnerId(order.delivery_partner_id || '');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#EAE3D5] text-[#181A1F] font-bold text-[11px] border border-[#EAE3D5]"
                          >
                            Assign / Reassign
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: RESTAURANTS MANAGEMENT */}
        {activeTab === 'restaurants' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {restaurants.map((rest) => (
              <div key={rest.id} className="bg-white rounded-3xl p-5 border border-[#EAE3D5] flex items-start gap-4">
                <img
                  src={rest.image_url}
                  alt={rest.name}
                  className="w-20 h-20 rounded-2xl object-cover shrink-0"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-sm text-[#181A1F]">{rest.name}</h3>
                    {rest.is_demo && (
                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-500 text-white">
                        Demo
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#5E6470] mt-0.5">{rest.address} ({rest.zone})</p>
                  <div className="mt-2 flex items-center gap-3 text-xs font-bold text-[#8E95A2]">
                    <span>★ {rest.avg_rating}</span>
                    <span>• {rest.cuisines?.join(', ')}</span>
                    <span className={rest.is_accepting_orders ? 'text-[#0D9488]' : 'text-red-500'}>
                      {rest.is_accepting_orders ? 'Open' : 'Closed'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: PARTNERS MANAGEMENT */}
        {activeTab === 'partners' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {deliveryPartners.map((partner) => (
              <div key={partner.id} className="bg-white rounded-3xl p-5 border border-[#EAE3D5] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center font-bold">
                    <Bike className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-[#181A1F]">{partner.name}</h3>
                    <p className="text-xs text-[#5E6470]">{partner.phone} • {partner.vehicle_type}</p>
                    <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      partner.is_online ? 'bg-[#E6F7F5] text-[#0D9488]' : 'bg-neutral-100 text-neutral-600'
                    }`}>
                      {partner.is_online ? 'Online & Available' : 'Offline'}
                    </span>
                  </div>
                </div>
                <div className="text-right text-xs">
                  <span className="text-[#8E95A2] block">Rating</span>
                  <span className="font-black text-[#F59E0B]">★ {partner.rating || 4.8}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Manual Dispatch Modal */}
      {assigningOrder && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#EAE3D5]">
            <h3 className="text-base font-black text-[#181A1F]">
              Manual Delivery Assignment
            </h3>
            <p className="text-xs text-[#5E6470] mt-1">
              Assign order <strong>{assigningOrder.id}</strong> to a delivery partner:
            </p>

            <form onSubmit={handleManualAssign} className="mt-4 space-y-4">
              <select
                value={selectedPartnerId}
                onChange={(e) => setSelectedPartnerId(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EAE3D5] text-xs font-semibold"
              >
                <option value="">Select Delivery Partner...</option>
                {deliveryPartners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.current_zone || 'Warangal'}) - {p.is_online ? 'Online' : 'Offline'}
                  </option>
                ))}
              </select>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#7C3AED] text-white font-bold text-xs"
                >
                  Assign Partner
                </button>
                <button
                  type="button"
                  onClick={() => setAssigningOrder(null)}
                  className="px-4 py-2.5 rounded-xl bg-[#FAF7F2] text-[#5E6470] font-bold text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Onboard Restaurant Modal */}
      {onboardModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#EAE3D5]">
            <h3 className="text-base font-black text-[#181A1F] mb-3">
              Onboard Verified Warangal Restaurant
            </h3>

            <form onSubmit={handleOnboardRestaurant} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Restaurant Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Warangal Spice Kitchen"
                  value={newRestData.name}
                  onChange={(e) => setNewRestData({ ...newRestData, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EAE3D5] font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">Zone</label>
                  <select
                    value={newRestData.zone}
                    onChange={(e) => setNewRestData({ ...newRestData, zone: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EAE3D5] font-semibold"
                  >
                    <option value="Hanamkonda">Hanamkonda</option>
                    <option value="Kazipet">Kazipet</option>
                    <option value="Subedari">Subedari</option>
                    <option value="Nakkalagutta">Nakkalagutta</option>
                    <option value="Hunter Road">Hunter Road</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold block mb-1">Cost For Two (₹)</label>
                  <input
                    type="number"
                    value={newRestData.cost_for_two}
                    onChange={(e) => setNewRestData({ ...newRestData, cost_for_two: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EAE3D5] font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Physical Address</label>
                <input
                  type="text"
                  required
                  placeholder="Street, Landmark, Warangal"
                  value={newRestData.address}
                  onChange={(e) => setNewRestData({ ...newRestData, address: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EAE3D5]"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#FF5A1F] text-white font-bold text-xs"
                >
                  Onboard & Activate
                </button>
                <button
                  type="button"
                  onClick={() => setOnboardModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#FAF7F2] text-[#5E6470] font-bold text-xs"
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
