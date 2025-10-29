"use client";

import { useState, useEffect, useRef } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { useClientAuth } from "@/hooks/useClientAuth";
import { getSubscriptionHistory } from "@/lib/plansApi";
import { Toast, useToast } from "@/components/ui/toast";

export default function SubscriptionHistoryPage() {
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();
  const [subscriptionHistory, setSubscriptionHistory] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const fetchedRef = useRef<string | null>(null);

  useEffect(() => {
    async function fetchHistory() {
      if (authLoading || !authUser || !authUser.email) return;
      // Prevent fetching multiple times for the same user
      if (fetchedRef.current === authUser.email) return;
      
      try {
        setLoading(true);
        fetchedRef.current = authUser.email;
        const history = await getSubscriptionHistory();
        setSubscriptionHistory(history);
      } catch (err: any) {
        displayToast(err.message || "Failed to fetch subscription history");
        fetchedRef.current = null; // Reset on error to allow retry
      } finally {
        setLoading(false);
      }
    }

    fetchHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, authUser?.email]); // Removed displayToast from dependencies

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading subscription history...</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout user={authUser}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Subscription History</h1>
          <p className="text-muted-foreground mt-1">
            View your subscription plan history and changes
          </p>
        </div>

        {/* Current Plan Info */}
        {subscriptionHistory && (
          <Card>
            <CardHeader>
              <CardTitle>Current Plan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">Plan:</span>
                  <span>{subscriptionHistory.current_plan || "No Plan"}</span>
                </div>
                {subscriptionHistory.expires_at && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">Expires:</span>
                    <span>{new Date(subscriptionHistory.expires_at).toLocaleString()}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* History List */}
        {subscriptionHistory && subscriptionHistory.history && subscriptionHistory.history.length > 0 ? (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Plan Changes</h2>
            {subscriptionHistory.history.map((item: any, idx: number) => (
              <Card key={idx}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{item.plan || "No Plan"}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {new Date(item.purchased_at).toLocaleString()}
                      </p>
                    </div>
                    <Badge variant={item.auto_switched ? "secondary" : "default"}>
                      {item.auto_switched ? "Auto-switched" : "Manual"}
                    </Badge>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground">No subscription history available</p>
            </CardContent>
          </Card>
        )}
      </div>
      <Toast message={toastMessage} show={showToast} onClose={hideToast} />
    </DashboardLayout>
  );
}

