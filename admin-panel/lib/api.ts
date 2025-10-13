// API client configuration
// In production, replace with actual backend URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default {
  baseURL: API_BASE_URL,
};

