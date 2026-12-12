import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { wishlistService } from '../services/wishlist.service';
import SaveToWishlistModal from '../components/wishlist/SaveToWishlistModal';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user, openLogin } = useAuth();
  const [activePropertyId, setActivePropertyId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [savedPropertyIds, setSavedPropertyIds] = useState(new Set());

  // Function to refresh user's saved properties
  const refreshWishlists = useCallback(async () => {
    if (!user) {
      setSavedPropertyIds(new Set());
      return;
    }
    try {
      const lists = await wishlistService.getMyWishlists();
      // For each list, get properties
      const idSet = new Set();
      await Promise.all(
        lists.map(async (w) => {
          try {
            const detail = await wishlistService.getWishlist(w.id);
            if (detail?.properties) {
              detail.properties.forEach((p) => idSet.add(Number(p.id)));
            }
          } catch {
            // ignore individual list error
          }
        })
      );
      setSavedPropertyIds(idSet);
    } catch (err) {
      console.error('Failed to refresh wishlists:', err);
    }
  }, [user]);

  useEffect(() => {
    refreshWishlists();
  }, [refreshWishlists]);

  const openWishlistModal = useCallback(
    (propertyId) => {
      if (!user) {
        openLogin();
        return;
      }
      setActivePropertyId(Number(propertyId));
      setIsModalOpen(true);
    },
    [user, openLogin]
  );

  const closeWishlistModal = useCallback(() => {
    setIsModalOpen(false);
    setActivePropertyId(null);
  }, []);

  const isSaved = useCallback(
    (propertyId) => {
      if (!propertyId) return false;
      return savedPropertyIds.has(Number(propertyId));
    },
    [savedPropertyIds]
  );

  return (
    <WishlistContext.Provider
      value={{
        isSaved,
        openWishlistModal,
        refreshWishlists
      }}
    >
      {children}
      <SaveToWishlistModal
        isOpen={isModalOpen}
        onClose={closeWishlistModal}
        propertyId={activePropertyId}
        onWishlistUpdated={refreshWishlists}
      />
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
