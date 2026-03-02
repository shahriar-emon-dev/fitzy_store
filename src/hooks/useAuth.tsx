'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { MockCustomer, MockAddress } from '@/mocks/types';

// Mock user data
const MOCK_USER: MockCustomer = {
  id: 'cust-1',
  authUserId: 'auth-1',
  name: 'Rahim Ahmed',
  phone: '+8801712345678',
  email: 'rahim@example.com',
  avatar: null,
  addresses: [
    {
      id: 'addr-1',
      label: 'Home',
      name: 'Rahim Ahmed',
      phone: '+8801712345678',
      address: 'House 12, Road 5, Block C',
      area: 'Banani',
      city: 'Dhaka',
      zone: 'INSIDE_DHAKA',
      postalCode: '1213',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Office',
      name: 'Rahim Ahmed',
      phone: '+8801712345678',
      address: 'Floor 3, Building A, IT Park',
      area: 'Mohakhali',
      city: 'Dhaka',
      zone: 'INSIDE_DHAKA',
      postalCode: '1212',
      isDefault: false,
    },
  ],
  totalSpent: 25890,
  orderCount: 12,
  createdAt: '2025-06-15T10:00:00Z',
};

const AUTH_STORAGE_KEY = 'fitzy_auth';

interface AuthState {
  user: MockCustomer | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextType extends AuthState {
  login: (phone: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (data: Partial<MockCustomer>) => Promise<void>;
  addAddress: (address: Omit<MockAddress, 'id'>) => Promise<void>;
  updateAddress: (id: string, address: Partial<MockAddress>) => Promise<void>;
  deleteAddress: (id: string) => Promise<void>;
  setDefaultAddress: (id: string) => Promise<void>;
}

interface RegisterData {
  name: string;
  phone: string;
  email?: string;
  password: string;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Load auth state from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    if (stored) {
      try {
        const user = JSON.parse(stored) as MockCustomer;
        setState({ user, isAuthenticated: true, isLoading: false });
      } catch {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        setState({ user: null, isAuthenticated: false, isLoading: false });
      }
    } else {
      setState({ user: null, isAuthenticated: false, isLoading: false });
    }
  }, []);

  // Protect account routes
  useEffect(() => {
    if (!state.isLoading && !state.isAuthenticated) {
      const protectedPaths = ['/account', '/checkout'];
      const isProtected = protectedPaths.some(path => pathname?.startsWith(path));
      if (isProtected) {
        router.push(`/login?redirect=${encodeURIComponent(pathname || '/')}`);
      }
    }
  }, [state.isLoading, state.isAuthenticated, pathname, router]);

  const login = useCallback(async (phone: string, password: string) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Mock validation - accept any phone with password "123456" or matching last 6 digits
    const isValidPassword = password === '123456' || password === phone.slice(-6);
    
    if (!isValidPassword) {
      return { success: false, error: 'Invalid phone number or password' };
    }
    
    // Create user with the provided phone
    const user: MockCustomer = {
      ...MOCK_USER,
      phone,
    };
    
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    setState({ user, isAuthenticated: true, isLoading: false });
    
    return { success: true };
  }, []);

  const register = useCallback(async (data: RegisterData) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Mock validation
    if (!data.phone || data.phone.length < 11) {
      return { success: false, error: 'Please enter a valid phone number' };
    }
    
    if (!data.name || data.name.length < 2) {
      return { success: false, error: 'Please enter your name' };
    }
    
    if (!data.password || data.password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters' };
    }
    
    // Create new user
    const user: MockCustomer = {
      id: `cust-${Date.now()}`,
      authUserId: `auth-${Date.now()}`,
      name: data.name,
      phone: data.phone,
      email: data.email || null,
      avatar: null,
      addresses: [],
      totalSpent: 0,
      orderCount: 0,
      createdAt: new Date().toISOString(),
    };
    
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    setState({ user, isAuthenticated: true, isLoading: false });
    
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setState({ user: null, isAuthenticated: false, isLoading: false });
    router.push('/');
  }, [router]);

  const updateProfile = useCallback(async (data: Partial<MockCustomer>) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    setState(prev => {
      if (!prev.user) return prev;
      const updated = { ...prev.user, ...data };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
      return { ...prev, user: updated };
    });
  }, []);

  const addAddress = useCallback(async (address: Omit<MockAddress, 'id'>) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const newAddress: MockAddress = {
      ...address,
      id: `addr-${Date.now()}`,
    };
    
    setState(prev => {
      if (!prev.user) return prev;
      const addresses = address.isDefault
        ? prev.user.addresses.map(a => ({ ...a, isDefault: false })).concat(newAddress)
        : [...prev.user.addresses, newAddress];
      const updated = { ...prev.user, addresses };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
      return { ...prev, user: updated };
    });
  }, []);

  const updateAddress = useCallback(async (id: string, address: Partial<MockAddress>) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    setState(prev => {
      if (!prev.user) return prev;
      let addresses = prev.user.addresses.map(a =>
        a.id === id ? { ...a, ...address } : a
      );
      // If setting as default, unset others
      if (address.isDefault) {
        addresses = addresses.map(a =>
          a.id === id ? a : { ...a, isDefault: false }
        );
      }
      const updated = { ...prev.user, addresses };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
      return { ...prev, user: updated };
    });
  }, []);

  const deleteAddress = useCallback(async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    setState(prev => {
      if (!prev.user) return prev;
      const addresses = prev.user.addresses.filter(a => a.id !== id);
      const updated = { ...prev.user, addresses };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
      return { ...prev, user: updated };
    });
  }, []);

  const setDefaultAddress = useCallback(async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    setState(prev => {
      if (!prev.user) return prev;
      const addresses = prev.user.addresses.map(a => ({
        ...a,
        isDefault: a.id === id,
      }));
      const updated = { ...prev.user, addresses };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
      return { ...prev, user: updated };
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        updateProfile,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
