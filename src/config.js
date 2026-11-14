// Centralized DocGuard AI API Service Configuration
// Automatically picks up VITE_API_BASE_URL in production, falls back to empty string (same-origin) or localhost:5000 in dev
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL !== undefined 
  ? import.meta.env.VITE_API_BASE_URL 
  : 'http://localhost:5000';

export default API_BASE_URL;
