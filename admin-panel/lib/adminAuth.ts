// Admin Authentication API Service
import api from "./api";

const API_BASE_URL = api.baseURL;

export interface AdminLoginRequest {
  email: string;
  password: string;
}

export interface AdminLoginResponse {
  token: string;
  admin: {
    username: string;
    email: string;
    auth_token: string;
  };
}

export interface AdminVerifyResponse {
  valid: boolean;
  admin?: {
    username: string;
    email: string;
  };
  error?: string;
}

/**
 * Admin Login
 * POST /api/auth/admin-login/
 */
export async function adminLogin(
  email: string,
  password: string
): Promise<AdminLoginResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/admin-login/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Login failed");
  }

  return response.json();
}

/**
 * Verify Admin Token
 * GET /api/auth/verify-admin-token/
 */
export async function verifyAdminToken(
  token: string
): Promise<AdminVerifyResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/verify-admin-token/`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    return {
      valid: false,
      error: error.error || "Invalid token",
    };
  }

  return response.json();
}

/**
 * Store admin data in localStorage
 */
export function storeAdminSession(token: string, admin: any) {
  localStorage.setItem("adminToken", token);
  localStorage.setItem("adminUser", JSON.stringify(admin));
}

/**
 * Get stored admin token
 */
export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("adminToken");
}

/**
 * Get stored admin user
 */
export function getAdminUser(): any | null {
  if (typeof window === "undefined") return null;
  const userData = localStorage.getItem("adminUser");
  return userData ? JSON.parse(userData) : null;
}

/**
 * Clear admin session
 */
export function clearAdminSession() {
  localStorage.removeItem("adminToken");
  localStorage.removeItem("adminUser");
}

/**
 * Check if admin is authenticated
 */
export async function isAdminAuthenticated(): Promise<boolean> {
  const token = getAdminToken();
  if (!token) return false;

  try {
    const result = await verifyAdminToken(token);
    return result.valid;
  } catch (error) {
    return false;
  }
}

/**
 * Change Admin Password
 * POST /api/auth/admin-change-password/
 */
export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

export interface ChangePasswordResponse {
  message: string;
}

export async function changeAdminPassword(
  data: ChangePasswordRequest
): Promise<ChangePasswordResponse> {
  const token = getAdminToken();
  if (!token) {
    throw new Error("No admin token found. Please log in again.");
  }

  const response = await fetch(`${API_BASE_URL}/api/auth/admin-change-password/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to change password");
  }

  return response.json();
}

