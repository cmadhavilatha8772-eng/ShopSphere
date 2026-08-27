import axiosClient from './axiosClient';

export const loginRequest = (credentials) =>
  axiosClient.post('/auth/login', credentials).then((res) => res.data);

export const registerRequest = (details) =>
  axiosClient.post('/auth/register', details).then((res) => res.data);
