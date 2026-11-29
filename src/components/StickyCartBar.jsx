import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function StickyCartBar() {
  const { cart, totalItemsCount, subtotal } = useCart();
  const location = useLocation();

  // Hide on checkout page or if cart is empty
  if (location.pathname === '/checkout' || totalItemsCount === 0 || !cart.restaurant) {
    return null;
  }

  return (
    <div className="fixed bottom-14 md:bottom-6 left-0 right-0 z-30 px-4 pointer-events-none animate-fade-in">
      <div className="max-w-xl mx-auto pointer-events-auto">
        <div className="bg-[#144A29] text-white rounded-2xl p-3 sm:p-4 shadow-2xl border border-[#1E6B3C] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E8590C] text-white flex items-center justify-center font-bold shadow-md shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div className="truncate">
              <div className="text-xs font-bold text-white flex items-center gap-2">
                <span>{totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}</span>
                <span className="text-emerald-300/60">|</span>
                <span className="text-[#FB923C] font-extrabold text-sm">₹{subtotal}</span>
              </div>
              <div className="text-[11px] text-[#A7F3D0] truncate">
                From: {cart.restaurant.name}
              </div>
            </div>
          </div>

          <Link
            to="/checkout"
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E8590C] hover:bg-[#C2410C] text-white font-bold text-xs sm:text-sm shrink-0 transition-all shadow-md active:scale-95"
          >
            <span>View Cart</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
