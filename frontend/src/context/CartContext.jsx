import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { fetchCart, addToCartRequest, updateCartItemRequest, removeCartItemRequest } from '../api/cartApi';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const data = await fetchCart();
      setItems(data);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addItem = useCallback(async (productId, quantity = 1) => {
    const data = await addToCartRequest(productId, quantity);
    setItems(data);
  }, []);

  const updateItem = useCallback(async (productId, quantity) => {
    const data = await updateCartItemRequest(productId, quantity);
    setItems(data);
  }, []);

  const removeItem = useCallback(async (productId) => {
    const data = await removeCartItemRequest(productId);
    setItems(data);
  }, []);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.subtotal, 0);

  return (
    <CartContext.Provider value={{ items, loading, addItem, updateItem, removeItem, refresh, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
