import axiosClient from './axiosClient';

export const fetchCart = () => axiosClient.get('/cart').then((res) => res.data);

export const addToCartRequest = (productId, quantity = 1) =>
  axiosClient.post('/cart', { productId, quantity }).then((res) => res.data);

export const updateCartItemRequest = (productId, quantity) =>
  axiosClient.put(`/cart/${productId}`, { quantity }).then((res) => res.data);

export const removeCartItemRequest = (productId) =>
  axiosClient.delete(`/cart/${productId}`).then((res) => res.data);
