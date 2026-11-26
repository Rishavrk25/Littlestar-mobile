import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product } from '@/types';
import {
  fetchWishlistApi,
  addToWishlistApi,
  removeFromWishlistApi,
  resolveImageUrl,
} from '@/lib/api';

interface WishlistContextType {
  wishlist: Product[];
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string | number) => void;
  isInWishlist: (productId: string | number) => boolean;
  clearWishlist: () => void;
  refreshWishlist: () => Promise<void>;
  loading: boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

const WISHLIST_STORAGE_KEY = '@littlestar_wishlist';

type WishlistAction =
  | { type: 'SET_WISHLIST'; payload: Product[] }
  | { type: 'ADD_TO_WISHLIST'; payload: Product }
  | { type: 'REMOVE_FROM_WISHLIST'; payload: string | number }
  | { type: 'CLEAR_WISHLIST' };

function wishlistReducer(state: Product[], action: WishlistAction): Product[] {
  switch (action.type) {
    case 'SET_WISHLIST':
      return action.payload;

    case 'ADD_TO_WISHLIST': {
      const product = action.payload;
      if (state.find(item => item.id === product.id)) return state;
      return [...state, product];
    }

    case 'REMOVE_FROM_WISHLIST':
      return state.filter(item => item.id !== action.payload);

    case 'CLEAR_WISHLIST':
      return [];

    default:
      return state;
  }
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [wishlist, dispatch] = useReducer(wishlistReducer, []);
  const [loading, setLoading] = React.useState(false);

  const refreshWishlist = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchWishlistApi();
      if (data && Array.isArray(data.items)) {
        const serverItems: Product[] = data.items.map(p => ({
          id: p.legacyId || p.id || p._id,
          name: p.name,
          category: p.category,
          subCategory: p.subcategory || p.subCategory,
          description: p.description,
          price: p.price,
          originalPrice: p.originalPrice || Math.round(p.price * 1.2),
          discount: p.discount || 0,
          images: (p.images || []).map(resolveImageUrl),
          sizes: p.sizes || ['2-3Y', '3-4Y', '4-5Y'],
          colors: p.colors || ['Default'],
          ageRange: Array.isArray(p.ageRange) ? p.ageRange.join(', ') : p.ageRange || '2-8',
          occasion: Array.isArray(p.occasion) ? p.occasion[0] : p.occasion,
          material: p.material || '100% Cotton',
          rating: p.rating || 4.8,
          reviews: p.reviews || 24,
          featured: p.featured || false,
          newArrival: p.newArrival || false,
          stock: p.stock || 20,
          tags: p.tags || [],
        }));
        dispatch({ type: 'SET_WISHLIST', payload: serverItems });
        await AsyncStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(serverItems)).catch(() => {});
      }
    } catch {
      const saved = await AsyncStorage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) {
        try {
          dispatch({ type: 'SET_WISHLIST', payload: JSON.parse(saved) });
        } catch {}
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshWishlist();
  }, [refreshWishlist]);

  useEffect(() => {
    AsyncStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist)).catch(() => {});
  }, [wishlist]);

  const addToWishlist = (product: Product) => {
    dispatch({ type: 'ADD_TO_WISHLIST', payload: product });
    addToWishlistApi(product.id).catch(() => {});
  };

  const removeFromWishlist = (productId: string | number) => {
    dispatch({ type: 'REMOVE_FROM_WISHLIST', payload: productId });
    removeFromWishlistApi(productId).catch(() => {});
  };

  const isInWishlist = (productId: string | number) => {
    return wishlist.some(item => String(item.id) === String(productId));
  };

  const clearWishlist = () => {
    dispatch({ type: 'CLEAR_WISHLIST' });
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        clearWishlist,
        refreshWishlist,
        loading,
      }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
