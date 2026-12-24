// Set VITE_API_URL (e.g. in .env.local) to use another backend.
export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";
