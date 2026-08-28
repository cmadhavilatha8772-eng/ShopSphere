// Unified API service for ShopSphere
// Supports live Spring Boot backend calls and robust fallback for local preview state

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Helper to retrieve auth token
export function getAuthToken() {
  return localStorage.getItem('shopsphere_token');
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem('shopsphere_token', token);
  } else {
    localStorage.removeItem('shopsphere_token');
  }
}

export function getStoredUser() {
  try {
    const user = localStorage.getItem('shopsphere_user');
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user) {
  if (user) {
    localStorage.setItem('shopsphere_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('shopsphere_user');
  }
}

// Initial seed coupons
export const DEFAULT_COUPONS = [
  { id: 1, code: 'SAVE20', discountPercentage: 20, minimumOrderAmount: 1000, active: true },
  { id: 2, code: 'WELCOME10', discountPercentage: 10, minimumOrderAmount: 500, active: true },
  { id: 3, code: 'SPHERE50', discountPercentage: 50, minimumOrderAmount: 5000, active: true },
  { id: 4, code: 'FESTIVE15', discountPercentage: 15, minimumOrderAmount: 1500, active: true }
];

export function getLocalCoupons() {
  try {
    const coupons = localStorage.getItem('shopsphere_coupons');
    return coupons ? JSON.parse(coupons) : DEFAULT_COUPONS;
  } catch {
    return DEFAULT_COUPONS;
  }
}

export function saveLocalCoupons(coupons) {
  localStorage.setItem('shopsphere_coupons', JSON.stringify(coupons));
}

// Initial reviews
export const DEFAULT_REVIEWS = [
  { id: 1, productId: 1, userName: 'Aarav Sharma', rating: 5, comment: 'Exceptional sound quality and very comfortable for long hours!', createdAt: '2026-08-15' },
  { id: 2, productId: 1, userName: 'Priya Patel', rating: 4, comment: 'Great noise cancellation, battery lasts nearly 3 days on single charge.', createdAt: '2026-08-18' },
  { id: 3, productId: 2, userName: 'Rohan Verma', rating: 5, comment: 'Display is crisp and bright even outdoors. Highly recommended!', createdAt: '2026-08-20' },
  { id: 4, productId: 5, userName: 'Ananya Gupta', rating: 5, comment: 'Super fast laptop with incredible battery life for coding and design.', createdAt: '2026-08-22' }
];

export function getLocalReviews(productId) {
  try {
    const allReviews = JSON.parse(localStorage.getItem('shopsphere_reviews') || JSON.stringify(DEFAULT_REVIEWS));
    if (productId) {
      return allReviews.filter(r => String(r.productId) === String(productId));
    }
    return allReviews;
  } catch {
    return productId ? DEFAULT_REVIEWS.filter(r => String(r.productId) === String(productId)) : DEFAULT_REVIEWS;
  }
}

export function saveLocalReview(review) {
  const allReviews = getLocalReviews();
  const newReview = {
    id: Date.now(),
    createdAt: new Date().toISOString().split('T')[0],
    ...review
  };
  const updated = [newReview, ...allReviews];
  localStorage.setItem('shopsphere_reviews', JSON.stringify(updated));
  return newReview;
}

// Fetch wrapper with automatic headers
export async function apiRequest(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Request failed with status ${response.status}`);
  }

  return response.json();
}
