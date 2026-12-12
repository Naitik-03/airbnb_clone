import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import AdminRouteGuard from './components/guards/AdminRouteGuard';
import AdminLayout from './components/layout/AdminLayout';

import AdminLogin from './views/auth/AdminLogin';
import Dashboard from './views/dashboard/Dashboard';
import UserManagement from './views/users/UserManagement';
import ListingManagement from './views/listings/ListingManagement';
import BookingManagement from './views/bookings/BookingManagement';
import ReviewManagement from './views/reviews/ReviewManagement';
import CategoryManagement from './views/categories/CategoryManagement';
import AmenityManagement from './views/amenities/AmenityManagement';
import PaymentTracking from './views/payments/PaymentTracking';
import Reports from './views/reports/Reports';
import ContentManagement from './views/content/ContentManagement';
import Settings from './views/settings/Settings';
import Forbidden403 from './views/errors/Forbidden403';
import NotFound404 from './views/errors/NotFound404';

export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: '12px',
            background: '#0F172A',
            color: '#fff',
            fontSize: '13px',
            border: '1px solid #1E293B'
          }
        }}
      />

      <Routes>
        {/* Public Admin Login */}
        <Route path="/login" element={<AdminLogin />} />
        <Route path="/403" element={<Forbidden403 />} />

        {/* Protected Admin Console */}
        <Route element={<AdminRouteGuard />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="listings" element={<ListingManagement />} />
            <Route path="bookings" element={<BookingManagement />} />
            <Route path="reviews" element={<ReviewManagement />} />
            <Route path="categories" element={<CategoryManagement />} />
            <Route path="amenities" element={<AmenityManagement />} />
            <Route path="payments" element={<PaymentTracking />} />
            <Route path="reports" element={<Reports />} />
            <Route path="content" element={<ContentManagement />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Route>

        {/* 404 Catch-all */}
        <Route path="*" element={<NotFound404 />} />
      </Routes>
    </>
  );
}
