import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { WishlistProvider } from './contexts/WishlistContext';
import { Toaster } from 'react-hot-toast';

import ErrorBoundary from './components/common/ErrorBoundary';
import Navbar from './components/layout/Navbar';
import BottomNav from './components/layout/BottomNav';
import Footer from './components/layout/Footer';
import LoginModal from './components/auth/LoginModal';
import SignupModal from './components/auth/SignupModal';
import ForgotPasswordModal from './components/auth/ForgotPasswordModal';

import Home from './views/Home';
import UserProfile from './views/UserProfile';
import AccountSettings from './views/AccountSettings';
import BecomeHost from './views/BecomeHost';
import SearchResults from './views/SearchResults';
import PropertyDetail from './views/PropertyDetail';
import BookingConfirm from './views/BookingConfirm';
import BookingSuccess from './views/BookingSuccess';
import MyTrips from './views/MyTrips';
import Wishlists from './views/Wishlists';
import WishlistDetail from './views/WishlistDetail';
import Inbox from './views/Inbox';
import HostDashboard from './views/host/HostDashboard';
import HostListings from './views/host/HostListings';
import EditListing from './views/host/EditListing';
import HostCalendar from './views/host/HostCalendar';
import HostReservations from './views/host/HostReservations';
import HostEarnings from './views/host/HostEarnings';

// Error Views
import NotFound404 from './views/errors/NotFound404';
import Forbidden403 from './views/errors/Forbidden403';
import ServerError500 from './views/errors/ServerError500';

function AppContent() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-airbnb-dark font-sans selection:bg-primary/20 selection:text-primary">
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: '16px',
            background: '#222222',
            color: '#fff',
            fontSize: '14px',
          },
        }}
      />

      {/* Persistent Customer Navbar */}
      <Navbar />

      {/* Auth Modals */}
      <LoginModal />
      <SignupModal />
      <ForgotPasswordModal />

      {/* Route views */}
      <div className="flex-1 pb-16 md:pb-0">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/properties/:id" element={<PropertyDetail />} />
          <Route path="/booking/confirm" element={<BookingConfirm />} />
          <Route path="/booking/success/:id" element={<BookingSuccess />} />
          <Route path="/my-trips" element={<MyTrips />} />
          <Route path="/trips" element={<MyTrips />} />
          <Route path="/wishlists" element={<Wishlists />} />
          <Route path="/wishlists/:id" element={<WishlistDetail />} />
          <Route path="/inbox" element={<Inbox />} />
          <Route path="/messages" element={<Inbox />} />
          <Route path="/host" element={<HostDashboard />} />
          <Route path="/host/dashboard" element={<HostDashboard />} />
          <Route path="/host/listings" element={<HostListings />} />
          <Route path="/host/listings/:id/edit" element={<EditListing />} />
          <Route path="/host/calendar" element={<HostCalendar />} />
          <Route path="/host/reservations" element={<HostReservations />} />
          <Route path="/host/earnings" element={<HostEarnings />} />
          <Route path="/become-a-host" element={<BecomeHost />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/users/:id" element={<UserProfile />} />
          <Route path="/account-settings" element={<AccountSettings />} />

          {/* Error route benchmarks */}
          <Route path="/403" element={<Forbidden403 />} />
          <Route path="/500" element={<ServerError500 />} />
          <Route path="/404" element={<NotFound404 />} />

          {/* 404 Catch-All */}
          <Route path="*" element={<NotFound404 />} />
        </Routes>
      </div>

      {/* Persistent Customer Footer */}
      <Footer />

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav />
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <WishlistProvider>
          <Router>
            <AppContent />
          </Router>
        </WishlistProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
