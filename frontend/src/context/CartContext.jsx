import { createContext, useContext, useState, useCallback } from 'react';
import { cartApi } from '../api/cart';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      const res = await cartApi.getCart();
      setCart(res.data.data);
    } catch (err) {
      if (err.response?.status !== 401) {
        console.error('Error fetching cart:', err);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const addToCart = async (productId, quantity = 1) => {
    const res = await cartApi.addItem(productId, quantity);
    setCart(res.data.data);
    return res.data;
  };

  const updateQuantity = async (productId, quantity) => {
    const res = await cartApi.updateItem(productId, quantity);
    setCart(res.data.data);
    return res.data;
  };

  const removeFromCart = async (productId) => {
    const res = await cartApi.removeItem(productId);
    setCart(res.data.data);
    return res.data;
  };

  const clearCart = async () => {
    const res = await cartApi.clearCart();
    setCart(res.data.data);
    return res.data;
  };

  const itemCount = cart?.itemCount || 0;

  return (
    <CartContext.Provider
      value={{ cart, loading, fetchCart, addToCart, updateQuantity, removeFromCart, clearCart, itemCount }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
