import React, { createContext, useContext, useState, useEffect } from 'react';
import adminService from '../services/admin.service';
import toast from 'react-hot-toast';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = localStorage.getItem('airbnb_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('airbnb_admin_token'));
  const [loading, setLoading] = useState(true);

  // Verify current session on mount
  useEffect(() => {
    async function checkAuth() {
      const storedToken = localStorage.getItem('airbnb_admin_token');
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const res = await adminService.getMe();
        const user = res.data?.user;
        if (user && user.role === 'admin') {
          setAdminUser(user);
          localStorage.setItem('airbnb_admin_user', JSON.stringify(user));
        } else {
          // Demoted or invalid role
          logout();
        }
      } catch (err) {
        console.error('Admin session validation failed:', err);
        logout();
      } finally {
        setLoading(false);
      }
    }

    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await adminService.login(email, password);
      const { user, token: newToken } = res.data || {};

      if (!user || user.role !== 'admin') {
        throw new Error('Access denied. This portal is restricted to platform administrators.');
      }

      setAdminUser(user);
      setToken(newToken);
      localStorage.setItem('airbnb_admin_token', newToken);
      localStorage.setItem('airbnb_admin_user', JSON.stringify(user));
      toast.success(`Welcome back, ${user.first_name || 'Admin'}!`);
      return user;
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Login failed';
      toast.error(message);
      throw err;
    }
  };

  const logout = () => {
    setAdminUser(null);
    setToken(null);
    localStorage.removeItem('airbnb_admin_token');
    localStorage.removeItem('airbnb_admin_user');
  };

  return (
    <AdminAuthContext.Provider
      value={{
        adminUser,
        token,
        isAuthenticated: !!adminUser && adminUser.role === 'admin',
        loading,
        login,
        logout
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
}
