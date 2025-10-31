// Clients API Service
import api from "./api";
import { getAdminToken } from "./adminAuth";

const API_BASE_URL = api.baseURL;

export interface Client {
  id?: number;
  name: string;
  username: string;
  email: string;
  password?: string;
  api_key?: string;
  subscription_plan?: {
    id: number;
    name: string;
    price: number;
    limits: Record<string, any>;
    modules: string[];
    active: boolean;
  };
  subscription_purchased_at?: string;
  subscription_expires_at?: string;
  auth_token?: string;
  is_active?: boolean;
}

export interface CreateClientRequest {
  name: string;
  username: string;
  email: string;
  password: string;
  subscription_plan_id?: number;
}

export interface UpdateClientRequest {
  name?: string;
  email?: string;
  password?: string;
  subscription_plan_id?: number;
  subscription_expires_at?: string; // ISO format datetime string
  is_active?: boolean;
}

/**
 * Get authentication headers
 */
function getAuthHeaders() {
  const token = getAdminToken();
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

/**
 * Get all clients
 * GET /api/client/clients/
 */
export async function getAllClients(): Promise<Client[]> {
  const response = await fetch(`${API_BASE_URL}/api/client/clients/`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch clients");
  }

  return response.json();
}

/**
 * Get a specific client by ID
 * GET /api/client/clients/<id>/
 */
export async function getClientById(id: number): Promise<Client> {
  const response = await fetch(`${API_BASE_URL}/api/client/clients/${id}/`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch client");
  }

  return response.json();
}

/**
 * Create a new client
 * POST /api/client/clients/
 */
export async function createClient(data: CreateClientRequest): Promise<Client> {
  const response = await fetch(`${API_BASE_URL}/api/client/clients/`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create client");
  }

  return response.json();
}

/**
 * Update an existing client
 * PUT /api/client/clients/<id>/
 */
export async function updateClient(
  id: number,
  data: UpdateClientRequest
): Promise<Client> {
  const response = await fetch(`${API_BASE_URL}/api/client/clients/${id}/`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to update client");
  }

  return response.json();
}

/**
 * Delete a client
 * DELETE /api/client/clients/<id>/
 */
export async function deleteClient(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/client/clients/${id}/`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    // Only try to parse JSON if there's content
    const errorText = await response.text();
    let errorMessage = "Failed to delete client";
    try {
      const error = JSON.parse(errorText);
      errorMessage = error.error || errorMessage;
    } catch {
      // If not JSON, use the text or default message
      errorMessage = errorText || errorMessage;
    }
    throw new Error(errorMessage);
  }
}

/**
 * Get client usage history (admin only)
 * GET /api/admin/clients/<client_id>/usage/
 */
export async function getClientUsage(clientId: number): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/api/admin/clients/${clientId}/usage/`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch client usage");
  }

  return response.json();
}

