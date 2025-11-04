import { useState, useEffect, useCallback } from "react";
import { getRetellAgents, getRetellDashboardStats, type RetellAgent, type DashboardStats } from "@/lib/retellApi";

// Dummy data for testing (will be replaced by actual API calls)
const DUMMY_AGENTS: RetellAgent[] = [
  {
    id: "1",
    retell_agent_id: "agent_123abc456def",
    name: "Customer Support Bot",
    type: "customer-service",
    phone_number: "+1 (555) 123-4567",
    status: "active",
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    stats: {
      total_calls: 1247,
      calls_today: 23,
      calls_this_week: 156,
      calls_this_month: 487,
      avg_duration: 245,
      total_duration: 305915,
      total_cost: 156.78,
      success_rate: 92.5,
    },
    agent_config: {
      agent_id: "agent_123abc456def",
      agent_name: "Customer Support Bot",
      voice_id: "voice_001",
      language: "en-US",
      responsiveness: 0.8,
      interruption_sensitivity: 0.5,
      enable_backchannel: true,
      backchannel_frequency: 0.7,
      backchannel_words: ["mm-hmm", "I see", "okay", "understood"],
      end_call_after_silence_ms: 30000,
      max_call_duration_ms: 600000,
      ambient_sound: "office",
      boosted_keywords: ["support", "help", "issue", "problem"],
      enable_transcription_formatting: true,
    },
    llm_config: {
      llm_id: "llm_001",
      llm_type: "general",
      model: "gpt-4",
      temperature: 0.7,
      max_tokens: 500,
      general_prompt: "You are a friendly and helpful customer support representative. Always be professional, empathetic, and solution-oriented.",
      begin_message: "Hello! Thank you for calling. How can I help you today?",
    },
    voice_config: {
      voice_id: "voice_001",
      voice_name: "Professional Female",
      voice_type: "neural",
      provider: "elevenlabs",
      language: "en-US",
      gender: "female",
      accent: "american",
      age: "young-adult",
      speed: 1.0,
    },
    knowledge_base: {
      knowledge_base_id: "kb_001",
      knowledge_base_name: "Customer Support KB",
      created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      texts: [
        {
          id: "txt_001",
          title: "Return Policy",
          text: "Our return policy allows returns within 30 days of purchase...",
          created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: "txt_002",
          title: "Shipping Information",
          text: "We offer free shipping on orders over $50...",
          created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ],
      urls: [
        {
          id: "url_001",
          url: "https://help.example.com/faq",
          title: "FAQ Page",
          created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ],
      total_items: 3,
    },
    metadata: {
      language: "en-US",
      voice: "professional-female",
      business_hours: "9AM-5PM EST",
    },
  },
  {
    id: "2",
    retell_agent_id: "agent_789ghi012jkl",
    name: "Sales Qualifier",
    type: "lead-qualifier",
    phone_number: "+1 (555) 987-6543",
    status: "active",
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    stats: {
      total_calls: 543,
      calls_today: 12,
      calls_this_week: 89,
      calls_this_month: 234,
      avg_duration: 180,
      total_duration: 97740,
      total_cost: 67.45,
      success_rate: 88.3,
    },
    metadata: {
      language: "en-US",
      voice: "professional-male",
      qualification_criteria: ["budget", "timeline", "authority"],
    },
  },
  {
    id: "3",
    retell_agent_id: "agent_345mno678pqr",
    name: "Appointment Scheduler",
    type: "appointment-setter",
    phone_number: "+1 (555) 456-7890",
    status: "active",
    created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    stats: {
      total_calls: 2103,
      calls_today: 34,
      calls_this_week: 201,
      calls_this_month: 678,
      avg_duration: 210,
      total_duration: 441630,
      total_cost: 234.56,
      success_rate: 94.7,
    },
    metadata: {
      language: "en-US",
      voice: "friendly-female",
      calendar_integration: "google-calendar",
    },
  },
  {
    id: "4",
    retell_agent_id: "agent_901stu234vwx",
    name: "Reception Assistant",
    type: "receptionist",
    phone_number: "+1 (555) 321-0987",
    status: "inactive",
    created_at: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    stats: {
      total_calls: 890,
      calls_today: 0,
      calls_this_week: 0,
      calls_this_month: 0,
      avg_duration: 150,
      total_duration: 133500,
      total_cost: 89.23,
      success_rate: 91.2,
    },
    metadata: {
      language: "en-US",
      voice: "professional-female",
      departments: ["sales", "support", "billing"],
    },
  },
];

const DUMMY_STATS: DashboardStats = {
  total_agents: 4,
  active_agents: 3,
  calls_today: 69,
  calls_this_week: 446,
  calls_this_month: 1399,
  total_calls: 4783,
  avg_duration: 196.25,
  total_cost_today: 34.56,
  total_cost_this_month: 548.02,
  success_rate: 91.675,
};

/**
 * Hook to fetch and manage Retell agents data
 * Currently using dummy data - will fetch from backend in production
 */
export function useRetellAgents() {
  const [agents, setAgents] = useState<RetellAgent[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      // TODO: Replace with actual API calls when backend is ready
      // const [agentsData, statsData] = await Promise.all([
      //   getRetellAgents(),
      //   getRetellDashboardStats(),
      // ]);
      // setAgents(agentsData.agents);
      // setStats(statsData);

      // Using dummy data for now
      await new Promise(resolve => setTimeout(resolve, 800)); // Simulate API delay
      setAgents(DUMMY_AGENTS);
      setStats(DUMMY_STATS);
    } catch (err: any) {
      console.error("Error fetching Retell data:", err);
      setError(err.message || "Failed to fetch Retell data");
      setAgents([]);
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    agents,
    stats,
    loading,
    error,
    refresh: fetchData,
  };
}
