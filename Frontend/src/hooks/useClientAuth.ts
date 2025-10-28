import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getClientToken, getClientUser, verifyClientToken, clearClientSession } from "@/lib/clientAuth";

/**
 * Custom hook for client authentication
 * Verifies token with backend and manages authentication state
 * 
 * @param requireAuth - If true, redirects to login if not authenticated
 * @returns { user, loading, authenticated }
 */
export function useClientAuth(requireAuth = true) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const token = getClientToken();
      const userData = getClientUser();

      if (!token || !userData) {
        setLoading(false);
        setAuthenticated(false);
        if (requireAuth) {
          router.push("/login");
        }
        return;
      }

      try {
        // Verify token with backend
        const result = await verifyClientToken(token);
        
        if (result.valid && result.client) {
          setUser({
            name: result.client.name,
            username: result.client.username,
            email: result.client.email,
            plan: result.client.subscription_plan?.name || "Free",
            subscription_plan: result.client.subscription_plan, // Include full plan object
            api_key: result.client.api_key,
          });
          setAuthenticated(true);
        } else {
          // Token is invalid, clear session
          clearClientSession();
          setAuthenticated(false);
          if (requireAuth) {
            router.push("/login");
          }
        }
      } catch (error) {
        console.error("Auth verification failed:", error);
        clearClientSession();
        setAuthenticated(false);
        if (requireAuth) {
          router.push("/login");
        }
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [requireAuth, router]);

  return { user, loading, authenticated };
}

