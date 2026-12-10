'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favoriteIds, setFavoriteIds] = useState([]);

  const syncFavorites = (userData) => {
    const favs = (userData?.favorites || []).map((f) =>
      typeof f === 'string' ? f : f?._id
    ).filter(Boolean);
    setFavoriteIds(favs);
  };

  const fetchMe = useCallback(async () => {
    if (typeof window === 'undefined') return;
    const token = localStorage.getItem('rentindore_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      syncFavorites(data.user);
    } catch {
      localStorage.removeItem('rentindore_token');
      setUser(null);
      setFavoriteIds([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('rentindore_token', data.token);
    setUser(data.user);
    syncFavorites(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('rentindore_token', data.token);
    setUser(data.user);
    syncFavorites(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('rentindore_token');
    setUser(null);
    setFavoriteIds([]);
    toast.success('Logged out successfully');
  };

  const updateUser = (nextUser) => {
    setUser(nextUser);
    syncFavorites(nextUser);
  };

  const toggleFavorite = async (listingId) => {
    if (!user) {
      toast.error('Please log in to save listings to your wishlist');
      return null;
    }
    try {
      const { data } = await api.post(`/favorites/${listingId}`);
      const nextFavs = (data.favorites || []).map((id) => String(id));
      setFavoriteIds(nextFavs);
      setUser((prev) => (prev ? { ...prev, favorites: nextFavs } : prev));
      toast.success(data.message);
      return data.isFavorite;
    } catch (err) {
      toast.error(getErrorMessage(err));
      return null;
    }
  };

  const isFavorite = (listingId) => favoriteIds.includes(String(listingId));

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshUser: fetchMe,
        updateUser,
        favoriteIds,
        toggleFavorite,
        isFavorite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
