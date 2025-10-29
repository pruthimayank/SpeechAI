"use client";

import { useState, useEffect, useRef } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { useClientAuth } from "@/hooks/useClientAuth";
import { getPurchaseRequests } from "@/lib/plansApi";
import { Toast, useToast } from "@/components/ui/toast";

export default function PurchaseRequestsPage() {
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();
  const [purchaseRequests, setPurchaseRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const fetchedRef = useRef<string | null>(null);

  useEffect(() => {
    async function fetchRequests() {
      if (authLoading || !authUser || !authUser.email) return;
      // Prevent fetching multiple times for the same user
      if (fetchedRef.current === authUser.email) return;
      
      try {
        setLoading(true);
        fetchedRef.current = authUser.email;
        const response = await getPurchaseRequests();
        setPurchaseRequests(response.purchases || []);
      } catch (err: any) {
        displayToast(err.message || "Failed to fetch purchase requests");
        fetchedRef.current = null; // Reset on error to allow retry
      } finally {
        setLoading(false);
      }
    }

    fetchRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, authUser?.email]); // Removed displayToast from dependencies

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading purchase requests...</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout user={authUser}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Purchase Requests</h1>
          <p className="text-muted-foreground mt-1">
            View the status of your subscription purchase requests
          </p>
        </div>

        {purchaseRequests.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground">No purchase requests found</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {purchaseRequests.map((request: any) => (
              <Card key={request.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{request.plan}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        Submitted: {new Date(request.submitted_at).toLocaleString()}
                      </p>
                    </div>
                    <Badge 
                      variant={
                        request.status === 'approved' ? 'default' :
                        request.status === 'declined' ? 'destructive' : 'secondary'
                      }
                    >
                      {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {request.reviewed_at && (
                    <p className="text-sm text-muted-foreground mb-2">
                      Reviewed: {new Date(request.reviewed_at).toLocaleString()}
                    </p>
                  )}
                  {request.admin_notes && (
                    <div className="mt-2 p-3 bg-muted rounded-lg">
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Admin Notes:</p>
                      <p className="text-sm">{request.admin_notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
      <Toast message={toastMessage} show={showToast} onClose={hideToast} />
    </DashboardLayout>
  );
}

