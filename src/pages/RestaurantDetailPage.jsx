import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Star, 
  Clock, 
  MapPin, 
  Search, 
  Plus, 
  Minus, 
  Sparkles, 
  ChevronLeft, 
  ShieldCheck, 
  Phone, 
  Info,
  AlertCircle
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MobileBottomNav from '../components/MobileBottomNav';
import StickyCartBar from '../components/StickyCartBar';
import CartConflictModal from '../components/CartConflictModal';
import ItemCustomizerModal from '../components/ItemCustomizerModal';
import { useCart } from '../context/CartContext';

export default function RestaurantDetailPage() {
  const { id } = useParams();
  const { cart, addItem, updateQuantity } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // In-menu search & veg filter
  const [menuSearch, setMenuSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);

  // Customizer modal
  const [customizingItem, setCustomizingItem] = useState(null);

  useEffect(() => {
    fetchRestaurantData();
  }, [id]);

  const fetchRestaurantData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/restaurants/${id}`);
      if (!res.ok) throw new Error('Restaurant not found');
      const data = await res.json();
      setRestaurant(data.restaurant);
      setCategories(data.categories || []);
      setItems(data.items || []);
      setReviews(data.reviews || []);
      if (data.categories && data.categories.length > 0) {
        setActiveCategory(data.categories[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddItemClick = (item) => {
    if (!item.is_available) return;

    // If item has variants or add-ons, open customizer modal
    if ((item.variants && item.variants.length > 0) || (item.addons && item.addons.length > 0)) {
      setCustomizingItem(item);
    } else {
      addItem(item, restaurant);
    }
  };

  // Find item quantity in current cart
  const getItemQuantityInCart = (itemId) => {
    if (!cart.restaurant || cart.restaurant.id !== restaurant?.id) return 0;
    const matching = cart.items.filter(i => i.id === itemId);
    return matching.reduce((sum, i) => sum + i.quantity, 0);
  };

  // Filter items
  const filteredItems = items.filter(item => {
    if (vegOnly && !item.is_veg) return false;
    if (menuSearch.trim()) {
      const q = menuSearch.toLowerCase().trim();
      return item.name.toLowerCase().includes(q) || item.description?.toLowerCase().includes(q);
    }
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF7F2]">
        <Header />
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="h-64 rounded-3xl skeleton-loading mb-6" />
          <div className="h-8 w-1/3 rounded-lg skeleton-loading mb-4" />
          <div className="h-4 w-1/4 rounded-lg skeleton-loading" />
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-[#FAF7F2]">
        <Header />
        <div className="max-w-md mx-auto py-20 text-center px-4">
          <h2 className="text-xl font-bold text-[#181A1F]">Restaurant not found</h2>
          <Link to="/" className="mt-4 inline-block px-5 py-2.5 rounded-full bg-[#FF5A1F] text-white font-bold text-xs">
            Back to Warangal Restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#181A1F] flex flex-col selection:bg-[#FF5A1F] selection:text-white">
      <Header />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-6 w-full">
        {/* Back Link */}
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5E6470] hover:text-[#FF5A1F] mb-4">
          <ChevronLeft className="w-4 h-4" />
          <span>Back to all restaurants in Warangal</span>
        </Link>

        {/* RESTAURANT HERO CARD */}
        <div className="bg-white rounded-3xl border border-[#EAE3D5] overflow-hidden shadow-sm mb-8">
          {/* Banner Image */}
          <div className="relative h-48 sm:h-64 w-full bg-neutral-900">
            <img
              src={restaurant.banner_url || restaurant.image_url}
              alt={restaurant.name}
              className="w-full h-full object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              {restaurant.is_demo && (
                <span className="px-3 py-1 rounded-full text-[10px] font-black bg-amber-500 text-white shadow-md uppercase tracking-wider">
                  Demo Restaurant / Sample Menu
                </span>
              )}
              {restaurant.is_veg_only && (
                <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-[#0D9488] text-white shadow-md">
                  Pure Veg Kitchen
                </span>
              )}
            </div>

            {/* Quick rating on banner */}
            <div className="absolute bottom-4 right-4 px-3 py-1.5 rounded-2xl bg-white/95 backdrop-blur-md text-[#181A1F] font-extrabold text-sm flex items-center gap-1.5 shadow-lg">
              <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
              <span>{restaurant.avg_rating}</span>
              <span className="text-xs text-[#8E95A2]">({restaurant.rating_count} reviews)</span>
            </div>
          </div>

          {/* Profile Details */}
          <div className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-[#181A1F]">
                  {restaurant.name}
                </h1>
                <p className="text-sm font-semibold text-[#FF5A1F] mt-1">
                  {restaurant.tagline}
                </p>
                <p className="text-xs text-[#5E6470] mt-1.5 max-w-2xl leading-relaxed">
                  {restaurant.description}
                </p>
                <div className="flex items-center gap-1.5 text-xs text-[#8E95A2] mt-2">
                  <MapPin className="w-3.5 h-3.5 text-[#FF5A1F]" />
                  <span>{restaurant.address} ({restaurant.zone}, Warangal)</span>
                </div>
              </div>

              {/* Status Pill */}
              <div className="shrink-0 flex flex-col sm:items-end">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                  restaurant.is_open && restaurant.is_accepting_orders
                    ? 'bg-[#E6F7F5] text-[#0D9488]'
                    : 'bg-red-50 text-red-600'
                }`}>
                  <span className={`w-2 h-2 rounded-full ${restaurant.is_open && restaurant.is_accepting_orders ? 'bg-[#0D9488]' : 'bg-red-500'}`} />
                  {restaurant.is_open && restaurant.is_accepting_orders ? 'Open & Taking Orders' : 'Currently Closed'}
                </span>
                <span className="text-[11px] text-[#8E95A2] mt-1">
                  Hours: {restaurant.opening_hours}
                </span>
              </div>
            </div>

            {/* Quick stats strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-[#F2ECE1] text-xs">
              <div>
                <span className="text-[#8E95A2] block">Delivery Time</span>
                <span className="font-bold text-[#181A1F] flex items-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-[#FF5A1F]" /> {restaurant.delivery_time_mins} mins
                </span>
              </div>
              <div>
                <span className="text-[#8E95A2] block">Cost For Two</span>
                <span className="font-bold text-[#181A1F] mt-0.5 block">₹{restaurant.cost_for_two}</span>
              </div>
              <div>
                <span className="text-[#8E95A2] block">Packaging Charge</span>
                <span className="font-bold text-[#181A1F] mt-0.5 block">₹{restaurant.packaging_charge || 20}</span>
              </div>
              <div>
                <span className="text-[#8E95A2] block">Delivery Radius</span>
                <span className="font-bold text-[#181A1F] mt-0.5 block">{restaurant.delivery_radius_km || 10} km</span>
              </div>
            </div>
          </div>
        </div>

        {/* MENU SEARCH & VEG TOGGLE */}
        <div className="sticky top-20 z-20 bg-[#FAF7F2]/95 backdrop-blur-md py-3 mb-6 border-b border-[#EAE3D5] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8E95A2]" />
            <input
              type="text"
              placeholder={`Search in ${restaurant.name}...`}
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-[#EAE3D5] rounded-full text-xs placeholder-[#8E95A2] focus:outline-none focus:border-[#FF5A1F]"
            />
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() => setVegOnly(!vegOnly)}
              className={`px-3 py-1.5 rounded-full border text-xs font-bold flex items-center gap-1.5 transition-all ${
                vegOnly ? 'bg-[#E6F7F5] border-[#0D9488] text-[#0D9488]' : 'bg-white border-[#EAE3D5] text-[#5E6470]'
              }`}
            >
              <span className="diet-symbol diet-veg" />
              Veg Only
            </button>
          </div>
        </div>

        {/* MENU CATEGORIES & ITEMS */}
        <div className="space-y-10">
          {categories.map((category) => {
            const catItems = filteredItems.filter(i => i.category_id === category.id);
            if (catItems.length === 0) return null;

            return (
              <section key={category.id} id={category.id} className="scroll-mt-36">
                <div className="flex items-center gap-2 mb-4 pb-2 border-b border-[#EAE3D5]">
                  <h2 className="text-lg font-black text-[#181A1F]">{category.name}</h2>
                  <span className="text-xs font-bold text-[#8E95A2]">({catItems.length})</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {catItems.map((item) => {
                    const inCartCount = getItemQuantityInCart(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`bg-white rounded-3xl p-4 sm:p-5 border border-[#EAE3D5] flex justify-between gap-4 transition-all ${
                          !item.is_available ? 'opacity-60 bg-neutral-50' : 'hover:border-[#FF5A1F]/40'
                        }`}
                      >
                        {/* Details */}
                        <div className="flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-1.5">
                              <span className={`diet-symbol ${item.is_veg ? 'diet-veg' : 'diet-non-veg'}`} />
                              {item.has_variants && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FFF2EC] text-[#FF5A1F]">
                                  Customisable
                                </span>
                              )}
                            </div>

                            <h3 className="font-extrabold text-sm sm:text-base text-[#181A1F] leading-snug">
                              {item.name}
                            </h3>

                            <div className="font-extrabold text-sm text-[#181A1F] mt-1">
                              ₹{item.price}
                            </div>

                            <p className="text-xs text-[#5E6470] line-clamp-2 mt-1.5">
                              {item.description}
                            </p>
                          </div>

                          <div className="mt-3 text-[11px] text-[#8E95A2]">
                            ⚡ Prep: ~{item.prep_time_mins || 15} mins
                          </div>
                        </div>

                        {/* Image & Add Button */}
                        <div className="flex flex-col items-center justify-between shrink-0">
                          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-[#FAF7F2] border border-[#EAE3D5]">
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          <div className="-mt-4 z-10 w-24">
                            {!item.is_available ? (
                              <div className="py-1 px-2 rounded-xl bg-neutral-200 text-neutral-600 font-bold text-[10px] text-center shadow-sm">
                                Out of Stock
                              </div>
                            ) : inCartCount > 0 ? (
                              <div className="flex items-center justify-between bg-[#181A1F] text-white rounded-xl px-2 py-1 shadow-md">
                                <button
                                  onClick={() => updateQuantity(item.id + '_base_', -1)}
                                  className="w-5 h-5 flex items-center justify-center font-bold text-[#FF7A00] hover:text-white"
                                >
                                  -
                                </button>
                                <span className="text-xs font-black">{inCartCount}</span>
                                <button
                                  onClick={() => handleAddItemClick(item)}
                                  className="w-5 h-5 flex items-center justify-center font-bold text-[#FF7A00] hover:text-white"
                                >
                                  +
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => handleAddItemClick(item)}
                                className="w-full py-1.5 px-3 rounded-xl bg-white border border-[#FF5A1F] text-[#FF5A1F] font-black text-xs hover:bg-[#FF5A1F] hover:text-white transition-all shadow-md active:scale-95 text-center"
                              >
                                ADD
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        {/* REVIEWS & RATINGS */}
        {reviews.length > 0 && (
          <section className="mt-12 pt-8 border-t border-[#EAE3D5]">
            <h2 className="text-lg font-black text-[#181A1F] mb-4">
              Customer Reviews from Warangal
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="bg-white rounded-2xl p-4 border border-[#EAE3D5]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[#181A1F]">{rev.customer_name}</span>
                    <span className="flex items-center gap-1 text-xs font-extrabold text-[#F59E0B]">
                      <Star className="w-3 h-3 fill-[#F59E0B]" /> {rev.rating}
                    </span>
                  </div>
                  <p className="text-xs text-[#5E6470] leading-relaxed">
                    "{rev.comment}"
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <ItemCustomizerModal
        item={customizingItem}
        restaurant={restaurant}
        isOpen={Boolean(customizingItem)}
        onClose={() => setCustomizingItem(null)}
        onConfirm={(it, rest, variant, addons) => {
          addItem(it, rest, variant, addons);
        }}
      />

      <Footer />
      <MobileBottomNav />
      <StickyCartBar />
      <CartConflictModal />
    </div>
  );
}
