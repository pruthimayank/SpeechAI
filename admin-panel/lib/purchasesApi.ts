// Purchases API Service for Admin
import api from "./api";
import { getAdminToken } from "./adminAuth";

const API_BASE_URL = api.baseURL;

export interface Purchase {
  id: number;
  client_id: number;
  client_name: string;
  client_email: string;
  plan: string;
  plan_id: number;
  plan_price: string;
  status: "pending" | "approved" | "declined";
  submitted_at: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  admin_notes: string | null;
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
 * Get all purchase requests
 * GET /api/admin/purchases/
 */
export async function getAllPurchases(status?: string): Promise<Purchase[]> {
  let url = `${API_BASE_URL}/api/admin/purchases/`;
  if (status && status !== "all") {
    url += `?status=${status}`;
  }
  
  const response = await fetch(url, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch purchases");
  }

  const data = await response.json();
  return data.purchases || [];
}

