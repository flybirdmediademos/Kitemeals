import React, { createContext, useContext, useState } from 'react';

const LocationContext = createContext();

export const WARANGAL_ZONES = [
  { id: 'zone-1', name: 'Hanamkonda', landmark: 'Near Public Gardens / Collectorate', pincode: '506001', delivery_fee: 25 },
  { id: 'zone-2', name: 'Kazipet', landmark: 'Near Kazipet Railway Station / NIT', pincode: '506003', delivery_fee: 30 },
  { id: 'zone-3', name: 'Subedari', landmark: 'Near District Court / Arts College', pincode: '506001', delivery_fee: 25 },
  { id: 'zone-4', name: 'Nakkalagutta', landmark: 'Near Asian Sridevi Mall', pincode: '506001', delivery_fee: 25 },
  { id: 'zone-5', name: 'Hunter Road', landmark: 'Near Kakatiya Medical College', pincode: '506002', delivery_fee: 35 },
  { id: 'zone-6', name: 'Waddepally', landmark: 'Near Waddepally Lake & KU Campus', pincode: '506370', delivery_fee: 35 },
  { id: 'zone-7', name: 'Kishanpura', landmark: 'Near Padmakshi Temple Hill', pincode: '506001', delivery_fee: 25 },
  { id: 'zone-8', name: 'Warangal City / Girmajipet', landmark: 'Near Warangal Fort & Station', pincode: '506002', delivery_fee: 40 }
];

export function LocationProvider({ children }) {
  const [selectedLocation, setSelectedLocation] = useState(() => {
    const saved = localStorage.getItem('km_user_location');
    return saved ? JSON.parse(saved) : WARANGAL_ZONES[0];
  });

  const [isDetecting, setIsDetecting] = useState(false);

  const updateLocation = (zone) => {
    setSelectedLocation(zone);
    localStorage.setItem('km_user_location', JSON.stringify(zone));
  };

  const detectUserLocation = () => {
    setIsDetecting(true);
    // Emulate geolocation detection for Warangal
    setTimeout(() => {
      // Pick Hanamkonda / Subedari as central Warangal location
      const detected = WARANGAL_ZONES[0];
      updateLocation(detected);
      setIsDetecting(false);
    }, 600);
  };

  // Check if restaurant is serviceable from the selected location
  const isRestaurantServiceable = (restaurant) => {
    if (!restaurant) return true;
    // If restaurant has specific zone, check or support cross-city delivery up to radius
    return true; // All curated Warangal demo restaurants deliver across the tri-cities area
  };

  return (
    <LocationContext.Provider
      value={{
        selectedLocation,
        updateLocation,
        detectUserLocation,
        isDetecting,
        zones: WARANGAL_ZONES,
        isRestaurantServiceable
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  return useContext(LocationContext);
}
