import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('km_token') || null);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => {
          if (!res.ok) throw new Error('Token expired');
          return res.json();
        })
        .then(data => {
          setUser(data.user);
          if (data.restaurant) setRestaurant(data.restaurant);
        })
        .catch(() => {
          localStorage.removeItem('km_token');
          setToken(null);
          setUser(null);
          setRestaurant(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email, password, expectedRole) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, expectedRole })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Login failed');
    }

    localStorage.setItem('km_token', data.token);
    setToken(data.token);
    setUser(data.user);
    if (data.restaurant) setRestaurant(data.restaurant);
    return data;
  };

  const register = async (userData) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Registration failed');
    }

    localStorage.setItem('km_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('km_token');
    setToken(null);
    setUser(null);
    setRestaurant(null);
  };

  // Demo helper for testing the 4 required roles in 1 click
  const quickSwitchUser = async (role) => {
    const roleCredentials = {
      customer: { email: 'customer@kitemeals.in', password: 'customer123', expectedRole: 'customer' },
      restaurant: { email: 'kakatiya@kitemeals.in', password: 'rest123', expectedRole: 'restaurant' },
      delivery_partner: { email: 'ravi.rider@kitemeals.in', password: 'partner123', expectedRole: 'delivery_partner' },
      admin: { email: 'admin@kitemeals.in', password: 'admin123', expectedRole: 'admin' }
    };

    const creds = roleCredentials[role];
    if (creds) {
      return await login(creds.email, creds.password, creds.expectedRole);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        restaurant,
        loading,
        login,
        register,
        logout,
        quickSwitchUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
