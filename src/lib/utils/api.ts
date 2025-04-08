/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import axios from "axios";
import { store } from "@/redux/store";
import { refreshAuthToken } from "@/redux/thunks/authThunks";
import { logout } from "@/redux/slices/authSlice";


const api = axios.create({
  // baseURL: process.env.NEXT_PUBLIC_API_URL || "/api/v1",
  baseURL: process.env.NEXT_PUBLIC_API_URL || "https://backend.kiwanja.co.ke",

});

console.log("API BACKEND ROUTE -->> ", process.env.NEXT_PUBLIC_API_URL)
console.log("🚀 Axios baseURL:", api.defaults.baseURL);


// Track if we're already refreshing to prevent loops
let isRefreshing = false;
// Store failed requests to retry them after token refresh
let failedQueue: { resolve: (value: unknown) => void; reject: (reason?: any) => void; }[] = [];
// Last refresh timestamp to prevent excessive refreshes
let lastRefreshTime = 0;
// Minimum time between refresh attempts (5 seconds)
const REFRESH_COOLDOWN = 5000;

// Process the failed queue
const processQueue = (error: any, token: any) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  
  failedQueue = [];
};

// Request interceptor to add auth header
api.interceptors.request.use((config) => {
  console.log('Final Request URL:', config.baseURL + config.url);

    // Log headers of the incoming request
    console.log('Request Headers:', config.headers);

  // Skip auth header for auth-related requests to prevent loops
  const isAuthRequest = config.url?.includes('/auth/login') || 
                       config.url?.includes('/auth/register');
  
  if (!isAuthRequest) {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      config.headers['Content-Type'] = 'application/json';
      config.headers['Accept'] = 'application/json';
      config.headers['Access-Control-Allow-Origin'] = '*';
      config.headers['Access-Control-Allow-Credentials'] = 'true';
      config.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
      config.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization';
      config.headers['X-Requested-With'] = 'XMLHttpRequest';
      config.headers['Cache-Control'] = 'no-cache';
    }
  }
  
  return config;
});

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

     // Log the error response for better debugging
     console.error('Axios Error:', error.response);
     console.error('Error Message:', error.message);
     console.error('Error Config:', error.config);
    
    // Prevent refresh attempts if: 
    // 1. Not a 401 error
    // 2. Already tried refreshing this request
    // 3. It's a refresh token request itself
    // 4. No refresh token exists
    if (
      error.response?.status !== 401 || 
      originalRequest._retry || 
      originalRequest.url?.includes('/auth/refresh') ||
      !localStorage.getItem("refresh_token")
    ) {
      return Promise.reject(error);
    }
    
    // Check if we're within the cooldown period
    const now = Date.now();
    if (now - lastRefreshTime < REFRESH_COOLDOWN) {
      // If we've recently tried to refresh, don't try again
      // Just redirect to login
      localStorage.removeItem("token");
      localStorage.removeItem("refresh_token");
      store.dispatch(logout());
      
      if (typeof window !== 'undefined') {
        window.location.href = "/login";
      }
      
      return Promise.reject(error);
    }
    
    // Mark this request as retried
    originalRequest._retry = true;
    
    // If we're already refreshing, queue this request
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        })
        .catch(err => Promise.reject(err));
    }
    
    // Start refreshing
    isRefreshing = true;
    lastRefreshTime = now;
    
    try {
      // Try to refresh the token
      const refreshToken = localStorage.getItem("refresh_token");
      const result = await store.dispatch(refreshAuthToken()).unwrap();
      const newToken = result.access_token;
      
      // Update the failed requests with new token
      processQueue(null, newToken);
      
      // Retry the original request with new token
      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      // If refresh fails, process queue with error
      processQueue(refreshError, null);
      
      // Logout and redirect but don't throw - let the UI continue
      localStorage.removeItem("token");
      localStorage.removeItem("refresh_token");
      store.dispatch(logout());
      
      // Only redirect if in browser context
      if (typeof window !== 'undefined') {
        window.location.href = "/login";
      }
      
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;