/**
 * Bolna.ai API Client
 * Handles all API calls to SpeechAI backend for Bolna agent management
 * 
 * Backend will proxy requests to Bolna API (https://api.bolna.ai)
 * Authentication: Uses SpeechAI user token, backend handles Bolna API key
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

function getAuthHeaders() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Token ${token}`,
  };
}

// ==================== TYPE DEFINITIONS ====================

export interface BolnaAgent {
  id: string;
  agent_name: string;
  agent_type: string;
  agent_status: 'seeding' | 'processed';
  created_at: string;
  updated_at: string;
  tasks: BolnaTask[];
  ingest_source_config?: BolnaIngestConfig;
  agent_prompts: {
    [key: string]: {
      system_prompt: string;
    };
  };
  
  // Custom fields for UI (calculated by backend)
  stats?: {
    total_executions: number;
    executions_today: number;
    avg_duration: number;
    success_rate: number;
  };
}

export interface BolnaTask {
  task_type: string;
  tools_config: {
    llm_agent?: BolnaLLMAgent;
    synthesizer?: BolnaSynthesizer;
    transcriber?: BolnaTranscriber;
    input?: BolnaInput;
    output?: BolnaOutput;
    api_tools?: any;
  };
  toolchain: {
    execution: string;
    pipelines: string[][];
  };
  task_config: BolnaTaskConfig;
}

export interface BolnaLLMAgent {
  agent_type: string;
  agent_flow_type: string;
  routes?: {
    embedding_model: string;
    routes: Array<{
      route_name: string;
      utterances: string[];
      response: string;
      score_threshold: number;
    }>;
  };
  llm_config: {
    agent_flow_type: string;
    provider: string;
    family: string;
    model: string;
    max_tokens: number;
    temperature: number;
    top_p: number;
    presence_penalty: number;
    frequency_penalty: number;
    base_url?: string;
    request_json?: boolean;
  };
}

export interface BolnaSynthesizer {
  provider: string;
  provider_config: {
    voice: string;
    engine?: string;
    sampling_rate: string;
    language: string;
  };
  stream: boolean;
  buffer_size: number;
  audio_format: string;
}

export interface BolnaTranscriber {
  provider: string;
  model: string;
  language: string;
  stream: boolean;
  sampling_rate: number;
  encoding: string;
  endpointing: number;
}

export interface BolnaInput {
  provider: string;
  format: string;
}

export interface BolnaOutput {
  provider: string;
  format: string;
}

export interface BolnaTaskConfig {
  hangup_after_silence: number;
  incremental_delay: number;
  number_of_words_for_interruption: number;
  hangup_after_LLMCall: boolean;
  call_cancellation_prompt?: string;
  backchanneling: boolean;
  backchanneling_message_gap: number;
  backchanneling_start_delay: number;
  ambient_noise: boolean;
  ambient_noise_track?: string;
  call_terminate: number;
  voicemail: boolean;
  inbound_limit: number;
  whitelist_phone_numbers: string[];
  disallow_unknown_numbers: boolean;
}

export interface BolnaIngestConfig {
  source_type: string;
  source_url?: string;
  source_auth_token?: string;
  source_name?: string;
}

export interface BolnaExecution {
  execution_id: string;
  agent_id: string;
  status: 'in_progress' | 'completed' | 'failed';
  created_at: string;
  updated_at: string;
  duration?: number;
  call_sid?: string;
  from_number?: string;
  to_number?: string;
  recording_url?: string;
  transcript?: string;
  metadata?: any;
}

export interface BolnaKnowledgeBase {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
  documents_count: number;
  status: 'processing' | 'ready' | 'failed';
  documents?: Array<{
    id: string;
    name: string;
    type: string;
    size: number;
    uploaded_at: string;
  }>;
}

export interface BolnaVoice {
  voice_id: string;
  voice_name: string;
  provider: string;
  language: string;
  gender?: string;
  accent?: string;
  sample_url?: string;
}

export interface BolnaUserInfo {
  user_id: string;
  email: string;
  name: string;
  plan: string;
  api_calls_remaining: number;
  created_at: string;
}

export interface DashboardStats {
  total_agents: number;
  active_agents: number;
  executions_today: number;
  executions_this_week: number;
  executions_this_month: number;
  total_executions: number;
  avg_duration: number;
  success_rate: number;
}

// ==================== API FUNCTIONS ====================

/**
 * Get all Bolna agents for the authenticated user
 */
