// Client Authentication Service
// Handles client login, token verification, and session management

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface ClientLoginRequest {
  email: string;
  password: string;
}

export interface ClientSignupRequest {
  name: string;
  username: string;
  email: string;
  password: string;
  subscription_plan_id?: number;
}

export interface ClientSignupResponse {
  id: number;
  name: string;
  username: string;
  email: string;
  api_key: string;
  subscription_plan?: {
    id: number;
    name: string;
    price: number;
    limits: Record<string, any>;
    modules: string[];
    active: boolean;
  };
  subscription_purchased_at?: string;
  subscription_expires_at?: string | null;
  is_active: boolean;
  usage: Record<string, any>;
}

export interface ClientLoginResponse {
  token: string;
  client: {
    name: string;
    username: string;
    email: string;
    api_key: string;
    subscription_plan?: {
      id: number;
      name: string;
      price: number;
      limits: Record<string, any>;
      modules: string[];
      active: boolean;
    };
    auth_token: string;
  };
  api_key: string;
}

export interface ClientVerifyResponse {
  valid: boolean;
  client?: {
    name: string;
    username: string;
    email: string;
    api_key: string;
    subscription_plan?: any;
  };
  error?: string;
}

/**
 * Signup new client
 */
export async function clientSignup(
  data: ClientSignupRequest
): Promise<ClientSignupResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/client-signup/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Signup failed");
  }

  return response.json();
}

/**
 * Login client with email and password
 */
export async function clientLogin(
  email: string,
  password: string
): Promise<ClientLoginResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/client-login/`, {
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
 * Verify client token with backend
 */
export async function verifyClientToken(
  token: string
): Promise<ClientVerifyResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/verify-client-token/`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    return { valid: false, error: "Invalid token" };
  }

  return response.json();
}

/**
 * Store client session in localStorage
 * Stores both token and API key for frontend use
 */
export function storeClientSession(token: string, apiKey: string, client: any) {
  if (typeof window !== "undefined") {
    localStorage.setItem("token", token);
    localStorage.setItem("apiKey", apiKey); // Store API key
    localStorage.setItem("user", JSON.stringify({
      name: client.name,
      email: client.email,
      plan: client.subscription_plan?.name || "Free",
      username: client.username,
    }));
  }
}

/**
 * Get client token from localStorage
 */
export function getClientToken(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token");
  }
  return null;
}

/**
 * Get client API key from localStorage
 */
export function getClientApiKey(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem("apiKey");
  }
  return null;
}

/**
 * Get client user data from localStorage
 */
export function getClientUser(): any | null {
  if (typeof window !== "undefined") {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  }
  return null;
}

/**
 * Clear client session from localStorage
 */
export function clearClientSession() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("token");
    localStorage.removeItem("apiKey");
    localStorage.removeItem("user");
  }
}

/**
 * Check if client is authenticated
 */
export async function isClientAuthenticated(): Promise<boolean> {
  const token = getClientToken();
  if (!token) return false;

  try {
    const result = await verifyClientToken(token);
    return result.valid;
  } catch {
    return false;
  }
}

/**
 * Session Info Interface
 */
export interface SessionInfo {
  client: {
    id: number;
    name: string;
    username: string;
    email: string;
    api_key: string;
    subscription_plan?: any;
  };
  session_id: number;
  created_at: string;
  expires_at: string;
  requests_count: number;
  last_request_at: string;
  is_valid: boolean;
  is_expired: boolean;
}

/**
 * Get client session information
 */
export async function getSessionInfo(): Promise<SessionInfo> {
  const token = getClientToken();
  if (!token) {
    throw new Error("No token found");
  }

  const response = await fetch(`${API_BASE_URL}/api/client/get-session-info/`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch session info");
  }

  return response.json();
}

/**
 * Logout client and clear session
 */
export async function clientLogout(): Promise<void> {
  const token = getClientToken();
  
  // Clear local session regardless of API call result
  clearClientSession();
  
  // Optionally notify backend (if logout endpoint exists)
  if (token) {
    try {
      await fetch(`${API_BASE_URL}/api/auth/client-logout/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
    } catch (error) {
      // Ignore errors - session is already cleared locally
      console.warn("Failed to notify backend of logout:", error);
    }
  }
}

