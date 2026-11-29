import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Star, 
  Clock, 
  MapPin, 
  Tag, 
  Sparkles, 
  ChevronRight, 
  Filter, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle,
  Info
} from 'lucide-react';
import { useLocation } from '../context/LocationContext';
import { useCart } from '../context/CartContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MobileBottomNav from '../components/MobileBottomNav';
import StickyCartBar from '../components/StickyCartBar';
import CartConflictModal from '../components/CartConflictModal';

const CATEGORIES = [
  { name: 'Biryani', icon: '🍲', filter: 'Biryani' },
  { name: 'South Indian', icon: '🥞', filter: 'South Indian' },
  { name: 'Tiffins', icon: '☕', filter: 'Tiffins' },
  { name: 'Meals', icon: '🍱', filter: 'Meals' },
  { name: 'Chinese', icon: '🍜', filter: 'Chinese' },
  { name: 'Pizza', icon: '🍕', filter: 'Pizza' },
  { name: 'Burgers', icon: '🍔', filter: 'Burgers' },
  { name: 'Snacks', icon: '🍟', filter: 'Snacks' },
  { name: 'Desserts', icon: '🍨', filter: 'Desserts' },
  { name: 'Beverages', icon: '🥤', filter: 'Beverages' }
];

export default function HomePage() {
  const { selectedLocation, isRestaurantServiceable } = useLocation();
  const { cart, addItem, updateQuantity } = useCart();
  const [restaurants, setRestaurants] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  // Category dishes state
  const [selectedCategory, setSelectedCategory] = useState('Biryani');
  const [categoryDishes, setCategoryDishes] = useState([]);
  const [dishesLoading, setDishesLoading] = useState(false);

  // Filters & Sorting state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [isVegOnly, setIsVegOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState('rating');
  const [activeBannerIdx, setActiveBannerIdx] = useState(0);

  useEffect(() => {
    fetchRestaurants();
    fetchBanners();
  }, [searchQuery, selectedCuisine, isVegOnly, sortBy, selectedLocation]);

  useEffect(() => {
    fetchCategoryDishes();
  }, [selectedCategory, isVegOnly, searchQuery]);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (selectedCuisine !== 'All') params.append('cuisine', selectedCuisine);
      if (isVegOnly) params.append('isVeg', 'true');
      if (sortBy) params.append('sort', sortBy);
      params.append('zone', selectedLocation.name);

      const res = await fetch(`/api/restaurants?${params.toString()}`);
      const data = await res.json();
      setRestaurants(data.restaurants || []);
    } catch (err) {
      console.error('Failed to fetch restaurants:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategoryDishes = async () => {
    try {
      setDishesLoading(true);
      const params = new URLSearchParams();
      if (selectedCategory && selectedCategory !== 'All') {
        params.append('category', selectedCategory);
      }
      if (isVegOnly) params.append('isVeg', 'true');
      if (searchQuery) params.append('search', searchQuery);

      const res = await fetch(`/api/dishes?${params.toString()}`);
      const data = await res.json();
      setCategoryDishes(data.dishes || []);
    } catch (err) {
      console.error('Failed to fetch category dishes:', err);
    } finally {
      setDishesLoading(false);
    }
  };

  const getItemCountInCart = (itemId) => {
    if (!cart.items || cart.items.length === 0) return 0;
    const match = cart.items.find(i => i.id === itemId);
    return match ? match.quantity : 0;
  };

  const handleAddDish = (dish) => {
    const restObj = dish.restaurant || {
      id: dish.restaurant_id,
      name: dish.restaurant_name || 'Warangal Kitchen',
      slug: (dish.restaurant_name || 'kitchen').toLowerCase().replace(/\s+/g, '-'),
      packaging_charge: 20
    };
    addItem(dish, restObj);
  };

  const handleDishQtyChange = (dish, delta) => {
    const itemInCart = cart.items?.find(i => i.id === dish.id);
    if (itemInCart) {
      updateQuantity(itemInCart.itemKey, delta);
    }
  };

  const fetchBanners = async () => {
    try {
      const res = await fetch('/api/banners');
      const data = await res.json();
      setBanners(data.banners || []);
    } catch (err) {
      console.error('Failed to fetch banners:', err);
    }
  };

  // Curated collections
  const localFavourites = restaurants.filter(r => r.is_local_favourite);
  const popularRestaurants = restaurants.filter(r => r.is_popular);
  const pureVegRestaurants = restaurants.filter(r => r.is_veg_only);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#112217] flex flex-col selection:bg-[#144A29] selection:text-white">
      <Header onSearch={setSearchQuery} searchQuery={searchQuery} />

      {/* Warangal Area Banner & Serviceability Notice */}
      <div className="bg-[#EAF4EE] border-b border-[#C5DEC8] py-2 px-4 text-xs font-semibold text-[#144A29]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#144A29] animate-pulse" />
            <span>Delivering across Warangal, Hanamkonda & Kazipet</span>
            <span className="text-[#7E8C82]">•</span>
            <span className="text-[#112217]">Selected Area: <strong className="font-extrabold text-[#144A29]">{selectedLocation.name}</strong> ({selectedLocation.pincode})</span>
          </div>
          <div className="text-[11px] text-[#4B5A50]">
            ⚡ Average delivery time: <strong className="text-[#E8590C]">25-35 mins</strong>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        {/* HERO SECTION WITH DIVERSE WARANGAL FLAVOURS SHOWCASE */}
        <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#0B2517] via-[#123A25] to-[#0A1F13] text-white p-6 sm:p-10 lg:p-12 shadow-2xl mb-10 border border-[#1E5435]">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8590C]/20 text-[#FB923C] border border-[#E8590C]/40 text-xs font-black tracking-wider uppercase">
                <Sparkles className="w-3.5 h-3.5" /> Warangal’s Flavours • 100% Authentic
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[52px] xl:text-6xl font-black tracking-tight leading-[1.15] text-white">
                Warangal’s favourite flavours, <span className="text-[#FB923C]">delivered.</span>
              </h1>

              <p className="text-sm sm:text-base text-[#D1E0D7] leading-relaxed max-w-xl">
                Craving crispy <strong>Ghee Karam Dosas</strong>, rich <strong>Telangana Country Chicken (Natu Kodi)</strong>, woodfired <strong>Artisan Pizzas</strong>, or a traditional <strong>Pure Veg Thali</strong>? Order freshly prepared dishes from iconic local kitchens across Warangal, Hanamkonda & Kazipet.
              </p>

              {/* Quick food diversity pills */}
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  { label: '🥞 Ghee Dosas', filter: 'Tiffins' },
                  { label: '🍗 Natu Kodi & Bagara', filter: 'South Indian' },
                  { label: '🍕 Gourmet Pizzas', filter: 'Pizza' },
                  { label: '🍱 Pure Veg Thalis', filter: 'Meals' },
                  { label: '🍲 Dum Biryani', filter: 'Biryani' },
                  { label: '🍨 Apricot Delight', filter: 'Desserts' }
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedCategory(item.filter);
                      setSelectedCuisine(item.filter);
                      const el = document.getElementById('category-dishes-section');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 hover:bg-[#144A29] text-white border border-white/15 transition-all"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <a
                  href="#restaurants"
                  className="px-7 py-3.5 rounded-full bg-[#E8590C] hover:bg-[#C2410C] text-white font-extrabold text-sm shadow-xl shadow-orange-600/30 transition-all transform hover:-translate-y-0.5 active:scale-95 flex items-center gap-2"
                >
                  <span>Order Now</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#diverse-flavours"
                  className="px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-sm backdrop-blur-sm border border-white/20 transition-all"
                >
                  Explore All Cuisines
                </a>
              </div>

              {/* Micro stats */}
              <div className="pt-4 border-t border-white/10 grid grid-cols-3 gap-4 text-left">
                <div>
                  <div className="text-xl sm:text-2xl font-black text-white">100%</div>
                  <div className="text-[11px] text-[#A7F3D0]/80">Authentic Taste</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-[#FB923C]">6-Digit</div>
                  <div className="text-[11px] text-[#A7F3D0]/80">Secure Delivery OTP</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-[#4ADE80]">Warangal</div>
                  <div className="text-[11px] text-[#A7F3D0]/80">Tri-Cities Covered</div>
                </div>
              </div>
            </div>

            {/* Right Side: Neat Multi-Dish Mosaic Showcase */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
              
              {/* Item 1: Crispy Ghee Dosa */}
              <Link
                to="/restaurant/rest-2"
                className="group relative bg-[#0D2619] rounded-3xl p-3 border border-white/15 hover:border-[#4ADE80] transition-all hover:scale-[1.02] shadow-lg flex flex-col justify-between"
              >
                <div className="h-28 w-full rounded-2xl overflow-hidden bg-[#0A1F13] relative">
                  <img
                    src="https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&q=80"
                    alt="Crispy Ghee Karam Dosa"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-[#0A1F13]/90 text-white font-black text-[10px]">
                    ₹85
                  </span>
                </div>
                <div className="mt-2.5">
                  <div className="text-xs font-black text-white group-hover:text-[#FB923C] transition-colors line-clamp-1">
                    Ghee Karam Dosa
                  </div>
                  <div className="text-[10px] text-[#A7F3D0]/70 line-clamp-1">
                    Subedari Tiffin House
                  </div>
                </div>
              </Link>

              {/* Item 2: Telangana Country Chicken (Natu Kodi) */}
              <Link
                to="/restaurant/rest-1"
                className="group relative bg-[#0D2619] rounded-3xl p-3 border border-white/15 hover:border-[#4ADE80] transition-all hover:scale-[1.02] shadow-lg flex flex-col justify-between"
              >
                <div className="h-28 w-full rounded-2xl overflow-hidden bg-[#0A1F13] relative">
                  <img
                    src="/dishes/si-1-natu-kodi.jpg"
                    alt="Telangana Natu Kodi"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-[#0A1F13]/90 text-white font-black text-[10px]">
                    ₹280
                  </span>
                </div>
                <div className="mt-2.5">
                  <div className="text-xs font-black text-white group-hover:text-[#FB923C] transition-colors line-clamp-1">
                    Telangana Natu Kodi
                  </div>
                  <div className="text-[10px] text-[#A7F3D0]/70 line-clamp-1">
                    Kakatiya Military Hotel
                  </div>
                </div>
              </Link>

              {/* Item 3: Woodfired Paneer Pizza */}
              <Link
                to="/restaurant/rest-4"
                className="group relative bg-[#0D2619] rounded-3xl p-3 border border-white/15 hover:border-[#4ADE80] transition-all hover:scale-[1.02] shadow-lg flex flex-col justify-between"
              >
                <div className="h-28 w-full rounded-2xl overflow-hidden bg-[#0A1F13] relative">
                  <img
                    src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80"
                    alt="Woodfired Pizza"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-[#0A1F13]/90 text-white font-black text-[10px]">
                    ₹299
                  </span>
                </div>
                <div className="mt-2.5">
                  <div className="text-xs font-black text-white group-hover:text-[#FB923C] transition-colors line-clamp-1">
                    Paneer Tikka Pizza
                  </div>
                  <div className="text-[10px] text-[#A7F3D0]/70 line-clamp-1">
                    Nakkalagutta Bakers
                  </div>
                </div>
              </Link>

              {/* Item 4: Traditional Telugu Veg Thali */}
              <Link
                to="/restaurant/rest-5"
                className="group relative bg-[#0D2619] rounded-3xl p-3 border border-white/15 hover:border-[#4ADE80] transition-all hover:scale-[1.02] shadow-lg flex flex-col justify-between"
              >
                <div className="h-28 w-full rounded-2xl overflow-hidden bg-[#0A1F13] relative">
                  <img
                    src="https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&q=80"
                    alt="Telugu Veg Bhojanam Thali"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-[#0A1F13]/90 text-white font-black text-[10px]">
                    ₹190
                  </span>
                </div>
                <div className="mt-2.5">
                  <div className="text-xs font-black text-white group-hover:text-[#FB923C] transition-colors line-clamp-1">
                    Special Veg Bhojanam
                  </div>
                  <div className="text-[10px] text-[#A7F3D0]/70 line-clamp-1">
                    Godavari Ruchulu
                  </div>
                </div>
              </Link>

            </div>
          </div>
        </section>

        {/* PROMOTIONAL BANNERS CAROUSEL */}
        {banners.length > 0 && (
          <section className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-black text-[#181A1F] flex items-center gap-2">
                <Tag className="w-5 h-5 text-[#FF5A1F]" />
                Exclusive Offers for You
              </h2>
              <div className="flex items-center gap-1.5">
                {banners.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveBannerIdx(idx)}
                    className={`h-2.5 rounded-full transition-all ${
                      activeBannerIdx === idx ? 'w-7 bg-[#FF5A1F]' : 'w-2.5 bg-[#D1C7B5]'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-3xl shadow-xl border border-[#EAE3D5]">
              {banners.map((b, idx) => {
                const gradients = [
                  'linear-gradient(135deg, #7F1D1D 0%, #C2410C 45%, #EA580C 100%)',
                  'linear-gradient(135deg, #9A3412 0%, #D97706 50%, #B45309 100%)',
                  'linear-gradient(135deg, #181A1F 0%, #292524 50%, #7C2D12 100%)'
                ];
                const activeGrad = gradients[idx % gradients.length];

                return (
                  <div
                    key={b.id}
                    style={{ background: activeGrad }}
                    className={`${activeBannerIdx === idx ? 'flex' : 'hidden'} relative p-6 sm:p-10 text-white flex-col sm:flex-row items-center justify-between gap-6 transition-all`}
                  >
                    <div className="max-w-xl space-y-3 text-center sm:text-left z-10">
                      <span className="inline-block px-3.5 py-1 rounded-full text-xs font-black bg-white text-[#C2410C] shadow-md uppercase tracking-wider">
                        ★ {b.tag}
                      </span>
                      <h3 className="text-2xl sm:text-4xl font-black text-white leading-tight drop-shadow-md">
                        {b.title}
                      </h3>
                      <p className="text-xs sm:text-base font-medium text-white/95 leading-relaxed drop-shadow-sm">
                        {b.subtitle}
                      </p>
                      <div className="pt-2">
                        <Link
                          to={b.link}
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#9A3412] font-black text-xs sm:text-sm shadow-xl hover:bg-[#FAF7F2] hover:scale-105 transition-all"
                        >
                          <span>{b.cta_text}</span>
                          <ChevronRight className="w-4 h-4 text-[#EA580C]" />
                        </Link>
                      </div>
                    </div>

                    <div className="w-40 h-40 sm:w-56 sm:h-56 rounded-3xl overflow-hidden shadow-2xl shrink-0 border-4 border-white/20 z-10">
                      <img src={b.image_url} alt={b.title} className="w-full h-full object-cover" />
                    </div>

                    {/* Subtle decorative background pattern */}
                    <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-white/10 rounded-full blur-2xl pointer-events-none" />
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* DIVERSE FOOD SPECTRUM OF WARANGAL (Placed right under the promotional banner carousel) */}
        <section id="diverse-flavours" className="mb-12 scroll-mt-24">
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A1F]" />
                <h2 className="text-xl font-black text-[#181A1F]">Diverse Flavours of Warangal</h2>
              </div>
              <p className="text-xs text-[#5E6470]">From crispy morning tiffins to woodfired pizzas, spicy military curries & pure veg feasts</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            
            {/* Card 1: Breakfast Tiffins */}
            <button
              onClick={() => {
                setSelectedCategory('Tiffins');
                setSelectedCuisine('Tiffins');
                const el = document.getElementById('category-dishes-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-left group bg-white rounded-3xl p-4 border border-[#EAE3D5] hover:border-[#FF5A1F] shadow-sm hover:shadow-xl transition-all flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="h-36 w-full rounded-2xl overflow-hidden relative mb-3 bg-[#FAF7F2]">
                  <img
                    src="https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&q=80"
                    alt="Crispy Ghee Dosas"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#181A1F]/90 text-white font-black text-[10px]">
                    Tiffins
                  </span>
                </div>
                <h3 className="font-extrabold text-sm text-[#181A1F] group-hover:text-[#FF5A1F] transition-colors">
                  Crispy Ghee Dosas & Tiffins
                </h3>
                <p className="text-[11px] text-[#5E6470] mt-1 line-clamp-2">
                  Ghee Karam Dosa, MLA Pesarattu, Button Sambar Idli & Filter Coffee.
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#F2ECE1] flex items-center justify-between text-[11px]">
                <span className="text-[#8E95A2]">Subedari Tiffins</span>
                <span className="font-extrabold text-[#0D9488]">From ₹40</span>
              </div>
            </button>

            {/* Card 2: Telangana Military Curries */}
            <button
              onClick={() => {
                setSelectedCategory('South Indian');
                setSelectedCuisine('South Indian');
                const el = document.getElementById('category-dishes-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-left group bg-white rounded-3xl p-4 border border-[#EAE3D5] hover:border-[#FF5A1F] shadow-sm hover:shadow-xl transition-all flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="h-36 w-full rounded-2xl overflow-hidden relative mb-3 bg-[#FAF7F2]">
                  <img
                    src="/dishes/si-1-natu-kodi.jpg"
                    alt="Telangana Natu Kodi"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#FF5A1F] text-white font-black text-[10px]">
                    Curries
                  </span>
                </div>
                <h3 className="font-extrabold text-sm text-[#181A1F] group-hover:text-[#FF5A1F] transition-colors">
                  Telangana Country Chicken
                </h3>
                <p className="text-[11px] text-[#5E6470] mt-1 line-clamp-2">
                  Stone-ground Natu Kodi gravy, Telangana Mutton & fragrant Bagara rice.
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#F2ECE1] flex items-center justify-between text-[11px]">
                <span className="text-[#8E95A2]">Kakatiya Military</span>
                <span className="font-extrabold text-[#FF5A1F]">From ₹140</span>
              </div>
            </button>

            {/* Card 3: Pizzas & Burgers */}
            <button
              onClick={() => {
                setSelectedCategory('Pizza');
                setSelectedCuisine('Pizza');
                const el = document.getElementById('category-dishes-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-left group bg-white rounded-3xl p-4 border border-[#EAE3D5] hover:border-[#FF5A1F] shadow-sm hover:shadow-xl transition-all flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="h-36 w-full rounded-2xl overflow-hidden relative mb-3 bg-[#FAF7F2]">
                  <img
                    src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80"
                    alt="Artisan Pizzas & Burgers"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#2563EB] text-white font-black text-[10px]">
                    Pizza & Fast Food
                  </span>
                </div>
                <h3 className="font-extrabold text-sm text-[#181A1F] group-hover:text-[#FF5A1F] transition-colors">
                  Woodfired Pizzas & Burgers
                </h3>
                <p className="text-[11px] text-[#5E6470] mt-1 line-clamp-2">
                  Hand-tossed Paneer Tikka pizza, crispy chicken burger & Apricot Delight.
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#F2ECE1] flex items-center justify-between text-[11px]">
                <span className="text-[#8E95A2]">Nakkalagutta Bakers</span>
                <span className="font-extrabold text-[#2563EB]">From ₹130</span>
              </div>
            </button>

            {/* Card 4: Pure Veg Telugu Thalis */}
            <button
              onClick={() => {
                setSelectedCategory('Meals');
                setSelectedCuisine('Meals');
                const el = document.getElementById('category-dishes-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-left group bg-white rounded-3xl p-4 border border-[#EAE3D5] hover:border-[#FF5A1F] shadow-sm hover:shadow-xl transition-all flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="h-36 w-full rounded-2xl overflow-hidden relative mb-3 bg-[#FAF7F2]">
                  <img
                    src="https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&q=80"
                    alt="Telugu Pure Veg Thali"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#0D9488] text-white font-black text-[10px]">
                    Pure Veg
                  </span>
                </div>
                <h3 className="font-extrabold text-sm text-[#181A1F] group-hover:text-[#FF5A1F] transition-colors">
                  Traditional Veg Bhojanam
                </h3>
                <p className="text-[11px] text-[#5E6470] mt-1 line-clamp-2">
                  Steaming rice with desi ghee, gun powder (kandi podi) & Gutti Vankaya.
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#F2ECE1] flex items-center justify-between text-[11px]">
                <span className="text-[#8E95A2]">Godavari Ruchulu</span>
                <span className="font-extrabold text-[#0D9488]">From ₹150</span>
              </div>
            </button>

            {/* Card 5: Royal Dum Biryani */}
            <button
              onClick={() => {
                setSelectedCategory('Biryani');
                setSelectedCuisine('Biryani');
                const el = document.getElementById('category-dishes-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-left group bg-white rounded-3xl p-4 border border-[#EAE3D5] hover:border-[#FF5A1F] shadow-sm hover:shadow-xl transition-all flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="h-36 w-full rounded-2xl overflow-hidden relative mb-3 bg-[#FAF7F2]">
                  <img
                    src="https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80"
                    alt="Slow Cooked Dum Biryani"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#D97706] text-white font-black text-[10px]">
                    Dum Biryani
                  </span>
                </div>
                <h3 className="font-extrabold text-sm text-[#181A1F] group-hover:text-[#FF5A1F] transition-colors">
                  Royal Slow-Cooked Biryani
                </h3>
                <p className="text-[11px] text-[#5E6470] mt-1 line-clamp-2">
                  Authentic mutton & chicken dum biryani with salan, raita & tandoori platters.
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#F2ECE1] flex items-center justify-between text-[11px]">
                <span className="text-[#8E95A2]">Thousand Pillars</span>
                <span className="font-extrabold text-[#D97706]">From ₹240</span>
              </div>
            </button>

          </div>
        </section>

        {/* FOOD CATEGORIES (What are you craving?) */}
        <section id="categories" className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-black text-[#112217]">What are you craving?</h2>
              <p className="text-xs text-[#4B5A50]">Explore popular categories in Warangal (Select any category to view 10+ items)</p>
            </div>
            {selectedCategory && (
              <span className="text-xs font-bold text-[#144A29] bg-[#EAF4EE] px-3.5 py-1 rounded-full border border-[#144A29]/30 shadow-sm">
                Active Category: <strong>{selectedCategory}</strong>
              </span>
            )}
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2.5 sm:gap-3">
            {CATEGORIES.map((cat, idx) => {
              const isSelected = selectedCategory === cat.filter;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    setSelectedCategory(cat.filter);
                    setSelectedCuisine(cat.filter);
                  }}
                  className={`flex flex-col items-center p-3 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#EAF4EE] border-[#144A29] ring-2 ring-[#144A29] shadow-lg transform -translate-y-1'
                      : 'bg-white border-[#E2E8E3] hover:bg-[#FAF8F5] hover:border-[#C5DEC8]'
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#F2F8F4] flex items-center justify-center text-2xl mb-1.5 shadow-inner">
                    {cat.icon}
                  </div>
                  <span className={`text-[11px] font-extrabold truncate max-w-full ${
                    isSelected ? 'text-[#144A29]' : 'text-[#112217]'
                  }`}>
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* CATEGORY DISHES GRID (DIRECTLY UNDER "WHAT ARE YOU CRAVING?", MINIMUM 10 ITEMS) */}
        <section id="category-dishes-section" className="mb-14 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E8E3] mb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#144A29] animate-pulse" />
                <h2 className="text-xl font-black text-[#112217]">
                  {selectedCategory} Delights in Warangal
                </h2>
                <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-[#144A29] text-white shadow-sm">
                  {categoryDishes.length} Items Available
                </span>
              </div>
              <p className="text-xs text-[#4B5A50] mt-1">
                Explore hand-picked {selectedCategory.toLowerCase()} prepared fresh across Warangal, Hanamkonda & Kazipet
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#7E8C82] hidden sm:inline">Quick Jump:</span>
              <div className="flex gap-1.5 overflow-x-auto py-1 max-w-xs sm:max-w-md">
                {['Biryani', 'Pizza', 'Burgers', 'Tiffins', 'South Indian', 'Meals', 'Chinese', 'Desserts'].map(quickCat => (
                  <button
                    key={quickCat}
                    onClick={() => {
                      setSelectedCategory(quickCat);
                      setSelectedCuisine(quickCat);
                    }}
                    className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                      selectedCategory === quickCat
                        ? 'bg-[#144A29] text-white shadow-sm'
                        : 'bg-white border border-[#E2E8E3] text-[#4B5A50] hover:bg-[#FAF8F5]'
                    }`}
                  >
                    {quickCat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Dishes Cards Grid */}
          {dishesLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
                <div key={n} className="bg-white rounded-3xl p-4 border border-[#E2E8E3] space-y-3">
                  <div className="w-full h-44 rounded-2xl skeleton-loading" />
                  <div className="h-4 w-3/4 rounded-md skeleton-loading" />
                  <div className="h-3 w-1/2 rounded-md skeleton-loading" />
                </div>
              ))}
            </div>
          ) : categoryDishes.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-[#E2E8E3]">
              <div className="w-12 h-12 rounded-full bg-[#EAF4EE] text-[#144A29] flex items-center justify-center mx-auto mb-3 text-xl">
                🍲
              </div>
              <h3 className="text-base font-bold text-[#112217]">No items found for {selectedCategory}</h3>
              <p className="text-xs text-[#4B5A50] mt-1">Try switching to another category or clear filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {categoryDishes.map((dish) => {
                const inCart = getItemCountInCart(dish.id);
                const restName = dish.restaurant?.name || dish.restaurant_name || 'Warangal Kitchen';
                const restId = dish.restaurant?.id || dish.restaurant_id || 'rest-1';

                return (
                  <div
                    key={dish.id}
                    className="group bg-white rounded-3xl border border-[#E2E8E3] hover:border-[#144A29]/60 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between overflow-hidden p-4"
                  >
                    {/* Top: Image & Tag overlays */}
                    <div>
                      <div className="relative h-44 w-full rounded-2xl overflow-hidden bg-[#FAF8F5] mb-3 border border-[#E2E8E3]">
                        <img
                          src={dish.image_url}
                          alt={dish.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {/* Veg / Non-veg Badge */}
                        <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-white/95 backdrop-blur-sm shadow-sm flex items-center gap-1.5">
                          <span className={`diet-symbol ${dish.is_veg ? 'diet-veg' : 'diet-non-veg'}`} />
                          <span className="text-[10px] font-black uppercase text-[#112217]">
                            {dish.is_veg ? 'Veg' : 'Non-Veg'}
                          </span>
                        </div>

                        {/* Category Tag */}
                        <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-[#112217]/80 backdrop-blur-sm text-white font-bold text-[10px]">
                          {dish.category || dish.category_name}
                        </span>

                        {/* Prep time */}
                        <div className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#144A29]/90 text-white text-[10px] font-bold flex items-center gap-1 shadow-sm">
                          <Clock className="w-3 h-3 text-[#FB923C]" />
                          <span>~{dish.prep_time_mins || 20} mins</span>
                        </div>
                      </div>

                      {/* Restaurant link */}
                      <Link
                        to={`/restaurant/${restId}`}
                        className="text-[11px] font-bold text-[#144A29] hover:underline hover:text-[#E8590C] line-clamp-1 block mb-1"
                      >
                        📍 {restName}
                      </Link>

                      {/* Title */}
                      <h3 className="font-extrabold text-sm sm:text-base text-[#112217] group-hover:text-[#144A29] transition-colors leading-snug line-clamp-1">
                        {dish.name}
                      </h3>

                      {/* Description */}
                      <p className="text-xs text-[#4B5A50] mt-1 line-clamp-2 leading-relaxed">
                        {dish.description}
                      </p>
                    </div>

                    {/* Bottom: Price & Add Button */}
                    <div className="mt-4 pt-3 border-t border-[#F0ECE4] flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-[#7E8C82] font-semibold block uppercase">Price</span>
                        <span className="text-base font-black text-[#112217]">
                          ₹{dish.price}
                        </span>
                      </div>

                      {inCart > 0 ? (
                        <div className="flex items-center bg-[#144A29] text-white rounded-xl px-2.5 py-1.5 shadow-md gap-3">
                          <button
                            onClick={() => handleDishQtyChange(dish, -1)}
                            className="w-5 h-5 flex items-center justify-center font-black text-[#FB923C] hover:text-white transition-colors cursor-pointer"
                          >
                            -
                          </button>
                          <span className="text-xs font-black">{inCart}</span>
                          <button
                            onClick={() => handleAddDish(dish)}
                            className="w-5 h-5 flex items-center justify-center font-black text-[#FB923C] hover:text-white transition-colors cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleAddDish(dish)}
                          className="px-5 py-2 rounded-xl bg-white border border-[#144A29] text-[#144A29] font-black text-xs hover:bg-[#144A29] hover:text-white shadow-md active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>ADD</span>
                          <span className="text-[10px] opacity-70">+</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* WARANGAL LOCAL FAVOURITES (Admin Curated) */}
        {localFavourites.length > 0 && selectedCuisine === 'All' && !searchQuery && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#144A29]" />
                  <h2 className="text-xl font-black text-[#112217]">Local Favourites of Warangal</h2>
                </div>
                <p className="text-xs text-[#4B5A50]">Celebrated iconic kitchens recommended by locals</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {localFavourites.slice(0, 3).map((r) => (
                <RestaurantCard key={r.id} restaurant={r} />
              ))}
            </div>
          </section>
        )}

        {/* ALL RESTAURANTS & FILTERS */}
        <section id="restaurants" className="scroll-mt-24">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E2E8E3] mb-6">
            <div>
              <h2 className="text-xl font-black text-[#112217] flex items-center gap-2">
                All Restaurants in Warangal
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#E2E8E3] text-[#4B5A50]">
                  {restaurants.length}
                </span>
              </h2>
              <p className="text-xs text-[#4B5A50]">Showing kitchens serving {selectedLocation.name}</p>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              {/* Veg Toggle */}
              <button
                onClick={() => setIsVegOnly(!isVegOnly)}
                className={`px-3 py-1.5 rounded-full border transition-all flex items-center gap-1.5 ${
                  isVegOnly
                    ? 'bg-[#EAF4EE] border-[#144A29] text-[#144A29]'
                    : 'bg-white border-[#E2E8E3] text-[#4B5A50] hover:bg-[#FAF8F5]'
                }`}
              >
                <span className="diet-symbol diet-veg" />
                Pure Veg Only
              </button>

              {/* 4.0+ Rating */}
              <button
                onClick={() => setMinRating(minRating === 4 ? 0 : 4)}
                className={`px-3 py-1.5 rounded-full border transition-all flex items-center gap-1 ${
                  minRating === 4
                    ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
                    : 'bg-white border-[#E2E8E3] text-[#4B5A50] hover:bg-[#FAF8F5]'
                }`}
              >
                <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                Ratings 4.0+
              </button>

              {/* Sort By Dropdown */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 rounded-full bg-white border border-[#E2E8E3] text-[#112217] text-xs font-bold focus:outline-none focus:border-[#144A29] cursor-pointer"
              >
                <option value="rating">Sort: Top Rated</option>
                <option value="delivery_time">Sort: Delivery Time</option>
                <option value="cost_low">Cost: Low to High</option>
                <option value="cost_high">Cost: High to Low</option>
              </select>

              {(selectedCuisine !== 'All' || isVegOnly || minRating > 0 || searchQuery) && (
                <button
                  onClick={() => {
                    setSelectedCuisine('All');
                    setIsVegOnly(false);
                    setMinRating(0);
                    setSearchQuery('');
                  }}
                  className="text-[11px] font-bold text-[#E8590C] hover:underline px-2"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>

          {/* Restaurant Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="bg-white rounded-3xl p-4 border border-[#EAE3D5] space-y-3">
                  <div className="w-full h-44 rounded-2xl skeleton-loading" />
                  <div className="h-5 w-3/4 rounded-md skeleton-loading" />
                  <div className="h-4 w-1/2 rounded-md skeleton-loading" />
                </div>
              ))}
            </div>
          ) : restaurants.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-[#EAE3D5] max-w-lg mx-auto my-8">
              <div className="w-16 h-16 rounded-full bg-[#FFF2EC] text-[#FF5A1F] flex items-center justify-center mx-auto mb-4 text-2xl">
                🍲
              </div>
              <h3 className="text-lg font-bold text-[#181A1F]">No restaurants match your search</h3>
              <p className="text-xs text-[#5E6470] mt-1 max-w-sm mx-auto">
                Try clearing your filters or search for another dish like "Biryani", "Dosa", or "Pizza".
              </p>
              <button
                onClick={() => {
                  setSelectedCuisine('All');
                  setIsVegOnly(false);
                  setMinRating(0);
                  setSearchQuery('');
                }}
                className="mt-4 px-5 py-2 rounded-full bg-[#FF5A1F] text-white text-xs font-bold hover:bg-[#E44811]"
              >
                Show All Warangal Restaurants
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {restaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          )}
        </section>

      </main>

      <Footer />
      <MobileBottomNav />
      <StickyCartBar />
      <CartConflictModal />
    </div>
  );
}

// Reusable Restaurant Card Component
function RestaurantCard({ restaurant }) {
  return (
    <Link
      to={`/restaurant/${restaurant.id}`}
      className="group bg-white rounded-3xl border border-[#E2E8E3] hover:border-[#144A29]/50 overflow-hidden card-hover flex flex-col no-underline text-[#112217] transition-all"
    >
      {/* Image & Badges */}
      <div className="relative w-full h-48 overflow-hidden bg-[#FAF8F5]">
        <img
          src={restaurant.image_url}
          alt={restaurant.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Demo Restaurant Marker */}
        {restaurant.is_demo && (
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-black bg-[#E8590C] text-white shadow-md uppercase tracking-wider">
            Demo Restaurant / Sample Menu
          </div>
        )}

        {/* Rating Badge */}
        <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-xl bg-white/95 backdrop-blur-md text-[#112217] font-extrabold text-xs flex items-center gap-1 shadow-md">
          <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
          <span>{restaurant.avg_rating}</span>
          <span className="text-[10px] text-[#7E8C82]">({restaurant.rating_count})</span>
        </div>

        {/* Veg Only Tag */}
        {restaurant.is_veg_only && (
          <div className="absolute bottom-3 left-3 px-2 py-0.5 rounded-md bg-[#144A29] text-white text-[10px] font-bold flex items-center gap-1 shadow-md">
            <span className="w-1.5 h-1.5 rounded-full bg-white" /> Pure Veg
          </div>
        )}
      </div>

      {/* Details */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-extrabold text-base text-[#112217] group-hover:text-[#144A29] transition-colors line-clamp-1">
              {restaurant.name}
            </h3>
          </div>

          <p className="text-xs text-[#4B5A50] line-clamp-1 mt-1 font-medium">
            {restaurant.cuisines?.join(', ')}
          </p>

          <p className="text-[11px] text-[#7E8C82] line-clamp-1 mt-1">
            {restaurant.address}
          </p>
        </div>

        <div className="pt-3 mt-3 border-t border-[#F0ECE4] flex items-center justify-between text-xs text-[#4B5A50]">
          <div className="flex items-center gap-1 font-bold text-[#112217]">
            <Clock className="w-3.5 h-3.5 text-[#E8590C]" />
            <span>{restaurant.delivery_time_mins} mins</span>
          </div>

          <div className="font-bold text-[#112217]">
            ₹{restaurant.cost_for_two} for two
          </div>
        </div>
      </div>
    </Link>
  );
}