export async function getBolnaAgents(): Promise<{ agents: BolnaAgent[] }> {
  const response = await fetch(`${API_BASE}/api/client/bolna-agents/`, {
    headers: getAuthHeaders(),
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch Bolna agents');
  }
  
  return response.json();
}

/**
 * Get dashboard statistics
 */
export async function getBolnaDashboardStats(): Promise<DashboardStats> {
  const response = await fetch(`${API_BASE}/api/client/bolna-agents/stats/`, {
    headers: getAuthHeaders(),
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch dashboard stats');
  }
  
  return response.json();
}

/**
 * Get single agent details
 */
export async function getBolnaAgent(agentId: string): Promise<BolnaAgent> {
  const response = await fetch(`${API_BASE}/api/client/bolna-agents/${agentId}/`, {
    headers: getAuthHeaders(),
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch agent details');
  }
  
  return response.json();
}

/**
 * Get all executions for a specific agent
 */
export async function getAgentExecutions(
  agentId: string,
  filters?: {
    limit?: number;
    offset?: number;
    status?: string;
  }
): Promise<{ executions: BolnaExecution[]; total: number }> {
  const params = new URLSearchParams();
  if (filters?.limit) params.append('limit', filters.limit.toString());
  if (filters?.offset) params.append('offset', filters.offset.toString());
  if (filters?.status) params.append('status', filters.status);
  
  const queryString = params.toString();
  const url = `${API_BASE}/api/client/bolna-agents/${agentId}/executions/${queryString ? `?${queryString}` : ''}`;
  
  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch agent executions');
  }
  
  return response.json();
}

/**
 * Get all executions across all user's agents
 */
export async function getAllBolnaExecutions(filters?: {
  limit?: number;
  offset?: number;
  agent_id?: string;
  status?: string;
}): Promise<{ executions: BolnaExecution[]; total: number }> {
  const params = new URLSearchParams();
  if (filters?.limit) params.append('limit', filters.limit.toString());
  if (filters?.offset) params.append('offset', filters.offset.toString());
  if (filters?.agent_id) params.append('agent_id', filters.agent_id);
  if (filters?.status) params.append('status', filters.status);
  
  const queryString = params.toString();
  const url = `${API_BASE}/api/client/bolna-executions/${queryString ? `?${queryString}` : ''}`;
  
  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch executions');
  }
  
  return response.json();
}

/**
 * Get single execution details
 */
export async function getExecutionDetails(executionId: string): Promise<BolnaExecution> {
  const response = await fetch(`${API_BASE}/api/client/bolna-executions/${executionId}/`, {
    headers: getAuthHeaders(),
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch execution details');
  }
  
  return response.json();
}

/**
 * Get knowledge base details
 */
export async function getBolnaKnowledgeBase(kbId: string): Promise<BolnaKnowledgeBase> {
  const response = await fetch(`${API_BASE}/api/client/bolna-knowledgebases/${kbId}/`, {
    headers: getAuthHeaders(),
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch knowledge base');
  }
  
  return response.json();
}

/**
 * Get all knowledge bases
 */
export async function getAllBolnaKnowledgeBases(): Promise<{ knowledgebases: BolnaKnowledgeBase[] }> {
  const response = await fetch(`${API_BASE}/api/client/bolna-knowledgebases/`, {
    headers: getAuthHeaders(),
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch knowledge bases');
  }
  
  return response.json();
}

/**
 * Get all available voices
 */
export async function getAllBolnaVoices(): Promise<{ voices: BolnaVoice[] }> {
  const response = await fetch(`${API_BASE}/api/client/bolna-voices/`, {
    headers: getAuthHeaders(),
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch voices');
  }
  
  return response.json();
}

/**
 * Get Bolna user info
 */
export async function getBolnaUserInfo(): Promise<BolnaUserInfo> {
  const response = await fetch(`${API_BASE}/api/client/bolna-user-info/`, {
    headers: getAuthHeaders(),
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch user info');
  }
  
  return response.json();
}

