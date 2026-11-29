import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Search, ShoppingBag, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function MobileBottomNav() {
  const location = useLocation();
  const { totalItemsCount } = useCart();
  const { user } = useAuth();

  const isActive = (path) => location.pathname === path;

  // Determine user account path
  let accountPath = '/login';
  if (user) {
    if (user.role === 'customer') accountPath = '/orders';
    else if (user.role === 'restaurant') accountPath = '/restaurant/dashboard';
    else if (user.role === 'delivery_partner') accountPath = '/delivery-partner/dashboard';
    else if (user.role === 'admin') accountPath = '/admin/dashboard';
  }

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EAE3D5] px-4 py-2 flex items-center justify-around shadow-lg">
      <Link
        to="/"
        className={`flex flex-col items-center gap-1 text-[11px] font-bold ${
          isActive('/') ? 'text-[#FF5A1F]' : 'text-[#5E6470]'
        }`}
      >
        <Home className="w-5 h-5" />
        <span>Home</span>
      </Link>

      <Link
        to="/#restaurants"
        className={`flex flex-col items-center gap-1 text-[11px] font-bold ${
          isActive('/#restaurants') ? 'text-[#FF5A1F]' : 'text-[#5E6470]'
        }`}
      >
        <Search className="w-5 h-5" />
        <span>Search</span>
      </Link>

      <Link
        to="/checkout"
        className={`relative flex flex-col items-center gap-1 text-[11px] font-bold ${
          isActive('/checkout') ? 'text-[#FF5A1F]' : 'text-[#5E6470]'
        }`}
      >
        <div className="relative">
          <ShoppingBag className="w-5 h-5" />
          {totalItemsCount > 0 && (
            <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-[#FF5A1F] text-white text-[10px] flex items-center justify-center font-black">
              {totalItemsCount}
            </span>
          )}
        </div>
        <span>Cart</span>
      </Link>

      <Link
        to={accountPath}
        className={`flex flex-col items-center gap-1 text-[11px] font-bold ${
          isActive(accountPath) ? 'text-[#FF5A1F]' : 'text-[#5E6470]'
        }`}
      >
        <User className="w-5 h-5" />
        <span>{user ? 'Account' : 'Login'}</span>
      </Link>
    </div>
  );
}
