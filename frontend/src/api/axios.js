import axios from "axios";

/**
 * Shared Axios instance for all backend calls.
 * Base URL comes from VITE_API_URL.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

/**
 * Attaches the stored JWT (if any) to every outgoing request.
 * @param {import("axios").InternalAxiosRequestConfig} config
 * @returns {import("axios").InternalAxiosRequestConfig}
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
