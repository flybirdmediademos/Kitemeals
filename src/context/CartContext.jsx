import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('km_cart');
    return saved ? JSON.parse(saved) : { restaurant: null, items: [] };
  });

  const [conflictModal, setConflictModal] = useState({
    isOpen: false,
    newItem: null,
    newRestaurant: null,
    selectedVariant: null,
    selectedAddons: []
  });

  useEffect(() => {
    localStorage.setItem('km_cart', JSON.stringify(cart));
  }, [cart]);

  // Compute unique item key based on variant & addons
  const getItemKey = (item, selectedVariant, selectedAddons = []) => {
    const variantKey = selectedVariant ? selectedVariant.name : 'base';
    const addonsKey = selectedAddons.map(a => a.name).sort().join('|');
    return `${item.id}_${variantKey}_${addonsKey}`;
  };

  const addItem = (item, restaurant, selectedVariant = null, selectedAddons = []) => {
    // Check if cart has items from a different restaurant
    if (cart.restaurant && cart.restaurant.id !== restaurant.id && cart.items.length > 0) {
      setConflictModal({
        isOpen: true,
        newItem: item,
        newRestaurant: restaurant,
        selectedVariant,
        selectedAddons
      });
      return false;
    }

    const itemKey = getItemKey(item, selectedVariant, selectedAddons);
    const existingIndex = cart.items.findIndex(i => i.itemKey === itemKey);

    let unitPrice = item.price;
    if (selectedVariant) {
      unitPrice = selectedVariant.price;
    }
    if (selectedAddons && selectedAddons.length > 0) {
      unitPrice += selectedAddons.reduce((sum, a) => sum + Number(a.price || 0), 0);
    }

    let updatedItems = [...cart.items];
    if (existingIndex > -1) {
      updatedItems[existingIndex].quantity += 1;
    } else {
      updatedItems.push({
        itemKey,
        id: item.id,
        name: item.name,
        is_veg: item.is_veg,
        price: unitPrice,
        basePrice: item.price,
        quantity: 1,
        selectedVariant,
        selectedAddons,
        image_url: item.image_url
      });
    }

    setCart({
      restaurant: {
        id: restaurant.id,
        name: restaurant.name,
        address: restaurant.address,
        zone: restaurant.zone,
        packaging_charge: restaurant.packaging_charge || 20,
        image_url: restaurant.image_url
      },
      items: updatedItems
    });

    return true;
  };

  const updateQuantity = (itemKey, delta) => {
    const updatedItems = cart.items
      .map(item => {
        if (item.itemKey === itemKey) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      })
      .filter(Boolean);

    if (updatedItems.length === 0) {
      setCart({ restaurant: null, items: [] });
    } else {
      setCart({ ...cart, items: updatedItems });
    }
  };

  const removeItem = (itemKey) => {
    const updatedItems = cart.items.filter(item => item.itemKey !== itemKey);
    if (updatedItems.length === 0) {
      setCart({ restaurant: null, items: [] });
    } else {
      setCart({ ...cart, items: updatedItems });
    }
  };

  const clearCart = () => {
    setCart({ restaurant: null, items: [] });
  };

  const resolveConflict = (proceedWithNew) => {
    if (proceedWithNew && conflictModal.newItem && conflictModal.newRestaurant) {
      const { newItem, newRestaurant, selectedVariant, selectedAddons } = conflictModal;
      let unitPrice = newItem.price;
      if (selectedVariant) unitPrice = selectedVariant.price;
      if (selectedAddons && selectedAddons.length > 0) {
        unitPrice += selectedAddons.reduce((sum, a) => sum + Number(a.price || 0), 0);
      }

      const itemKey = getItemKey(newItem, selectedVariant, selectedAddons);
      setCart({
        restaurant: {
          id: newRestaurant.id,
          name: newRestaurant.name,
          address: newRestaurant.address,
          zone: newRestaurant.zone,
          packaging_charge: newRestaurant.packaging_charge || 20,
          image_url: newRestaurant.image_url
        },
        items: [
          {
            itemKey,
            id: newItem.id,
            name: newItem.name,
            is_veg: newItem.is_veg,
            price: unitPrice,
            basePrice: newItem.price,
            quantity: 1,
            selectedVariant,
            selectedAddons,
            image_url: newItem.image_url
          }
        ]
      });
    }

    setConflictModal({
      isOpen: false,
      newItem: null,
      newRestaurant: null,
      selectedVariant: null,
      selectedAddons: []
    });
  };

  const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const totalItemsCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        subtotal,
        totalItemsCount,
        conflictModal,
        resolveConflict
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
