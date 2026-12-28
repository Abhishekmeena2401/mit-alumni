import axios from 'axios';

// Uses VITE_API_URL in production (Vercel -> Render), or relative /api via Vite proxy locally
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true, // Send HTTP-only auth cookies on every request
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
