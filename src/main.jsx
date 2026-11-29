import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { LocationProvider } from './context/LocationContext';
import { CartProvider } from './context/CartContext';
import './index.css';

// Universal API routing bridge for Hostinger LiteSpeed hosting & MySQL
const originalFetch = window.fetch;
window.fetch = function(input, init) {
  if (typeof input === 'string' && (input.startsWith('/api/') || input === '/api')) {
    const isLocalDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (!isLocalDev) {
      const apiPath = input.replace(/^\/api\/?/, '');
      const parts = apiPath.split('?');
      const endpoint = parts[0];
      const query = parts[1] ? '&' + parts[1] : '';
      input = '/api.php?path=' + endpoint + query;
    }
  }
  return originalFetch.call(this, input, init);
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <LocationProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </LocationProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
