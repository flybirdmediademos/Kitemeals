import React, { useState } from 'react';
import { Check, Plus, Minus, X } from 'lucide-react';

export default function ItemCustomizerModal({ item, restaurant, isOpen, onClose, onConfirm }) {
  if (!isOpen || !item) return null;

  const [selectedVariant, setSelectedVariant] = useState(
    item.variants && item.variants.length > 0 ? item.variants[0] : null
  );
  const [selectedAddons, setSelectedAddons] = useState([]);

  const toggleAddon = (addon) => {
    if (selectedAddons.some(a => a.name === addon.name)) {
      setSelectedAddons(selectedAddons.filter(a => a.name !== addon.name));
    } else {
      setSelectedAddons([...selectedAddons, addon]);
    }
  };

  const calculatedPrice = (selectedVariant ? selectedVariant.price : item.price) +
    selectedAddons.reduce((sum, a) => sum + Number(a.price || 0), 0);

  const handleAdd = () => {
    onConfirm(item, restaurant, selectedVariant, selectedAddons);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#EAE3D5] max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between pb-4 border-b border-[#F2ECE1]">
          <div className="flex items-start gap-2.5">
            <span className={`diet-symbol ${item.is_veg ? 'diet-veg' : 'diet-non-veg'} mt-1`} />
            <div>
              <h3 className="text-base font-bold text-[#181A1F]">{item.name}</h3>
              <p className="text-xs text-[#5E6470] mt-0.5 line-clamp-2">{item.description}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#FAF7F2] text-[#5E6470] hover:bg-[#EAE3D5] flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Portion Variants */}
        {item.variants && item.variants.length > 0 && (
          <div className="mt-5">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#181A1F] mb-2.5">
              Choose Portion Variant
            </h4>
            <div className="space-y-2">
              {item.variants.map((v, idx) => {
                const isSelected = selectedVariant?.name === v.name;
                return (
                  <label
                    key={idx}
                    onClick={() => setSelectedVariant(v)}
                    className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[#FFFDF9] border-[#FF5A1F] ring-1 ring-[#FF5A1F]'
                        : 'border-[#EAE3D5] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        isSelected ? 'border-[#FF5A1F] bg-[#FF5A1F]' : 'border-[#8E95A2]'
                      }`}>
                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <span className="text-xs font-bold text-[#181A1F]">{v.name}</span>
                    </div>
                    <span className="text-xs font-bold text-[#181A1F]">₹{v.price}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Add-ons */}
        {item.addons && item.addons.length > 0 && (
          <div className="mt-5">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#181A1F] mb-2.5">
              Select Add-ons (Optional)
            </h4>
            <div className="space-y-2">
              {item.addons.map((a, idx) => {
                const isChecked = selectedAddons.some(sa => sa.name === a.name);
                return (
                  <label
                    key={idx}
                    onClick={() => toggleAddon(a)}
                    className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all ${
                      isChecked
                        ? 'bg-[#FFFDF9] border-[#0D9488] ring-1 ring-[#0D9488]'
                        : 'border-[#EAE3D5] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                        isChecked ? 'border-[#0D9488] bg-[#0D9488] text-white' : 'border-[#8E95A2]'
                      }`}>
                        {isChecked && <Check className="w-3 h-3" />}
                      </div>
                      <span className="text-xs font-medium text-[#181A1F]">{a.name}</span>
                    </div>
                    <span className="text-xs font-bold text-[#181A1F]">
                      {a.price > 0 ? `+₹${a.price}` : 'Free'}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom CTA */}
        <div className="mt-6 pt-4 border-t border-[#F2ECE1] flex items-center justify-between gap-4">
          <div>
            <span className="text-[11px] text-[#8E95A2] block">Total Item Price</span>
            <span className="text-lg font-black text-[#FF5A1F]">₹{calculatedPrice}</span>
          </div>
          <button
            onClick={handleAdd}
            className="flex-1 py-3 px-5 rounded-2xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-bold text-xs shadow-md transition-all active:scale-95"
          >
            Add to Order
          </button>
        </div>
      </div>
    </div>
  );
}
