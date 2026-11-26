import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CartItem, Product } from '@/types';
import {
  fetchCartApi,
  addToCartApi,
  updateCartItemApi,
  removeCartItemApi,
  clearCartApi,
  resolveImageUrl,
} from '@/lib/api';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, size: string, color?: string, quantity?: number) => void;
  removeFromCart: (productId: string | number, size: string) => void;
  updateQuantity: (productId: string | number, size: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartOriginalTotal: () => number;
  getCartCount: () => number;
  refreshCart: () => Promise<void>;
  loading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = '@littlestar_cart';

type CartAction =
  | { type: 'SET_CART'; payload: CartItem[] }
  | { type: 'ADD_TO_CART'; payload: { product: Product; size: string; color?: string; quantity: number } }
  | { type: 'REMOVE_FROM_CART'; payload: { productId: string | number; size: string } }
  | { type: 'UPDATE_QUANTITY'; payload: { productId: string | number; size: string; quantity: number } }
  | { type: 'CLEAR_CART' };

function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case 'SET_CART':
      return action.payload;

    case 'ADD_TO_CART': {
      const { product, size, color, quantity } = action.payload;
      const existingIndex = state.findIndex(
        item => item.id === product.id && item.size === size
      );
      if (existingIndex > -1) {
        const newState = [...state];
        newState[existingIndex] = {
          ...newState[existingIndex],
          quantity: newState[existingIndex].quantity + quantity,
        };
        return newState;
      }
      return [
        ...state,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          originalPrice: product.originalPrice,
          image: resolveImageUrl(product.images[0]),
          size,
          color: color || (product.colors && product.colors[0]) || 'Default',
          quantity,
          category: product.category,
        },
      ];
    }

    case 'REMOVE_FROM_CART':
      return state.filter(
        item => !(item.id === action.payload.productId && item.size === action.payload.size)
      );

    case 'UPDATE_QUANTITY': {
      const { productId, size, quantity } = action.payload;
      if (quantity <= 0) {
        return state.filter(item => !(item.id === productId && item.size === size));
      }
      return state.map(item =>
        item.id === productId && item.size === size
          ? { ...item, quantity }
          : item
      );
    }

    case 'CLEAR_CART':
      return [];

    default:
      return state;
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, dispatch] = useReducer(cartReducer, []);
  const [loading, setLoading] = React.useState(false);

  // Sync from server on mount
  const refreshCart = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchCartApi();
      if (data && Array.isArray(data.items)) {
        const serverItems: CartItem[] = data.items.map(line => {
          const prod = line.product || {};
          return {
            id: prod.legacyId || prod.id || line.productId || line.id,
            itemId: line.itemId,
            name: prod.name || 'Outfit',
            price: prod.price || 0,
            originalPrice: prod.originalPrice || Math.round((prod.price || 0) * 1.2),
            image: resolveImageUrl(prod.images?.[0]),
            size: line.size || 'Standard',
            color: line.color || 'Default',
            quantity: line.quantity || 1,
            category: prod.category || 'Kids',
          };
        });
        dispatch({ type: 'SET_CART', payload: serverItems });
        await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(serverItems)).catch(() => {});
      }
    } catch {
      // Fallback to local storage if offline
      const saved = await AsyncStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        try {
          dispatch({ type: 'SET_CART', payload: JSON.parse(saved) });
        } catch {}
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshCart();
  }, [refreshCart]);

  useEffect(() => {
    AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart)).catch(() => {});
  }, [cart]);

  const addToCart = (product: Product, size: string, color?: string, quantity = 1) => {
    const selectedColor = color || (product.colors && product.colors[0]) || 'Default';
    dispatch({ type: 'ADD_TO_CART', payload: { product, size, color: selectedColor, quantity } });
    addToCartApi(product.id, size, selectedColor, quantity).catch(() => {});
  };

  const removeFromCart = (productId: string | number, size: string) => {
    const item = cart.find(i => i.id === productId && i.size === size);
    dispatch({ type: 'REMOVE_FROM_CART', payload: { productId, size } });
    if (item?.itemId) {
      removeCartItemApi(item.itemId).catch(() => {});
    }
  };

  const updateQuantity = (productId: string | number, size: string, quantity: number) => {
    const item = cart.find(i => i.id === productId && i.size === size);
    dispatch({ type: 'UPDATE_QUANTITY', payload: { productId, size, quantity } });
    if (item?.itemId) {
      if (quantity <= 0) {
        removeCartItemApi(item.itemId).catch(() => {});
      } else {
        updateCartItemApi(item.itemId, quantity).catch(() => {});
      }
    }
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
    clearCartApi().catch(() => {});
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getCartOriginalTotal = () => {
    return cart.reduce((total, item) => total + item.originalPrice * item.quantity, 0);
  };

  const getCartCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getCartTotal,
        getCartOriginalTotal,
        getCartCount,
        refreshCart,
        loading,
      }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
