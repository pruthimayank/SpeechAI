/**
 * Retell API Client
 * 
 * This module handles all API calls to fetch Retell AI data.
 * The backend uses the client's Retell API key to fetch agents, calls, and analytics directly from Retell.
 * 
 * No "connect" flow - agents are automatically fetched from Retell API.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

function getAuthHeaders() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Token ${token}`,
  };
}

export interface RetellAgent {
  id: string;
  retell_agent_id: string;
  name: string;
  type: string;
  phone_number?: string;
  status: 'active' | 'inactive';
  created_at: string;
  stats: {
    total_calls: number;
    calls_today: number;
    calls_this_week: number;
    calls_this_month: number;
    avg_duration: number;
    total_duration: number;
    total_cost: number;
    success_rate: number;
  };
  metadata?: any;
  
  // Detailed configurations
  agent_config?: AgentConfiguration;
  llm_config?: LlmConfiguration;
  voice_config?: VoiceConfiguration;
  knowledge_base?: KnowledgeBaseConfiguration;
}

export interface AgentConfiguration {
  agent_id: string;
  agent_name: string;
  llm_websocket_url?: string;
  voice_id: string;
  language: string;
  responsiveness: number;
  interruption_sensitivity: number;
  enable_backchannel: boolean;
  backchannel_frequency: number;
  backchannel_words: string[];
  reminder_trigger_ms?: number;
  reminder_max_count?: number;
  ambient_sound?: string;
  ambient_sound_volume?: number;
  enable_transcription_formatting?: boolean;
  enable_voicemail_detection?: boolean;
  voicemail_message?: string;
  voicemail_detection_timeout_ms?: number;
  end_call_after_silence_ms?: number;
  max_call_duration_ms?: number;
  fallback_voice_ids?: string[];
  boosted_keywords?: string[];
  opt_out_sensitive_data_storage?: boolean;
  pronunciation_dictionary?: Record<string, string>;
  normalize_for_speech?: boolean;
  webhook_url?: string;
}

export interface LlmConfiguration {
  llm_id: string;
  llm_type: 'general' | 'custom';
  model: string;
  temperature?: number;
  max_tokens?: number;
  general_prompt?: string;
  general_tools?: any[];
  begin_message?: string;
  starting_state?: string;
  states?: any[];
  inbound_dynamic_variables_webhook_url?: string;
}

export interface VoiceConfiguration {
  voice_id: string;
  voice_name: string;
  voice_type: string;
  provider: string;
  language: string;
  gender?: string;
  accent?: string;
  age?: string;
  speed?: number;
  pitch?: number;
  sample_audio_url?: string;
}

export interface KnowledgeBaseConfiguration {
  knowledge_base_id: string;
  knowledge_base_name: string;
  created_at: string;
  texts?: Array<{
    id: string;
    title: string;
    text: string;
    created_at: string;
  }>;
  urls?: Array<{
    id: string;
    url: string;
    title?: string;
    created_at: string;
  }>;
  files?: Array<{
    id: string;
    file_name: string;
    file_url: string;
    file_type: string;
    created_at: string;
  }>;
  total_items: number;
}

export interface RetellCall {
  call_id: string;
  agent_id: string;
  agent_name: string;
  from_number?: string;
  to_number?: string;
  direction: 'inbound' | 'outbound';
  status: 'registered' | 'ongoing' | 'ended' | 'error';
  start_timestamp: string;
  end_timestamp?: string;
  duration_ms?: number;
  cost?: number;
  transcript?: string;
  recording_url?: string;
  metadata?: any;
}

export interface RetellAnalytics {
  period: string;
  total_calls: number;
  total_duration: number;
  total_cost: number;
  avg_duration: number;
  success_rate: number;
  calls_by_day: Array<{
    date: string;
    count: number;
    duration: number;
    cost: number;
  }>;
  calls_by_hour: Array<{
    hour: number;
    count: number;
  }>;
  top_phone_numbers: Array<{
    number: string;
    count: number;
  }>;
}

export interface DashboardStats {
  total_agents: number;
  active_agents: number;
  calls_today: number;
  calls_this_week: number;
  calls_this_month: number;
  total_calls: number;
  avg_duration: number;
  total_cost_today: number;
  total_cost_this_month: number;
  success_rate: number;
}

/**
 * Get all Retell agents for the authenticated client
 */
export async function getRetellAgents(): Promise<{ agents: RetellAgent[] }> {
  const response = await fetch(`${API_BASE}/api/client/retell-agents/`, {
    headers: getAuthHeaders(),
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch Retell agents');
  }
  
  return response.json();
}

/**
 * Get dashboard statistics
 */
export async function getRetellDashboardStats(): Promise<DashboardStats> {
  const response = await fetch(`${API_BASE}/api/client/retell-agents/stats/`, {
    headers: getAuthHeaders(),
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch dashboard stats');
  }
  
  return response.json();
}


/**
 * Get a single Retell agent by ID
 */
export async function getRetellAgent(agentId: string): Promise<RetellAgent> {
  const response = await fetch(`${API_BASE}/api/client/retell-agents/${agentId}/`, {
    headers: getAuthHeaders(),
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch agent details');
  }
  
  return response.json();
}


/**
 * Get call history for a specific agent
 */
export async function getAgentCalls(
  agentId: string,
  filters?: {
    limit?: number;
    offset?: number;
    start_date?: string;
    end_date?: string;
    direction?: 'inbound' | 'outbound';
    status?: string;
  }
): Promise<{ calls: RetellCall[]; total: number }> {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, value.toString());
      }
    });
  }
  
  const response = await fetch(
    `${API_BASE}/api/client/retell-agents/${agentId}/calls/?${params}`,
    { headers: getAuthHeaders() }
  );
  
  if (!response.ok) {
    throw new Error('Failed to fetch agent calls');
  }
  
  return response.json();
}

/**
 * Get all calls across all agents
 */
export async function getAllRetellCalls(filters?: {
  limit?: number;
  offset?: number;
  start_date?: string;
  end_date?: string;
  agent_id?: string;
  direction?: 'inbound' | 'outbound';
  status?: string;
}): Promise<{ calls: RetellCall[]; total: number }> {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, value.toString());
      }
    });
  }
  
  const response = await fetch(
    `${API_BASE}/api/client/retell-calls/?${params}`,
    { headers: getAuthHeaders() }
  );
  
  if (!response.ok) {
    throw new Error('Failed to fetch calls');
  }
  
  return response.json();
}

/**
 * Get analytics for a specific agent
 */
export async function getAgentAnalytics(
  agentId: string,
  period: '7d' | '30d' | '90d' = '30d'
): Promise<RetellAnalytics> {
  const response = await fetch(
    `${API_BASE}/api/client/retell-agents/${agentId}/analytics/?period=${period}`,
    { headers: getAuthHeaders() }
  );
  
  if (!response.ok) {
    throw new Error('Failed to fetch agent analytics');
  }
  
  return response.json();
}

/**
 * Get a single call details
 */
export async function getCallDetails(callId: string): Promise<RetellCall> {
  const response = await fetch(
    `${API_BASE}/api/client/retell-calls/${callId}/`,
    { headers: getAuthHeaders() }
  );
  
  if (!response.ok) {
    throw new Error('Failed to fetch call details');
  }
  
  return response.json();
}


