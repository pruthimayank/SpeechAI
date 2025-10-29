import { useState, useEffect } from "react";
import { getSessionInfo, type SessionInfo } from "@/lib/clientAuth";

export interface SessionStatus {
  sessionInfo: SessionInfo | null;
  loading: boolean;
  isExpired: boolean;
  isExpiringSoon: boolean;
  timeUntilExpiry: string;
  requestsCount: number;
  refresh: () => Promise<void>;
}

/**
 * Custom hook for session management and monitoring
 */
export function useSession(autoRefresh = false) {
  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeUntilExpiry, setTimeUntilExpiry] = useState<string>("");

  const fetchSession = async () => {
    try {
      const info = await getSessionInfo();
      setSessionInfo(info);
      return info;
    } catch (error) {
      console.error("Failed to fetch session:", error);
      setSessionInfo(null);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSession();
  }, []);

  // Calculate time until expiry
  useEffect(() => {
    if (!sessionInfo?.expires_at) return;

    const updateTimeUntilExpiry = () => {
      const expiresAt = new Date(sessionInfo.expires_at);
      const now = new Date();
      const diff = expiresAt.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeUntilExpiry("Expired");
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (hours > 0) {
        setTimeUntilExpiry(`${hours}h ${minutes}m ${seconds}s`);
      } else if (minutes > 0) {
        setTimeUntilExpiry(`${minutes}m ${seconds}s`);
      } else {
        setTimeUntilExpiry(`${seconds}s`);
      }
    };

    updateTimeUntilExpiry();
    const interval = setInterval(updateTimeUntilExpiry, 1000);

    return () => clearInterval(interval);
  }, [sessionInfo?.expires_at]);

  // Auto-refresh session info if enabled
  useEffect(() => {
    if (!autoRefresh || !sessionInfo) return;

    const interval = setInterval(() => {
      fetchSession();
    }, 60000); // Refresh every minute

    return () => clearInterval(interval);
  }, [autoRefresh, sessionInfo]);

  const isExpired = sessionInfo ? !sessionInfo.is_valid : false;
  const isExpiringSoon = (() => {
    if (!sessionInfo?.expires_at || isExpired) return false;
    const expiresAt = new Date(sessionInfo.expires_at);
    const now = new Date();
    const diff = expiresAt.getTime() - now.getTime();
    return diff > 0 && diff < 30 * 60 * 1000; // Less than 30 minutes
  })();

  return {
    sessionInfo,
    loading,
    isExpired,
    isExpiringSoon,
    timeUntilExpiry,
    requestsCount: sessionInfo?.requests_count || 0,
    refresh: fetchSession,
  };
}

