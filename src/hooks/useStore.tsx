'use client';

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { MockCartItem, MockWishlistItem, MockProduct, MockProductVariant } from '@/mocks/types';

// Types
interface StoreState {
  cart: MockCartItem[];
  wishlist: MockWishlistItem[];
  isCartOpen: boolean;
  isMobileMenuOpen: boolean;
  isSearchOpen: boolean;
  notifications: ToastNotification[];
}

interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}

type StoreAction =
  | { type: 'ADD_TO_CART'; payload: MockCartItem }
  | { type: 'REMOVE_FROM_CART'; payload: string }
  | { type: 'UPDATE_CART_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'SET_CART'; payload: MockCartItem[] }
  | { type: 'ADD_TO_WISHLIST'; payload: MockWishlistItem }
  | { type: 'REMOVE_FROM_WISHLIST'; payload: string }
  | { type: 'SET_WISHLIST'; payload: MockWishlistItem[] }
  | { type: 'TOGGLE_CART'; payload?: boolean }
  | { type: 'TOGGLE_MOBILE_MENU'; payload?: boolean }
  | { type: 'TOGGLE_SEARCH'; payload?: boolean }
  | { type: 'ADD_NOTIFICATION'; payload: ToastNotification }
  | { type: 'REMOVE_NOTIFICATION'; payload: string };

const initialState: StoreState = {
  cart: [],
  wishlist: [],
  isCartOpen: false,
  isMobileMenuOpen: false,
  isSearchOpen: false,
  notifications: [],
};

// Reducer
function storeReducer(state: StoreState, action: StoreAction): StoreState {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const existingIndex = state.cart.findIndex(
        item => item.variantId === action.payload.variantId
      );
      if (existingIndex >= 0) {
        const newCart = [...state.cart];
        const newQty = Math.min(
          newCart[existingIndex].quantity + action.payload.quantity,
          newCart[existingIndex].stock
        );
        newCart[existingIndex] = { ...newCart[existingIndex], quantity: newQty };
        return { ...state, cart: newCart };
      }
      return { ...state, cart: [...state.cart, action.payload] };
    }
    case 'REMOVE_FROM_CART':
      return { ...state, cart: state.cart.filter(item => item.id !== action.payload) };
    case 'UPDATE_CART_QUANTITY': {
      const newCart = state.cart.map(item =>
        item.id === action.payload.id
          ? { ...item, quantity: Math.max(1, Math.min(action.payload.quantity, item.stock)) }
          : item
      );
      return { ...state, cart: newCart };
    }
    case 'CLEAR_CART':
      return { ...state, cart: [] };
    case 'SET_CART':
      return { ...state, cart: action.payload };
    case 'ADD_TO_WISHLIST': {
      const exists = state.wishlist.some(item => item.productId === action.payload.productId);
      if (exists) return state;
      return { ...state, wishlist: [...state.wishlist, action.payload] };
    }
    case 'REMOVE_FROM_WISHLIST':
      return { ...state, wishlist: state.wishlist.filter(item => item.productId !== action.payload) };
    case 'SET_WISHLIST':
      return { ...state, wishlist: action.payload };
    case 'TOGGLE_CART':
      return { ...state, isCartOpen: action.payload ?? !state.isCartOpen };
    case 'TOGGLE_MOBILE_MENU':
      return { ...state, isMobileMenuOpen: action.payload ?? !state.isMobileMenuOpen };
    case 'TOGGLE_SEARCH':
      return { ...state, isSearchOpen: action.payload ?? !state.isSearchOpen };
    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [...state.notifications, action.payload] };
    case 'REMOVE_NOTIFICATION':
      return { ...state, notifications: state.notifications.filter(n => n.id !== action.payload) };
    default:
      return state;
  }
}

