import { createContext, useContext, useState } from 'react';
import { getProduct } from '../data/products';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('shopsphere_cart') || '[]'));
  const persist = (nextItems) => { setItems(nextItems); localStorage.setItem('shopsphere_cart', JSON.stringify(nextItems)); };
  const addItem = (productId, quantity = 1) => {
    const product = getProduct(productId);
    if (!product) return;
    const existing = items.find((item) => item.productId === product.id);
    const next = existing
      ? items.map((item) => item.productId === product.id ? { ...item, quantity: item.quantity + quantity } : item)
      : [...items, { id: product.id, productId: product.id, productName: product.title, imageUrl: product.image, price: product.price, quantity }];
    persist(next);
  };
  const updateItem = (productId, quantity) => persist(quantity > 0 ? items.map((item) => item.productId === productId ? { ...item, quantity } : item) : items);
  const removeItem = (productId) => persist(items.filter((item) => item.productId !== productId));
  const clearCart = () => persist([]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ items: items.map((item) => ({ ...item, subtotal: item.price * item.quantity })), loading: false, addItem, updateItem, removeItem, clearCart, refresh: () => {}, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
