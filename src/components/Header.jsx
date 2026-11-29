import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  MapPin, 
  Search, 
  ShoppingBag, 
  User, 
  ChevronDown, 
  Percent, 
  HelpCircle, 
  LogOut, 
  Sparkles, 
  Crosshair,
  Store,
  Bike,
  ShieldAlert
} from 'lucide-react';
import KiteLogo from './KiteLogo';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../context/LocationContext';
import { useCart } from '../context/CartContext';

export default function Header({ onSearch, searchQuery = '' }) {
  const { user, logout, quickSwitchUser } = useAuth();
  const { selectedLocation, updateLocation, detectUserLocation, isDetecting, zones } = useLocation();
  const { totalItemsCount, subtotal } = useCart();
  const navigate = useNavigate();

  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);

  const handleRoleSelect = async (role) => {
    setRoleSwitcherOpen(false);
    await quickSwitchUser(role);
    if (role === 'restaurant') navigate('/restaurant/dashboard');
    else if (role === 'delivery_partner') navigate('/delivery-partner/dashboard');
    else if (role === 'admin') navigate('/admin/dashboard');
    else navigate('/');
  };

  return (
    <>
      <header className="sticky top-0 z-40 glass-header border-b border-[#EAE3D5] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Logo & Location */}
          <div className="flex items-center gap-6">
            <KiteLogo showTagline={true} />

            {/* Location Selector */}
            <button
              onClick={() => setLocationModalOpen(true)}
              className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FFFDF9] border border-[#E2E8E3] hover:border-[#144A29] transition-all text-left group"
            >
              <div className="w-7 h-7 rounded-full bg-[#EAF4EE] flex items-center justify-center text-[#144A29] group-hover:bg-[#144A29] group-hover:text-white transition-colors">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="flex flex-col text-xs leading-tight">
                <span className="font-bold text-[#112217] flex items-center gap-1">
                  {selectedLocation.name}
                  <ChevronDown className="w-3 h-3 text-[#4B5A50]" />
                </span>
                <span className="text-[#7E8C82] truncate max-w-[130px]">
                  Warangal, TS
                </span>
              </div>
            </button>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-md hidden sm:block">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7E8C82]" />
              <input
                type="text"
                placeholder="Search Warangal restaurants, biryani, dosas..."
                value={searchQuery}
                onChange={(e) => onSearch && onSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-[#FFFDF9] border border-[#E2E8E3] rounded-full text-sm placeholder-[#7E8C82] text-[#112217] focus:outline-none focus:border-[#144A29] focus:ring-2 focus:ring-[#144A29]/15 transition-all"
              />
            </div>
          </div>

          {/* Actions & Navigation */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Offers Link */}
            <Link
              to="/#offers"
              className="hidden lg:flex items-center gap-1.5 text-sm font-semibold text-[#112217] hover:text-[#144A29] transition-colors px-2 py-1"
            >
              <Percent className="w-4 h-4 text-[#E8590C]" />
              <span>Offers</span>
            </Link>

            {/* Help / Support */}
            <Link
              to="/help"
              className="hidden lg:flex items-center gap-1.5 text-sm font-semibold text-[#112217] hover:text-[#144A29] transition-colors px-2 py-1"
            >
              <HelpCircle className="w-4 h-4 text-[#4B5A50]" />
              <span>Help</span>
            </Link>

            {/* Role Demo Quick-Switcher */}
            <div className="relative">
              <button
                onClick={() => setRoleSwitcherOpen(!roleSwitcherOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF4EE] border border-[#C5DEC8] text-xs font-bold text-[#144A29] hover:bg-[#DDF0E3] transition-all"
                title="Switch role for demo testing"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E8590C]" />
                <span className="hidden sm:inline">Role:</span>
                <span className="capitalize">{user ? user.role.replace('_', ' ') : 'Guest'}</span>
                <ChevronDown className="w-3 h-3" />
              </button>

              {roleSwitcherOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#E2E8E3] p-2 z-50 animate-fade-in">
                  <div className="px-3 py-2 border-b border-[#F0ECE4] mb-1">
                    <p className="text-xs font-bold text-[#112217]">1-Click Demo Switcher</p>
                    <p className="text-[11px] text-[#7E8C82]">Instantly preview all 4 roles in Warangal</p>
                  </div>
                  <button
                    onClick={() => handleRoleSelect('customer')}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-left hover:bg-[#FAF8F5] text-[#112217]"
                  >
                    <User className="w-4 h-4 text-[#144A29]" />
                    <div>
                      <div>Customer</div>
                      <div className="text-[10px] text-[#7E8C82]">Sneha Sharma (Order & Track)</div>
                    </div>
                  </button>
                  <button
                    onClick={() => handleRoleSelect('restaurant')}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-left hover:bg-[#FAF8F5] text-[#112217]"
                  >
                    <Store className="w-4 h-4 text-[#E8590C]" />
                    <div>
                      <div>Restaurant Partner</div>
                      <div className="text-[10px] text-[#7E8C82]">Kakatiya Military Hotel</div>
                    </div>
                  </button>
                  <button
                    onClick={() => handleRoleSelect('delivery_partner')}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-left hover:bg-[#FAF8F5] text-[#112217]"
                  >
                    <Bike className="w-4 h-4 text-[#2563EB]" />
                    <div>
                      <div>Delivery Partner</div>
                      <div className="text-[10px] text-[#7E8C82]">Ravi Teja (Offers & OTP)</div>
                    </div>
                  </button>
                  <button
                    onClick={() => handleRoleSelect('admin')}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-left hover:bg-[#FAF8F5] text-[#112217]"
                  >
                    <ShieldAlert className="w-4 h-4 text-[#7C3AED]" />
                    <div>
                      <div>Main Admin</div>
                      <div className="text-[10px] text-[#7E8C82]">Ranjith Kumar (Super Admin)</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Cart Button */}
            <Link
              to="/checkout"
              className="relative flex items-center gap-2 px-3.5 py-2 bg-[#144A29] hover:bg-[#0D381E] text-white rounded-full font-bold text-sm shadow-md transition-all active:scale-95"
            >
              <ShoppingBag className="w-4 h-4 text-[#FB923C]" />
              <span className="hidden sm:inline">Cart</span>
              {totalItemsCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-[#E8590C] text-white text-xs flex items-center justify-center font-extrabold">
                  {totalItemsCount}
                </span>
              )}
            </Link>

            {/* User Profile / Login */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-full hover:bg-[#FFFDF9] border border-transparent hover:border-[#E2E8E3] transition-all"
                >
                  <div className="w-8 h-8 rounded-full bg-[#144A29] text-white font-bold flex items-center justify-center text-xs shadow-sm">
                    {user.name.charAt(0)}
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#4B5A50] hidden sm:block" />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#EAE3D5] p-2 z-50 animate-fade-in">
                    <div className="px-3 py-2 border-b border-[#F2ECE1]">
                      <p className="text-xs font-bold text-[#181A1F] truncate">{user.name}</p>
                      <p className="text-[11px] text-[#8E95A2] truncate">{user.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#FFF2EC] text-[#FF5A1F] capitalize">
                        {user.role.replace('_', ' ')}
                      </span>
                    </div>

                    {user.role === 'customer' && (
                      <>
                        <Link
                          to="/orders"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#181A1F] hover:bg-[#FAF7F2] rounded-xl"
                        >
                          Orders & Live Tracking
                        </Link>
                        <Link
                          to="/profile"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#181A1F] hover:bg-[#FAF7F2] rounded-xl"
                        >
                          Saved Addresses
                        </Link>
                      </>
                    )}

                    {user.role === 'restaurant' && (
                      <Link
                        to="/restaurant/dashboard"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#FF5A1F] hover:bg-[#FFF2EC] rounded-xl"
                      >
                        Restaurant Dashboard
                      </Link>
                    )}

                    {user.role === 'delivery_partner' && (
                      <Link
                        to="/delivery-partner/dashboard"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#2563EB] hover:bg-[#EFF6FF] rounded-xl"
                      >
                        Delivery Dashboard
                      </Link>
                    )}

                    {user.role === 'admin' && (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#7C3AED] hover:bg-[#F5F3FF] rounded-xl"
                      >
                        Admin Control Center
                      </Link>
                    )}

                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl mt-1"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 rounded-full border border-[#EAE3D5] text-[#181A1F] hover:border-[#FF5A1F] hover:text-[#FF5A1F] text-xs font-bold bg-[#FFFDF9] transition-all"
              >
                Login
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Search Input Bar */}
        <div className="px-4 pb-3 sm:hidden">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8E95A2]" />
            <input
              type="text"
              placeholder="Search Warangal restaurants, dishes..."
              value={searchQuery}
              onChange={(e) => onSearch && onSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[#FFFDF9] border border-[#EAE3D5] rounded-full text-xs placeholder-[#8E95A2] text-[#181A1F] focus:outline-none focus:border-[#FF5A1F]"
            />
          </div>
        </div>
      </header>

      {/* Location Modal */}
      {locationModalOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#EAE3D5]">
            <div className="flex items-center justify-between pb-3 border-b border-[#F2ECE1]">
              <div>
                <h3 className="text-lg font-bold text-[#181A1F]">Choose Delivery Area</h3>
                <p className="text-xs text-[#5E6470]">Warangal, Telangana service areas</p>
              </div>
              <button
                onClick={() => setLocationModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#FAF7F2] text-[#5E6470] hover:bg-[#EAE3D5] flex items-center justify-center text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Use My Location Button */}
            <div className="mt-4">
              <button
                onClick={() => {
                  detectUserLocation();
                  setTimeout(() => setLocationModalOpen(false), 700);
                }}
                disabled={isDetecting}
                className="w-full flex items-center gap-3 p-3.5 rounded-2xl bg-[#FFF2EC] border border-[#FFD5C2] text-[#FF5A1F] hover:bg-[#FFE3D4] transition-all text-left"
              >
                <div className="w-8 h-8 rounded-full bg-[#FF5A1F] text-white flex items-center justify-center shrink-0">
                  <Crosshair className={`w-4 h-4 ${isDetecting ? 'animate-spin' : ''}`} />
                </div>
                <div>
                  <div className="text-xs font-bold">
                    {isDetecting ? 'Detecting Warangal location...' : 'Use My Current Location'}
                  </div>
                  <div className="text-[11px] text-[#8E95A2]">Using device GPS / central Warangal</div>
                </div>
              </button>
            </div>

            <div className="mt-4 max-h-64 overflow-y-auto space-y-1.5 pr-1">
              <div className="text-xs font-bold text-[#8E95A2] uppercase tracking-wider px-2 py-1">
                Configured Service Zones
              </div>
              {zones.map((zone) => {
                const isSelected = selectedLocation.id === zone.id;
                return (
                  <button
                    key={zone.id}
                    onClick={() => {
                      updateLocation(zone);
                      setLocationModalOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-2xl border text-left transition-all ${
                      isSelected
                        ? 'bg-[#FFFDF9] border-[#FF5A1F] ring-1 ring-[#FF5A1F]'
                        : 'border-[#F2ECE1] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <MapPin className={`w-4 h-4 mt-0.5 ${isSelected ? 'text-[#FF5A1F]' : 'text-[#8E95A2]'}`} />
                      <div>
                        <div className="text-xs font-bold text-[#181A1F]">{zone.name}</div>
                        <div className="text-[11px] text-[#8E95A2]">{zone.landmark} • {zone.pincode}</div>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-[#0D9488]">
                      ₹{zone.delivery_fee} delivery
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
