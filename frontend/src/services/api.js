/**
 * API Service Layer
 * Replaces direct Firebase Realtime Database SDK calls with REST calls to the Node.js backend.
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const handleResponse = async (res) => {
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `HTTP error! status: ${res.status}`);
  }
  return await res.json();
};

export const api = {
  // Settings
  getSettings: () => fetch(`${API_BASE_URL}/settings`).then(handleResponse),
  updateSettings: (data) => fetch(`${API_BASE_URL}/settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),

  // Products
  getProducts: () => fetch(`${API_BASE_URL}/products`).then(handleResponse),
  createProduct: (data) => fetch(`${API_BASE_URL}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),
  updateProduct: (id, data) => fetch(`${API_BASE_URL}/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),
  deleteProduct: (id) => fetch(`${API_BASE_URL}/products/${id}`, {
    method: 'DELETE'
  }).then(handleResponse),

  // Categories
  getCategories: () => fetch(`${API_BASE_URL}/categories`).then(handleResponse),
  createCategory: (data) => fetch(`${API_BASE_URL}/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),
  updateCategory: (id, data) => fetch(`${API_BASE_URL}/categories/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),
  deleteCategory: (id) => fetch(`${API_BASE_URL}/categories/${id}`, {
    method: 'DELETE'
  }).then(handleResponse),

  // Orders
  getOrders: () => fetch(`${API_BASE_URL}/orders`).then(handleResponse),
  createOrder: (data) => fetch(`${API_BASE_URL}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),
  updateOrderStatus: (id, status) => fetch(`${API_BASE_URL}/orders/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  }).then(handleResponse),
  deleteOrder: (id) => fetch(`${API_BASE_URL}/orders/${id}`, {
    method: 'DELETE'
  }).then(handleResponse),

  // Reviews
  getReviews: (productId) => fetch(`${API_BASE_URL}/products/${productId}/reviews`).then(handleResponse),
  createReview: (productId, data) => fetch(`${API_BASE_URL}/products/${productId}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),
  deleteReview: (productId, reviewId) => fetch(`${API_BASE_URL}/products/${productId}/reviews/${reviewId}`, {
    method: 'DELETE'
  }).then(handleResponse),

  // Users
  getUser: (id) => fetch(`${API_BASE_URL}/users/${id}`).then(handleResponse),
  updateUser: (id, data) => fetch(`${API_BASE_URL}/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse)
};
