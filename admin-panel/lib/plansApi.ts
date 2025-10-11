// Plans API Service
import api from "./api";
import { getAdminToken } from "./adminAuth";

const API_BASE_URL = api.baseURL;

export interface SubscriptionPlan {
  id: number;
  name: string;
  price: number;
  limits: Record<string, any>;
  modules: string[];
  active: boolean;
}

export interface CreatePlanRequest {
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
  const token = getAdminToken();
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

/**
 * Get all subscription plans
 * GET /api/admin/plans/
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

  return response.json();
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

/**
 * Create a new subscription plan
 * POST /api/admin/plans/
 */
export async function createPlan(
  data: CreatePlanRequest
): Promise<SubscriptionPlan> {
  const response = await fetch(`${API_BASE_URL}/api/admin/plans/`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create plan");
  }

  return response.json();
}

/**
 * Update an existing plan
 * PUT /api/admin/plans/<id>/
 */
export async function updatePlan(
  id: number,
  data: Partial<CreatePlanRequest>
): Promise<SubscriptionPlan> {
  const response = await fetch(`${API_BASE_URL}/api/admin/plans/${id}/`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to update plan");
  }

  return response.json();
}

/**
 * Delete a plan
 * DELETE /api/admin/plans/<id>/
 */
export async function deletePlan(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/admin/plans/${id}/`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    // Only try to parse JSON if there's content
    const errorText = await response.text();
    let errorMessage = "Failed to delete plan";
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

