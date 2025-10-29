// Sessions API Service for Admin
import api from "./api";
import { getAdminToken } from "./adminAuth";

const API_BASE_URL = api.baseURL;

export interface Session {
  id: number;
  client_id: number;
  client_name: string;
  client_email: string;
  client_username: string;
  auth_token: string;
  api_key: string;
  created_at: string;
  expires_at: string;
  requests_count: number;
  last_request_at: string;
  is_valid: boolean;
  is_expired: boolean;
  subscription_plan?: {
    id: number;
    name: string;
  };
}

/**
 * Get authentication headers
 */
function getAuthHeaders() {
  const token = getAdminToken();
  if (!token) {
    throw new Error("No admin token found. Please log in again.");
  }
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

/**
 * Get all client sessions
 * GET /api/admin/sessions/
 */
export async function getAllSessions(): Promise<Session[]> {
  const response = await fetch(`${API_BASE_URL}/api/admin/sessions/`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch sessions");
  }

  const data = await response.json();
  return data.sessions || [];
}

/**
 * Revoke/delete a session
 * DELETE /api/admin/sessions/<id>/revoke/
 */
export async function revokeSession(sessionId: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/admin/sessions/${sessionId}/revoke/`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to revoke session");
  }
}

