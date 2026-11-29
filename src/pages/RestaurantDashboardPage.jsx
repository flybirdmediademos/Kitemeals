import React, { useState, useEffect } from 'react';
import { 
  Store, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Plus, 
  Edit3, 
  Trash2, 
  Power, 
  TrendingUp, 
  ShoppingBag, 
  Bike, 
  Phone,
  RefreshCw,
  Eye,
  Check,
  BellRing
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function RestaurantDashboardPage() {
  const { user, restaurant } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [restaurantData, setRestaurantData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders', 'menu', 'settings', 'sales'
  const [orderFilter, setOrderFilter] = useState('active'); // 'active', 'all', 'completed'

  // Accept / Reject Modal
  const [selectedOrderForAction, setSelectedOrderForAction] = useState(null);
  const [actionType, setActionType] = useState(null); // 'accept' or 'reject'
  const [prepTimeInput, setPrepTimeInput] = useState(25);
  const [rejectionReasonInput, setRejectionReasonInput] = useState('Kitchen at full capacity');

  // Menu Add / Edit Modal
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemFormData, setItemFormData] = useState({
    name: '',
    description: '',
    price: '',
    is_veg: true,
    prep_time_mins: 15,
    image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80'
  });

  useEffect(() => {
    if (user && user.role !== 'restaurant' && user.role !== 'admin') {
      navigate('/restaurant/login');
      return;
    }
    fetchDashboardData();
    const interval = setInterval(fetchOrdersOnly, 4000); // Poll for live orders
    return () => clearInterval(interval);
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('km_token');
      const authHeaders = { Authorization: `Bearer ${token}` };

      // 1. Fetch Orders strictly belonging to this restaurant
      const ordRes = await fetch('/api/orders', { headers: authHeaders });
      const ordData = await ordRes.json();
      setOrders(ordData.orders || []);

      // 2. Fetch Restaurant Profile & Menu
      const restId = restaurant?.id || 'rest-1';
      const restRes = await fetch(`/api/restaurants/${restId}`);
      if (restRes.ok) {
        const restJson = await restRes.json();
        setRestaurantData(restJson.restaurant);
        setMenuItems(restJson.items || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrdersOnly = async () => {
    try {
      const token = localStorage.getItem('km_token');
      const res = await fetch('/api/orders', { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (data.orders) setOrders(data.orders);
    } catch (err) {
      // ignore interval fetch error
    }
  };

  // Order Actions
  const handleAcceptOrder = async () => {
    if (!selectedOrderForAction) return;
    try {
      const token = localStorage.getItem('km_token');
      const res = await fetch(`/api/orders/${selectedOrderForAction.id}/restaurant/accept`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ prep_time_mins: prepTimeInput })
      });
      if (!res.ok) throw new Error('Failed to accept order');
      setSelectedOrderForAction(null);
      fetchOrdersOnly();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRejectOrder = async () => {
    if (!selectedOrderForAction) return;
    try {
      const token = localStorage.getItem('km_token');
      const res = await fetch(`/api/orders/${selectedOrderForAction.id}/restaurant/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ reason: rejectionReasonInput })
      });
      if (!res.ok) throw new Error('Failed to reject order');
      setSelectedOrderForAction(null);
      fetchOrdersOnly();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleMarkReady = async (orderId) => {
    try {
      const token = localStorage.getItem('km_token');
      const res = await fetch(`/api/orders/${orderId}/restaurant/ready`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to mark ready');
      fetchOrdersOnly();
    } catch (err) {
      alert(err.message);
    }
  };

  // Toggle restaurant open / closed
  const handleToggleOnline = async () => {
    if (!restaurantData) return;
    try {
      const token = localStorage.getItem('km_token');
      const updated = !restaurantData.is_accepting_orders;
      const res = await fetch(`/api/restaurants/${restaurantData.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ is_accepting_orders: updated })
      });
      if (res.ok) {
        setRestaurantData({ ...restaurantData, is_accepting_orders: updated });
      }
    } catch (err) {
      alert('Error updating status');
    }
  };

  // Toggle Item Availability
  const handleToggleItemStock = async (item) => {
    try {
      const token = localStorage.getItem('km_token');
      const updated = !item.is_available;
      const res = await fetch(`/api/restaurants/${restaurantData.id}/menu/${item.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ is_available: updated })
      });
      if (res.ok) {
        setMenuItems(menuItems.map(i => i.id === item.id ? { ...i, is_available: updated } : i));
      }
    } catch (err) {
      alert('Error updating item');
    }
  };

  // Save Menu Item (Add / Edit)
  const handleSaveMenuItem = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('km_token');
      const restId = restaurantData.id;

      if (editingItem) {
        // Edit
        const res = await fetch(`/api/restaurants/${restId}/menu/${editingItem.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(itemFormData)
        });
        if (res.ok) {
          const data = await res.json();
          setMenuItems(menuItems.map(i => i.id === editingItem.id ? data.item : i));
          setItemModalOpen(false);
        }
      } else {
        // Add
        const res = await fetch(`/api/restaurants/${restId}/menu`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(itemFormData)
        });
        if (res.ok) {
          const data = await res.json();
          setMenuItems([...menuItems, data.item]);
          setItemModalOpen(false);
        }
      }
    } catch (err) {
      alert('Failed to save menu item');
    }
  };

  const openAddItemModal = () => {
    setEditingItem(null);
    setItemFormData({
      name: '',
      description: '',
      price: '',
      is_veg: true,
      prep_time_mins: 15,
      image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80'
    });
    setItemModalOpen(true);
  };

  const openEditItemModal = (item) => {
    setEditingItem(item);
    setItemFormData({
      name: item.name,
      description: item.description,
      price: item.price,
      is_veg: item.is_veg,
      prep_time_mins: item.prep_time_mins,
      image_url: item.image_url
    });
    setItemModalOpen(true);
  };

  // Stats calculation
  const newOrdersCount = orders.filter(o => o.status === 'placed').length;
  const inPrepOrdersCount = orders.filter(o => ['restaurant_confirmed', 'preparing'].includes(o.status)).length;
  const readyOrdersCount = orders.filter(o => ['ready_for_pickup', 'picked_up', 'out_for_delivery'].includes(o.status)).length;
  const completedOrdersCount = orders.filter(o => o.status === 'delivered').length;
  const todayRevenue = orders
    .filter(o => o.status === 'delivered' || o.payment_status === 'completed')
    .reduce((sum, o) => sum + (o.subtotal || 0), 0);

  // Filtered orders
  const displayedOrders = orders.filter(o => {
    if (orderFilter === 'active') {
      return ['placed', 'restaurant_confirmed', 'preparing', 'ready_for_pickup', 'picked_up', 'out_for_delivery'].includes(o.status);
    } else if (orderFilter === 'completed') {
      return o.status === 'delivered';
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#181A1F] flex flex-col selection:bg-[#FF5A1F] selection:text-white">
      <Header />

      {/* Top Banner with Restaurant Switch & Online Status */}
      <div className="bg-[#181A1F] text-white py-4 px-4 sm:px-8 border-b border-[#2D3136]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FF5A1F] flex items-center justify-center font-bold text-white shadow-md">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black text-white">
                  {restaurantData?.name || 'Restaurant Partner Portal'}
                </h1>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-white uppercase">
                  Warangal Kitchen
                </span>
              </div>
              <p className="text-xs text-[#9DA5B4]">
                {restaurantData?.address || 'Hanamkonda, Warangal'} • FSSAI Verified
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleOnline}
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-xs transition-all shadow-md ${
                restaurantData?.is_accepting_orders
                  ? 'bg-[#0D9488] text-white hover:bg-[#0F766E]'
                  : 'bg-red-600 text-white hover:bg-red-700'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>{restaurantData?.is_accepting_orders ? 'Kitchen Open & Taking Orders' : 'Kitchen Closed'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        
        {/* Real-time Order Alert if Placed Orders exist */}
        {newOrdersCount > 0 && (
          <div className="mb-6 p-4 rounded-3xl bg-[#FFF2EC] border border-[#FF5A1F] shadow-lg flex items-center justify-between gap-4 animate-bounce">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#FF5A1F] text-white flex items-center justify-center font-bold shadow-md">
                <BellRing className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="text-sm font-black text-[#FF5A1F]">
                  🚨 {newOrdersCount} New Warangal Food Order(s) Awaiting Confirmation!
                </div>
                <div className="text-xs text-[#5E6470]">
                  Please review and accept with estimated preparation time.
                </div>
              </div>
            </div>
            <button
              onClick={() => {
                setActiveTab('orders');
                setOrderFilter('active');
              }}
              className="px-4 py-2 rounded-xl bg-[#FF5A1F] text-white font-bold text-xs shadow-md"
            >
              Review Now
            </button>
          </div>
        )}

        {/* Dashboard Tabs & KPI row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-3xl p-5 border border-[#EAE3D5] shadow-sm">
            <span className="text-xs text-[#8E95A2] font-bold block">New Orders</span>
            <div className="text-2xl font-black text-[#FF5A1F] mt-1">{newOrdersCount}</div>
            <span className="text-[10px] text-[#5E6470]">Requires action</span>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-[#EAE3D5] shadow-sm">
            <span className="text-xs text-[#8E95A2] font-bold block">In Kitchen</span>
            <div className="text-2xl font-black text-[#181A1F] mt-1">{inPrepOrdersCount}</div>
            <span className="text-[10px] text-[#5E6470]">Currently cooking</span>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-[#EAE3D5] shadow-sm">
            <span className="text-xs text-[#8E95A2] font-bold block">Dispatched / Out</span>
            <div className="text-2xl font-black text-[#2563EB] mt-1">{readyOrdersCount}</div>
            <span className="text-[10px] text-[#5E6470]">With rider</span>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-[#EAE3D5] shadow-sm">
            <span className="text-xs text-[#8E95A2] font-bold block">Today's Revenue</span>
            <div className="text-2xl font-black text-[#0D9488] mt-1">₹{todayRevenue}</div>
            <span className="text-[10px] text-[#5E6470]">{completedOrdersCount} orders delivered</span>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-[#EAE3D5] mb-6 gap-6 text-sm font-bold">
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'orders' ? 'border-[#FF5A1F] text-[#FF5A1F]' : 'border-transparent text-[#5E6470] hover:text-[#181A1F]'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Live Orders ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('menu')}
            className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'menu' ? 'border-[#FF5A1F] text-[#FF5A1F]' : 'border-transparent text-[#5E6470] hover:text-[#181A1F]'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Menu & Stock Items ({menuItems.length})</span>
          </button>
        </div>

        {/* TAB 1: LIVE ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {/* Filter pills */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setOrderFilter('active')}
                className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                  orderFilter === 'active' ? 'bg-[#181A1F] text-white' : 'bg-white border border-[#EAE3D5] text-[#5E6470]'
                }`}
              >
                Active Kitchen Orders
              </button>
              <button
                onClick={() => setOrderFilter('all')}
                className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                  orderFilter === 'all' ? 'bg-[#181A1F] text-white' : 'bg-white border border-[#EAE3D5] text-[#5E6470]'
                }`}
              >
                All Orders
              </button>
              <button
                onClick={() => setOrderFilter('completed')}
                className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                  orderFilter === 'completed' ? 'bg-[#181A1F] text-white' : 'bg-white border border-[#EAE3D5] text-[#5E6470]'
                }`}
              >
                Completed
              </button>
            </div>

            {displayedOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#EAE3D5]">
                <Clock className="w-12 h-12 text-[#8E95A2] mx-auto mb-3" />
                <h3 className="text-base font-bold text-[#181A1F]">No orders in this view</h3>
                <p className="text-xs text-[#5E6470] mt-1">
                  New orders will automatically appear here in real time.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {displayedOrders.map((order) => {
                  const isPlaced = order.status === 'placed';
                  const isPreparing = order.status === 'preparing' || order.status === 'restaurant_confirmed';
                  const isReady = order.status === 'ready_for_pickup';

                  return (
                    <div
                      key={order.id}
                      className={`bg-white rounded-3xl p-6 border transition-all ${
                        isPlaced
                          ? 'border-[#FF5A1F] shadow-lg ring-1 ring-[#FF5A1F]'
                          : 'border-[#EAE3D5] shadow-sm'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F2ECE1]">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black px-2.5 py-0.5 rounded bg-[#FFF2EC] text-[#FF5A1F]">
                              {order.id}
                            </span>
                            <span className="text-xs text-[#8E95A2]">
                              Placed at {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <div className="font-extrabold text-sm text-[#181A1F] mt-1">
                            Customer: {order.customer_name} ({order.customer_phone})
                          </div>
                          <div className="text-xs text-[#5E6470]">
                            Delivery To: {order.delivery_address?.area}, {order.delivery_address?.street}
                          </div>
                        </div>

                        <div className="sm:text-right">
                          <span className="text-lg font-black text-[#181A1F]">₹{order.total_amount}</span>
                          <span className="block text-[11px] font-bold text-[#0D9488]">
                            Paid: {order.payment_method.toUpperCase()}
                          </span>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="py-4 border-b border-[#F2ECE1] space-y-2">
                        {order.items?.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-bold px-2 py-0.5 rounded bg-[#FAF7F2] border border-[#EAE3D5] text-[#181A1F]">
                                {item.quantity}x
                              </span>
                              <span className="font-bold text-[#181A1F]">{item.name}</span>
                              {item.selected_variant && (
                                <span className="text-[10px] text-[#FF5A1F]">({item.selected_variant})</span>
                              )}
                              {item.selected_addons && item.selected_addons.length > 0 && (
                                <span className="text-[10px] text-[#5E6470]">
                                  + {item.selected_addons.map(a => a.name).join(', ')}
                                </span>
                              )}
                            </div>
                            <span className="font-bold text-[#181A1F]">₹{item.price * item.quantity}</span>
                          </div>
                        ))}

                        {order.cooking_instructions && (
                          <div className="p-2 rounded-xl bg-amber-50 text-amber-800 text-[11px] font-semibold">
                            👨‍🍳 Note from Customer: "{order.cooking_instructions}"
                          </div>
                        )}
                      </div>

                      {/* Workflow Actions */}
                      <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                        {/* Status badge & Partner info */}
                        <div>
                          <span className="text-xs font-black uppercase tracking-wider text-[#8E95A2] block">
                            Workflow State
                          </span>
                          <span className="font-extrabold text-sm text-[#181A1F]">
                            {order.status.replace(/_/g, ' ').toUpperCase()}
                          </span>

                          {order.partner_name && (
                            <div className="text-xs text-[#2563EB] font-bold flex items-center gap-1.5 mt-1">
                              <Bike className="w-3.5 h-3.5" />
                              <span>Assigned Rider: {order.partner_name} ({order.partner_phone})</span>
                            </div>
                          )}
                        </div>

                        {/* Exact Required Action Buttons */}
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          {isPlaced && (
                            <>
                              <button
                                onClick={() => {
                                  setSelectedOrderForAction(order);
                                  setActionType('accept');
                                }}
                                className="flex-1 sm:flex-initial py-2 px-5 rounded-2xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-xs shadow-md transition-all"
                              >
                                Accept Order
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedOrderForAction(order);
                                  setActionType('reject');
                                }}
                                className="flex-1 sm:flex-initial py-2 px-4 rounded-2xl bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs"
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {isPreparing && (
                            <button
                              onClick={() => handleMarkReady(order.id)}
                              className="w-full sm:w-auto py-2.5 px-6 rounded-2xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-black text-xs shadow-md transition-all flex items-center justify-center gap-2"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Mark Ready for Pickup</span>
                            </button>
                          )}

                          {isReady && (
                            <div className="text-xs font-bold text-[#FF5A1F] bg-[#FFF2EC] px-3 py-1.5 rounded-full border border-[#FFD5C2]">
                              Waiting for Delivery Partner Pickup
                            </div>
                          )}

                          {order.status === 'delivered' && (
                            <div className="text-xs font-bold text-[#0D9488] bg-[#E6F7F5] px-3 py-1.5 rounded-full flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Delivered & Verified
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MENU & STOCK ITEMS */}
        {activeTab === 'menu' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-[#181A1F]">Kitchen Menu Catalog</h2>
                <p className="text-xs text-[#5E6470]">Add dishes, update prices, or toggle daily stock</p>
              </div>
              <button
                onClick={openAddItemModal}
                className="px-4 py-2.5 rounded-2xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-bold text-xs flex items-center gap-1.5 shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Add Food Item</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {menuItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl p-4 border border-[#EAE3D5] shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`diet-symbol ${item.is_veg ? 'diet-veg' : 'diet-non-veg'}`} />
                        <span className="text-xs font-bold text-[#181A1F]">{item.name}</span>
                      </div>
                      <span className="font-extrabold text-xs text-[#181A1F]">₹{item.price}</span>
                    </div>

                    <p className="text-[11px] text-[#5E6470] line-clamp-2 mb-3">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#F2ECE1] flex items-center justify-between">
                    <button
                      onClick={() => handleToggleItemStock(item)}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                        item.is_available
                          ? 'bg-[#E6F7F5] text-[#0D9488]'
                          : 'bg-red-50 text-red-600'
                      }`}
                    >
                      {item.is_available ? '● In Stock' : '○ Out of Stock'}
                    </button>

                    <button
                      onClick={() => openEditItemModal(item)}
                      className="p-1.5 rounded-xl hover:bg-[#FAF7F2] text-[#5E6470] hover:text-[#181A1F]"
                      title="Edit Item"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Accept / Reject Modal */}
      {selectedOrderForAction && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#EAE3D5]">
            {actionType === 'accept' ? (
              <div>
                <h3 className="text-base font-black text-[#181A1F]">
                  Accept Order {selectedOrderForAction.id}
                </h3>
                <p className="text-xs text-[#5E6470] mt-1">
                  Select estimated kitchen preparation time for {selectedOrderForAction.customer_name}:
                </p>

                <div className="grid grid-cols-4 gap-2 my-4">
                  {[15, 25, 35, 45].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setPrepTimeInput(mins)}
                      className={`py-2 rounded-xl text-xs font-black border transition-all ${
                        prepTimeInput === mins
                          ? 'bg-[#FF5A1F] text-white border-[#FF5A1F]'
                          : 'bg-[#FAF7F2] text-[#181A1F] border-[#EAE3D5]'
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleAcceptOrder}
                    className="flex-1 py-2.5 rounded-xl bg-[#0D9488] text-white font-bold text-xs"
                  >
                    Confirm & Start Kitchen
                  </button>
                  <button
                    onClick={() => setSelectedOrderForAction(null)}
                    className="px-4 py-2.5 rounded-xl bg-[#FAF7F2] text-[#5E6470] font-bold text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <h3 className="text-base font-black text-red-600">
                  Decline Order {selectedOrderForAction.id}
                </h3>
                <p className="text-xs text-[#5E6470] mt-1">
                  Please provide reason for customer notification:
                </p>

                <select
                  value={rejectionReasonInput}
                  onChange={(e) => setRejectionReasonInput(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EAE3D5] text-xs font-semibold my-4"
                >
                  <option value="Kitchen at full capacity">Kitchen at full capacity</option>
                  <option value="Required ingredients out of stock">Required ingredients out of stock</option>
                  <option value="Closing early due to maintenance">Closing early due to maintenance</option>
                </select>

                <div className="flex gap-2">
                  <button
                    onClick={handleRejectOrder}
                    className="flex-1 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs"
                  >
                    Decline Order
                  </button>
                  <button
                    onClick={() => setSelectedOrderForAction(null)}
                    className="px-4 py-2.5 rounded-xl bg-[#FAF7F2] text-[#5E6470] font-bold text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Menu Item Add / Edit Modal */}
      {itemModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#EAE3D5]">
            <h3 className="text-base font-black text-[#181A1F] mb-4">
              {editingItem ? 'Edit Food Item' : 'Add New Food Item'}
            </h3>

            <form onSubmit={handleSaveMenuItem} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Item Name</label>
                <input
                  type="text"
                  required
                  value={itemFormData.name}
                  onChange={(e) => setItemFormData({ ...itemFormData, name: e.target.value })}
                  placeholder="e.g. Warangal Mutton Biryani"
                  className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EAE3D5] font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={itemFormData.price}
                    onChange={(e) => setItemFormData({ ...itemFormData, price: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EAE3D5] font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Dietary Type</label>
                  <select
                    value={itemFormData.is_veg ? 'veg' : 'non_veg'}
                    onChange={(e) => setItemFormData({ ...itemFormData, is_veg: e.target.value === 'veg' })}
                    className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EAE3D5] font-semibold"
                  >
                    <option value="veg">Vegetarian (Veg)</option>
                    <option value="non_veg">Non-Vegetarian</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Description</label>
                <textarea
                  rows="2"
                  value={itemFormData.description}
                  onChange={(e) => setItemFormData({ ...itemFormData, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EAE3D5]"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Image URL</label>
                <input
                  type="text"
                  value={itemFormData.image_url}
                  onChange={(e) => setItemFormData({ ...itemFormData, image_url: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EAE3D5]"
                />
              </div>

              <div className="pt-3 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#FF5A1F] text-white font-bold text-xs"
                >
                  Save Item
                </button>
                <button
                  type="button"
                  onClick={() => setItemModalOpen(false)}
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
