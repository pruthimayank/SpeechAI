// Bolna Agent Assignment API
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Helper function to get auth headers
function getAuthHeaders() {
  const token = localStorage.getItem("adminToken");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

// Types
export interface BolnaAgent {
  id: string;
  agent_name: string;
  agent_type: string;
  agent_status: string;
}

export interface AgentAssignment {
  id: number;
  client_id: number;
  client_name: string;
  client_username: string;
  client_email: string;
  bolna_agent_id: string;
  agent_name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  notes?: string;
}

export interface CreateAssignmentRequest {
  client_id: number;
  bolna_agent_id: string;
  agent_name: string;
  is_active?: boolean;
  notes?: string;
}

export interface UpdateAssignmentRequest {
  agent_name?: string;
  is_active?: boolean;
  notes?: string;
}

// API Functions

/**
 * Get all agent assignments
 */
export async function getAllAssignments(): Promise<{ assignments: AgentAssignment[] }> {
  const response = await fetch(`${API_BASE_URL}/api/admin/bolna-assignments/`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch agent assignments");
  }

  return response.json();
}

/**
 * Get assignments for a specific client
 */
export async function getClientAssignments(
  clientId: number
): Promise<{ assignments: AgentAssignment[] }> {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/bolna-assignments/client/${clientId}/`,
    {
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch client assignments");
  }

  return response.json();
}

/**
 * Assign agent to client
 */
export async function assignAgentToClient(data: CreateAssignmentRequest): Promise<AgentAssignment> {
  const response = await fetch(`${API_BASE_URL}/api/admin/bolna-assignments/`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Failed to assign agent");
  }

  return result;
}

/**
 * Update agent assignment
 */
export async function updateAssignment(
  assignmentId: number,
  data: UpdateAssignmentRequest
): Promise<AgentAssignment> {
  const response = await fetch(`${API_BASE_URL}/api/admin/bolna-assignments/${assignmentId}/`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Failed to update assignment");
  }

  return result;
}

/**
 * Delete agent assignment
 */
export async function deleteAssignment(assignmentId: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/admin/bolna-assignments/${assignmentId}/`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const result = await response.json();
    throw new Error(result.error || "Failed to delete assignment");
  }
}

/**
 * Get all available Bolna agents
 */
export async function getAvailableBolnaAgents(): Promise<{ agents: BolnaAgent[] }> {
  const response = await fetch(`${API_BASE_URL}/api/admin/bolna-available-agents/`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch available agents");
  }

  return response.json();
}