// Context
interface StoreContextType {
  state: StoreState;
  // Cart actions
  addToCart: (product: MockProduct, variant: MockProductVariant, quantity?: number) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;
  isInCart: (variantId: string) => boolean;
  // Wishlist actions
  addToWishlist: (product: MockProduct) => void;
  removeFromWishlist: (productId: string) => void;
  toggleWishlist: (product: MockProduct) => void;
  isInWishlist: (productId: string) => boolean;
  getWishlistCount: () => number;
  // UI actions
  toggleCart: (open?: boolean) => void;
  toggleMobileMenu: (open?: boolean) => void;
  toggleSearch: (open?: boolean) => void;
  // Notification actions
  showNotification: (message: string, type?: ToastNotification['type'], duration?: number) => void;
  removeNotification: (id: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

// Local Storage Keys
const CART_STORAGE_KEY = 'fitzy_cart';
const WISHLIST_STORAGE_KEY = 'fitzy_wishlist';

// Provider
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(storeReducer, initialState);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
      
      if (savedCart) {
        dispatch({ type: 'SET_CART', payload: JSON.parse(savedCart) });
      }
      if (savedWishlist) {
        dispatch({ type: 'SET_WISHLIST', payload: JSON.parse(savedWishlist) });
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
    }
  }, []);

  // Save to localStorage on changes
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
    } catch (error) {
      console.error('Error saving cart:', error);
    }
  }, [state.cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(state.wishlist));
    } catch (error) {
      console.error('Error saving wishlist:', error);
    }
  }, [state.wishlist]);

  // Auto-remove notifications
  useEffect(() => {
    state.notifications.forEach(notification => {
      const duration = notification.duration || 3000;
      const timer = setTimeout(() => {
        dispatch({ type: 'REMOVE_NOTIFICATION', payload: notification.id });
      }, duration);
      return () => clearTimeout(timer);
    });
  }, [state.notifications]);

  // Cart actions
  const addToCart = useCallback((product: MockProduct, variant: MockProductVariant, quantity = 1) => {
    const cartItem: MockCartItem = {
      id: `cart-${variant.id}`,
      productId: product.id,
      variantId: variant.id,
      productName: product.name,
      productSlug: product.slug,
      variantName: variant.name,
      sku: variant.sku,
      imageUrl: product.images[0]?.url || null,
      unitPrice: variant.sellingPrice,
      compareAtPrice: variant.compareAtPrice,
      quantity,
      stock: variant.stock,
    };
    dispatch({ type: 'ADD_TO_CART', payload: cartItem });
    showNotification(`${product.name} added to cart!`, 'success');
  }, []);

  const removeFromCart = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: id });
    showNotification('Item removed from cart', 'info');
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    dispatch({ type: 'UPDATE_CART_QUANTITY', payload: { id, quantity } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  const getCartTotal = useCallback(() => {
    return state.cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  }, [state.cart]);

  const getCartCount = useCallback(() => {
    return state.cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [state.cart]);

  const isInCart = useCallback((variantId: string) => {
    return state.cart.some(item => item.variantId === variantId);
  }, [state.cart]);

  // Wishlist actions
  const addToWishlist = useCallback((product: MockProduct) => {
    const wishlistItem: MockWishlistItem = {
      id: `wish-${product.id}`,
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      imageUrl: product.images[0]?.url || null,
      price: product.sellingPrice,
      compareAtPrice: product.compareAtPrice,
      inStock: product.stock > 0,
      addedAt: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_TO_WISHLIST', payload: wishlistItem });
    showNotification(`${product.name} added to wishlist!`, 'success');
  }, []);

  const removeFromWishlist = useCallback((productId: string) => {
    dispatch({ type: 'REMOVE_FROM_WISHLIST', payload: productId });
    showNotification('Removed from wishlist', 'info');
  }, []);

  const toggleWishlist = useCallback((product: MockProduct) => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  }, []);

  const isInWishlist = useCallback((productId: string) => {
    return state.wishlist.some(item => item.productId === productId);
  }, [state.wishlist]);

  const getWishlistCount = useCallback(() => {
    return state.wishlist.length;
  }, [state.wishlist]);

  // UI actions
  const toggleCart = useCallback((open?: boolean) => {
    dispatch({ type: 'TOGGLE_CART', payload: open });
  }, []);

  const toggleMobileMenu = useCallback((open?: boolean) => {
    dispatch({ type: 'TOGGLE_MOBILE_MENU', payload: open });
  }, []);

  const toggleSearch = useCallback((open?: boolean) => {
    dispatch({ type: 'TOGGLE_SEARCH', payload: open });
  }, []);

  // Notification actions
  const showNotification = useCallback((message: string, type: ToastNotification['type'] = 'info', duration = 3000) => {
    const id = `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    dispatch({ type: 'ADD_NOTIFICATION', payload: { id, type, message, duration } });
  }, []);

  const removeNotification = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_NOTIFICATION', payload: id });
  }, []);

  const value: StoreContextType = {
    state,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartCount,
    isInCart,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    isInWishlist,
    getWishlistCount,
    toggleCart,
    toggleMobileMenu,
    toggleSearch,
    showNotification,
    removeNotification,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

// Hook
export function useStore() {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}

// Convenience hooks
export function useCart() {
  const { state, addToCart, removeFromCart, updateQuantity, clearCart, getCartTotal, getCartCount, isInCart, toggleCart } = useStore();
  return {
    cart: state.cart,
    isCartOpen: state.isCartOpen,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartCount,
    isInCart,
    toggleCart,
  };
}

export function useWishlist() {
  const { state, addToWishlist, removeFromWishlist, toggleWishlist, isInWishlist, getWishlistCount } = useStore();
  return {
    wishlist: state.wishlist,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    isInWishlist,
    getWishlistCount,
  };
}

export function useNotifications() {
  const { state, showNotification, removeNotification } = useStore();
  return {
    notifications: state.notifications,
    showNotification,
    removeNotification,
  };
}
