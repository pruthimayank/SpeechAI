// Plans API Service for Clients
// Clients can view available plans to upgrade/downgrade
import { getClientToken } from "./clientAuth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface SubscriptionPlan {
  id: number;
  name: string;
  price: number;
  limits: Record<string, any>;
  modules: string[];
  active: boolean;
}

/**
 * Get authentication headers
 */
function getAuthHeaders() {
  const token = getClientToken();
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

/**
 * Get all active subscription plans (available for clients to view)
 * GET /api/admin/plans/
 * Note: This endpoint should be accessible to authenticated clients
 */
export async function getAllPlans(): Promise<SubscriptionPlan[]> {
  const response = await fetch(`${API_BASE_URL}/api/admin/plans/`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch plans");
  }

  const allPlans = await response.json();
  
  // Filter to only show active plans to clients
  return allPlans.filter((plan: SubscriptionPlan) => plan.active);
}

/**
 * Get a specific plan by ID
 * GET /api/admin/plans/<id>/
 */
export async function getPlanById(id: number): Promise<SubscriptionPlan> {
  const response = await fetch(`${API_BASE_URL}/api/admin/plans/${id}/`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch plan");
  }

  return response.json();
}

