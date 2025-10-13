// Client Authentication Service
// Handles client login, token verification, and session management

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface ClientLoginRequest {
  email: string;
  password: string;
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
    email: string;
    api_key: string;
    subscription_plan?: any;
  };
  error?: string;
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
 * NOTE: We do NOT store the API key - it's managed server-side for security
 */
export function storeClientSession(token: string, apiKey: string, client: any) {
  if (typeof window !== "undefined") {
    localStorage.setItem("token", token);
    // API key is NOT stored in browser for security reasons
    // Backend will add it automatically based on the auth token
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

