// frontend/src/contexts/AuthContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';
import API from '../api';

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
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const loadUser = () => {
      try {
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');
        
        if (token && savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (error) {
        console.error('Failed to load user from storage:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } finally {
        setInitializing(false);
      }
    };

    loadUser();
  }, []);

  const signup = async (userData) => {
    setLoading(true);
    try {
      console.log('📤 Sending signup request:', userData);
      
      const response = await API.post('/signup', userData);
      
      console.log('✅ Signup response:', response.data);
      
      if (response.data.success) {
        return { 
          success: true, 
          user: response.data.user,
          message: response.data.message 
        };
      } else {
        return { 
          success: false, 
          error: response.data.error || 'Signup failed' 
        };
      }
    } catch (error) {
      console.error('❌ Signup error:', error);
      
      const errorMessage = error.response?.data?.error 
        || error.message 
        || 'Network error. Please check your connection.';
      
      return { 
        success: false, 
        error: errorMessage 
      };
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      console.log('📤 Sending login request for:', email);
      
      const response = await API.post('/login', { email, password });
      
      console.log('✅ Login response:', response.data);
      
      if (response.data.success && response.data.token) {
        const { token, user } = response.data;
        
        // Save to localStorage
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        // Update state
        setUser(user);
        
        return { 
          success: true, 
          user,
          message: 'Login successful' 
        };
      } else {
        return { 
          success: false, 
          error: response.data.error || 'Login failed' 
        };
      }
    } catch (error) {
      console.error('❌ Login error:', error);
      
      const errorMessage = error.response?.data?.error 
        || error.message 
        || 'Network error. Please check your connection.';
      
      return { 
        success: false, 
        error: errorMessage 
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const value = {
    user,
    loading,
    initializing,
    signup,
    login,
    logout,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};