'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const CompareContext = createContext(null);

export function CompareProvider({ children }) {
  const [compareList, setCompareList] = useState([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('rentindore_compare');
      if (saved) setCompareList(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  const persist = (list) => {
    setCompareList(list);
    try {
      localStorage.setItem('rentindore_compare', JSON.stringify(list));
    } catch {
      // ignore
    }
  };

  const toggleCompare = (listing) => {
    const exists = compareList.some((item) => item._id === listing._id);
    if (exists) {
      persist(compareList.filter((item) => item._id !== listing._id));
      toast.success('Removed from compare');
      return;
    }
    if (compareList.length >= 3) {
      toast.error('You can compare up to 3 listings side by side');
      return;
    }
    persist([...compareList, listing]);
    toast.success('Added to compare list');
  };

  const removeCompare = (id) => {
    persist(compareList.filter((item) => item._id !== id));
  };

  const clearCompare = () => {
    persist([]);
  };

  const isInCompare = (id) => compareList.some((item) => item._id === id);

  return (
    <CompareContext.Provider
      value={{
        compareList,
        toggleCompare,
        removeCompare,
        clearCompare,
        isInCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider');
  return ctx;
}
