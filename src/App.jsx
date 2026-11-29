import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import RestaurantDetailPage from './pages/RestaurantDetailPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersHistoryPage from './pages/OrdersHistoryPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import RestaurantDashboardPage from './pages/RestaurantDashboardPage';
import DeliveryPartnerDashboardPage from './pages/DeliveryPartnerDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AuthLoginPage from './pages/AuthLoginPage';
import { 
  AboutPage, 
  ContactPage, 
  HelpPage, 
  LegalTermsPage, 
  PrivacyPolicyPage, 
  RefundPolicyPage,
  PartnerWithUsPage,
  BecomeDeliveryPartnerPage
} from './pages/StaticPages';

export default function App() {
  return (
    <Routes>
      {/* Consumer Discovery & Ordering */}
      <Route path="/" element={<HomePage />} />
      <Route path="/restaurant/:id" element={<RestaurantDetailPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/orders" element={<OrdersHistoryPage />} />
      <Route path="/orders/:id" element={<OrderTrackingPage />} />

      {/* Mandatory Four Direct Login Portals */}
      <Route path="/login" element={<AuthLoginPage />} />
      <Route path="/restaurant/login" element={<AuthLoginPage />} />
      <Route path="/delivery-partner/login" element={<AuthLoginPage />} />
      <Route path="/admin/login" element={<AuthLoginPage />} />

      {/* Role-Protected Dashboards */}
      <Route path="/restaurant/dashboard" element={<RestaurantDashboardPage />} />
      <Route path="/delivery-partner/dashboard" element={<DeliveryPartnerDashboardPage />} />
      <Route path="/admin/dashboard" element={<AdminDashboardPage />} />

      {/* Informational & Legal Pages */}
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/help" element={<HelpPage />} />
      <Route path="/terms" element={<LegalTermsPage />} />
      <Route path="/privacy" element={<PrivacyPolicyPage />} />
      <Route path="/refund-policy" element={<RefundPolicyPage />} />
      <Route path="/partner-with-us" element={<PartnerWithUsPage />} />
      <Route path="/become-delivery-partner" element={<BecomeDeliveryPartnerPage />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
