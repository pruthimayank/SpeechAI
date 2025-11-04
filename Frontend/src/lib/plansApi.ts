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

/**
 * Purchase or switch to a subscription plan (with billing details for paid plans)
 * POST /api/client/purchase-plan/
 */
export async function purchasePlan(
  planId: number,
  billingDetails?: {
    billing_name: string;
    billing_email: string;
    billing_address: string;
    billing_city: string;
    billing_state: string;
    billing_zip: string;
    billing_country: string;
    payment_method: string;
    payment_reference?: string;
    additional_notes?: string;
  }
): Promise<any> {
  const body: any = { plan_id: planId };
  if (billingDetails) {
    Object.assign(body, billingDetails);
  }
  
  const response = await fetch(`${API_BASE_URL}/api/client/purchase-plan/`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to purchase plan");
  }

  return response.json();
}

/**
 * Get client's purchase requests
 * GET /api/client/purchase-requests/
 */
export async function getPurchaseRequests(): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/api/client/purchase-requests/`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch purchase requests");
  }

  return response.json();
}

/**
 * Renew subscription - redirects to purchase plan with current plan
 * This is handled by calling purchasePlan with the current plan ID
 */
export async function renewSubscription(planId: number, billingDetails?: {
  billing_name: string;
  billing_email: string;
  billing_address: string;
  billing_city: string;
  billing_state: string;
  billing_zip: string;
  billing_country: string;
  payment_method: string;
  payment_reference?: string;
  additional_notes?: string;
}): Promise<any> {
  // Renewal is treated as purchasing the same plan again
  return purchasePlan(planId, billingDetails);
}

/**
 * Cancel subscription and switch to Free plan
 * POST /api/client/cancel-subscription/
 */
export async function cancelSubscription(): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/api/client/cancel-subscription/`, {
    method: "POST",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to cancel subscription");
  }

  return response.json();
}

/**
 * Get subscription history
 * GET /api/client/subscription-history/
 */
export async function getSubscriptionHistory(): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/api/client/subscription-history/`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch subscription history");
  }

  return response.json();
}

/**
 * Get current usage stats
 * GET /api/client/get-usage/
 */
export async function getUsage(): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/api/client/get-usage/`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch usage");
  }

  return response.json();
}

