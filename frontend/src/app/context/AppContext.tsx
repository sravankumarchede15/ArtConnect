import React, { createContext, useContext, useState, useEffect } from 'react';

export interface CartItem {
  id: string;
  type: 'product' | 'course';
  title: string;
  price: number;
  image: string;
  quantity: number;
}

export interface Course {
  id: string;
  title: string;
  instructor: string;
  price: number;
  rating: number;
  students: number;
  image: string;
  duration: string;
  level: string;
  category: string;
  lessons: number;
  hasFreeTrail?: boolean;
  trialDays?: number;
}

export interface Product {
  id: string;
  title: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  category: string;
  stock: number;
  seller?: string;
}

interface AppContextType {
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'quantity'>) => void;
  removeFromCart: (id: string) => void;
  updateCartQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  enrolledCourses: string[];
  enrollCourse: (courseId: string) => void;
  wishlist: string[];
  toggleWishlist: (itemId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [enrolledCourses, setEnrolledCourses] = useState<string[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);

  useEffect(() => {
    const savedCart = localStorage.getItem('artconnect_cart');
    const savedEnrolled = localStorage.getItem('artconnect_enrolled');
    const savedWishlist = localStorage.getItem('artconnect_wishlist');
    
    if (savedCart) setCart(JSON.parse(savedCart));
    if (savedEnrolled) setEnrolledCourses(JSON.parse(savedEnrolled));
    if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
  }, []);

  const addToCart = (item: Omit<CartItem, 'quantity'>) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        const updated = prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
        localStorage.setItem('artconnect_cart', JSON.stringify(updated));
        return updated;
      }
      const updated = [...prev, { ...item, quantity: 1 }];
      localStorage.setItem('artconnect_cart', JSON.stringify(updated));
      return updated;
    });
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      localStorage.setItem('artconnect_cart', JSON.stringify(updated));
      return updated;
    });
  };

  const updateCartQuantity = (id: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) {
        const updated = prev.filter((item) => item.id !== id);
        localStorage.setItem('artconnect_cart', JSON.stringify(updated));
        return updated;
      }
      const updated = prev.map((item) =>
        item.id === id ? { ...item, quantity } : item
      );
      localStorage.setItem('artconnect_cart', JSON.stringify(updated));
      return updated;
    });
  };

  const clearCart = () => {
    setCart([]);
    localStorage.setItem('artconnect_cart', JSON.stringify([]));
  };

  const enrollCourse = (courseId: string) => {
    setEnrolledCourses((prev) => {
      if (prev.includes(courseId)) return prev;
      const updated = [...prev, courseId];
      localStorage.setItem('artconnect_enrolled', JSON.stringify(updated));
      return updated;
    });
  };

  const toggleWishlist = (itemId: string) => {
    setWishlist((prev) => {
      const updated = prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId];
      localStorage.setItem('artconnect_wishlist', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AppContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        enrolledCourses,
        enrollCourse,
        wishlist,
        toggleWishlist,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
