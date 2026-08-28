import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { getProduct } from '../data/products';
import { getLocalCoupons } from '../services/api';
import {
  subscribeUserCart,
  saveCartItemToFirestore,
  removeCartItemFromFirestore,
  clearCartInFirestore
} from '../services/cartService';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();

  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('shopsphere_cart') || '[]');
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('shopsphere_applied_coupon') || 'null');
    } catch {
      return null;
    }
  });

  // Real-time synchronization with Firestore when user is logged in
  useEffect(() => {
    if (!user?.uid) return;

    const unsubscribe = subscribeUserCart(user.uid, (firestoreItems) => {
      if (firestoreItems && firestoreItems.length > 0) {
        setItems(firestoreItems);
        localStorage.setItem('shopsphere_cart', JSON.stringify(firestoreItems));
      }
    });

    return () => unsubscribe();
  }, [user?.uid]);

  const persist = (nextItems) => {
    setItems(nextItems);
    localStorage.setItem('shopsphere_cart', JSON.stringify(nextItems));
  };

  const addItem = (productId, quantity = 1, productObj = null) => {
    const product = productObj || getProduct(productId);
    if (!product) return;

    const existing = items.find((item) => String(item.productId) === String(product.id));
    const newQty = existing ? Math.min(product.stock || 99, existing.quantity + quantity) : Math.min(product.stock || 99, quantity);

    const cartItem = {
      id: product.id,
      productId: String(product.id),
      productName: product.title || product.name || 'Product',
      name: product.title || product.name || 'Product',
      imageUrl: product.image || product.imageUrl || '',
      price: Number(product.price) || 0,
      originalPrice: Number(product.originalPrice || product.price * 1.2),
      stock: Number(product.stock ?? 50),
      quantity: newQty
    };

    const next = existing
      ? items.map((item) => (String(item.productId) === String(product.id) ? { ...item, quantity: newQty } : item))
      : [...items, cartItem];

    persist(next);

    // Sync to Firestore
    if (user?.uid) {
      saveCartItemToFirestore(user.uid, cartItem);
    }
  };

  const updateItem = (productId, quantity) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    const product = getProduct(productId);
    const maxStock = product?.stock || 99;
    const safeQty = Math.min(maxStock, quantity);

    const next = items.map((item) =>
      String(item.productId) === String(productId) ? { ...item, quantity: safeQty } : item
    );
    persist(next);

    if (user?.uid) {
      const updatedItem = next.find((i) => String(i.productId) === String(productId));
      if (updatedItem) {
        saveCartItemToFirestore(user.uid, updatedItem);
      }
    }
  };

  const removeItem = (productId) => {
    const next = items.filter((item) => String(item.productId) !== String(productId));
    persist(next);

    if (user?.uid) {
      removeCartItemFromFirestore(user.uid, productId);
    }
  };

  const clearCart = () => {
    persist([]);
    removeCoupon();
    if (user?.uid) {
      clearCartInFirestore(user.uid);
    }
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const rawSubtotal = items.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0);
  const totalSavings = items.reduce(
    (sum, item) => sum + ((Number(item.originalPrice) || Number(item.price) * 1.2) - Number(item.price)) * Number(item.quantity || 1),
    0
  );

  // Apply Coupon logic
  const applyCoupon = (code) => {
    if (!code || !code.trim()) {
      return { success: false, message: 'Please enter a coupon code' };
    }
    const cleanCode = code.trim().toUpperCase();
    const availableCoupons = getLocalCoupons();
    const coupon = availableCoupons.find((c) => c.code.toUpperCase() === cleanCode && c.active);

    if (!coupon) {
      return { success: false, message: `Coupon code "${cleanCode}" is invalid or expired` };
    }

    if (coupon.minimumOrderAmount && rawSubtotal < coupon.minimumOrderAmount) {
      return {
        success: false,
        message: `Minimum order amount of ₹${coupon.minimumOrderAmount.toLocaleString('en-IN')} required for ${coupon.code}`,
      };
    }

    const discountAmount = Math.round((rawSubtotal * coupon.discountPercentage) / 100);
    const couponData = {
      code: coupon.code,
      discountPercentage: coupon.discountPercentage,
      discountAmount,
    };

    setAppliedCoupon(couponData);
    localStorage.setItem('shopsphere_applied_coupon', JSON.stringify(couponData));
    return {
      success: true,
      message: `Coupon ${coupon.code} applied! Saved ₹${discountAmount.toLocaleString('en-IN')}`,
      coupon: couponData,
    };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    localStorage.removeItem('shopsphere_applied_coupon');
  };

  const couponDiscount = appliedCoupon ? Math.round((rawSubtotal * appliedCoupon.discountPercentage) / 100) : 0;
  const totalPrice = Math.max(0, rawSubtotal - couponDiscount);

  return (
    <CartContext.Provider
      value={{
        items: items.map((item) => ({ ...item, subtotal: Number(item.price || 0) * Number(item.quantity || 1) })),
        loading: false,
        addItem,
        updateItem,
        removeItem,
        clearCart,
        applyCoupon,
        removeCoupon,
        appliedCoupon,
        couponDiscount,
        rawSubtotal,
        totalSavings,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
