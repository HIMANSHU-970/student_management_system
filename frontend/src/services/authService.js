
import axios from "axios";

const API = `${import.meta.env.VITE_API_URL || "http://localhost:5002"}/api/auth`;

const apiClient = axios.create({
  baseURL: API,
  headers: {
    "Content-Type": "application/json"
  }
});

// Automatically attach JWT token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Existing Signup API
export const signupUser = (data) =>
  apiClient.post("/signup", data);

// Existing Login API
export const loginUser = (data) =>
  apiClient.post("/login", data);

// Forgot Password API - Send OTP
export const forgotPassword = (data) =>
  apiClient.post("/forgot-password", data);

// Reset Password API - Verify OTP and update password
export const resetPassword = (data) =>
  apiClient.post("/reset-password", data);
