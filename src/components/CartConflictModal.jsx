import React from 'react';
import { AlertCircle, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartConflictModal() {
  const { cart, conflictModal, resolveConflict } = useCart();

  if (!conflictModal.isOpen || !conflictModal.newRestaurant) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#EAE3D5]">
        <div className="w-12 h-12 rounded-2xl bg-[#FFF2EC] text-[#FF5A1F] flex items-center justify-center mb-4 mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>

        <h3 className="text-lg font-black text-center text-[#181A1F]">
          Replace cart items?
        </h3>
        
        <p className="text-xs text-center text-[#5E6470] mt-2 leading-relaxed">
          Your cart currently contains delicious dishes from <strong className="text-[#181A1F]">{cart.restaurant?.name}</strong>. 
          Kite Meals delivers from one restaurant at a time to ensure fast, piping hot delivery.
        </p>

        <div className="mt-4 p-3 bg-[#FAF7F2] rounded-2xl border border-[#EAE3D5] text-xs">
          <div className="text-[11px] font-bold text-[#8E95A2] uppercase tracking-wider mb-1">
            New Selection
          </div>
          <div className="font-bold text-[#181A1F]">{conflictModal.newItem?.name}</div>
          <div className="text-[#5E6470]">from {conflictModal.newRestaurant?.name}</div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            onClick={() => resolveConflict(true)}
            className="w-full py-3 px-4 rounded-xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
          >
            <Trash2 className="w-4 h-4" />
            <span>Discard & Start New Cart</span>
          </button>
          <button
            onClick={() => resolveConflict(false)}
            className="w-full py-3 px-4 rounded-xl bg-[#FAF7F2] hover:bg-[#F2ECE1] text-[#181A1F] font-bold text-xs transition-all"
          >
            Keep Current Cart
          </button>
        </div>
      </div>
    </div>
  );
}
