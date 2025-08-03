import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Set up axios defaults
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, []);

  // Check if user is logged in on app start
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await axios.get('/api/auth/profile');
          setUser(response.data.user);
        } catch (error) {
          console.error('Auth check failed:', error);
          localStorage.removeItem('token');
          delete axios.defaults.headers.common['Authorization'];
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email, password, loginType = 'user') => {
    try {
      let response;
      
      if (loginType === 'retailer') {
        // For retailer login, use dedicated retailer login endpoint
        response = await axios.post('/api/auth/retailer-login', { email, password });
      } else {
        // For user login, try admin login first, then regular login
        try {
          // First try admin login
          response = await axios.post('/api/auth/admin-login', { email, password });
        } catch (adminError) {
          // If admin login fails, try regular user login
          response = await axios.post('/api/auth/login', { email, password });
        }
      }
      
      const { token, user } = response.data;
      
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(user);
      
      const successMessage = user.role === 'admin' 
        ? 'Admin login successful!' 
        : user.role === 'dealer' 
        ? 'Dealer login successful!' 
        : user.role === 'retailer'
        ? 'Retailer login successful!' 
        : 'Login successful!';
      
      toast.success(successMessage);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      const status = error.response?.data?.status;
      
      // Show different toast styles based on account status
      if (status === 'revoked') {
        toast.error(message, {
          duration: 6000,
          style: {
            background: '#FEE2E2',
            color: '#DC2626',
            border: '1px solid #FCA5A5'
          }
        });
      } else if (status === 'rejected') {
        toast.error(message, {
          duration: 5000,
          style: {
            background: '#FEF3C7',
            color: '#D97706',
            border: '1px solid #FCD34D'
          }
        });
      } else {
        toast.error(message);
      }
      
      return { success: false, error: message, status };
    }
  };

  const adminLogin = async (email, password) => {
    try {
      const response = await axios.post('/api/auth/admin-login', { email, password });
      const { token, user } = response.data;
      
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(user);
      
      toast.success('Admin login successful!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Admin login failed';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const retailerLogin = async (email, password) => {
    try {
      const response = await axios.post('/api/auth/retailer-login', { email, password });
      const { token, user } = response.data;
      
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(user);
      
      toast.success('Retailer login successful!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Retailer login failed';
      const status = error.response?.data?.status;
      
      // Show different toast styles based on account status
      if (status === 'revoked') {
        toast.error(message, {
          duration: 6000,
          style: {
            background: '#FEE2E2',
            color: '#DC2626',
            border: '1px solid #FCA5A5'
          }
        });
      } else if (status === 'rejected') {
        toast.error(message, {
          duration: 5000,
          style: {
            background: '#FEF3C7',
            color: '#D97706',
            border: '1px solid #FCD34D'
          }
        });
      } else {
        toast.error(message);
      }
      
      return { success: false, error: message, status };
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post('/api/auth/register', userData);
      const { token, user, message } = response.data;
      
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(user);
      
      toast.success(message);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    toast.success('Logged out successfully');
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await axios.put('/api/auth/profile', profileData);
      setUser(response.data.user);
      toast.success('Profile updated successfully');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Profile update failed';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const checkDealerStatus = async (email) => {
    try {
      const response = await axios.get(`/api/auth/dealer-status/${email}`);
      return response.data;
    } catch (error) {
      console.error('Check dealer status failed:', error);
      return null;
    }
  };

  const checkAccountStatus = async (email) => {
    try {
      const response = await axios.get(`/api/auth/account-status/${email}`);
      return response.data;
    } catch (error) {
      console.error('Check account status failed:', error);
      return null;
    }
  };

  const showSuccessToast = (message) => {
    toast.success(message, {
      duration: 4000,
      style: {
        background: '#D1FAE5',
        color: '#065F46',
        border: '1px solid #A7F3D0'
      }
    });
  };

  const value = {
    user,
    loading,
    login,
    adminLogin,
    retailerLogin,
    register,
    logout,
    updateProfile,
    checkDealerStatus,
    checkAccountStatus,
    showSuccessToast,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isDealer: user?.role === 'dealer',
    isRetailer: user?.role === 'retailer',
    isUser: user?.role === 'user'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 