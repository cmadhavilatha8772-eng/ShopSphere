import axiosClient from './axiosClient';

export const fetchProducts = (params = {}) =>
  axiosClient.get('/products', { params }).then((res) => res.data);

export const fetchProductById = (id) =>
  axiosClient.get(`/products/${id}`).then((res) => res.data);

export const fetchCategories = () =>
  axiosClient.get('/categories').then((res) => res.data);
