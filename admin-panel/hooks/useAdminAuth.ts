import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getAdminToken, getAdminUser, verifyAdminToken, clearAdminSession } from "@/lib/adminAuth";

export function useAdminAuth(requireAuth = true) {
  const [admin, setAdmin] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const token = getAdminToken();
      const user = getAdminUser();

      if (!token || !user) {
        setLoading(false);
        setAuthenticated(false);
        if (requireAuth) {
          router.push("/login");
        }
        return;
      }

      try {
        // Verify token with backend
        const result = await verifyAdminToken(token);
        
        if (result.valid && result.admin) {
          setAdmin({
            name: result.admin.username,
            email: result.admin.email,
          });
          setAuthenticated(true);
        } else {
          // Token is invalid, clear session
          clearAdminSession();
          setAuthenticated(false);
          if (requireAuth) {
            router.push("/login");
          }
        }
      } catch (error) {
        console.error("Auth verification failed:", error);
        clearAdminSession();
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

  return { admin, loading, authenticated };
}

