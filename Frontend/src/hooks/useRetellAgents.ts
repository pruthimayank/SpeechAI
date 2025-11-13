import { useState, useEffect, useCallback } from "react";
import { getRetellAgents, getRetellDashboardStats, type RetellAgent, type DashboardStats } from "@/lib/retellApi";

/**
 * Hook to fetch and manage Retell agents data from API
 */
export function useRetellAgents() {
  const [agents, setAgents] = useState<RetellAgent[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(false); // Set to false - no auto-fetch
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      // TODO: API calls disabled - waiting for backend implementation
      // const [agentsData, statsData] = await Promise.all([
      //   getRetellAgents(),
      //   getRetellDashboardStats(),
      // ]);
      // setAgents(agentsData.agents || []);
      // setStats(statsData);
      
      // Simulate loading delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Set empty data
      setAgents([]);
      setStats(null);
    } catch (err: any) {
      console.error("Error fetching Retell data:", err);
      setError(err.message || "Failed to fetch Retell data");
      setAgents([]);
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // TODO: Uncomment when backend is ready
  // useEffect(() => {
  //   fetchData();
  // }, [fetchData]);

  return {
    agents,
    stats,
    loading,
    error,
    refresh: fetchData,
  };
}
