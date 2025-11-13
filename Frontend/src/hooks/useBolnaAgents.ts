import { useState, useEffect, useCallback } from "react";
import { getBolnaAgents, getBolnaDashboardStats, type BolnaAgent, type DashboardStats } from "@/lib/bolnaApi";

/**
 * Hook to fetch and manage Bolna agents data from API
 */
export function useBolnaAgents() {
  const [agents, setAgents] = useState<BolnaAgent[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const [agentsData, statsData] = await Promise.all([
        getBolnaAgents(),
        getBolnaDashboardStats(),
      ]);
      setAgents(agentsData.agents || []);
      setStats(statsData);
    } catch (err: any) {
      console.error("Error fetching Bolna data:", err);
      setError(err.message || "Failed to fetch Bolna data");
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

