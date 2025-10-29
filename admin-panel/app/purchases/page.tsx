"use client";

import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, CheckCircle, XCircle, Filter } from "lucide-react";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { Toast, useToast } from "@/components/ui/toast";
import { getAdminToken } from "@/lib/adminAuth";
import api from "@/lib/api";

const API_BASE_URL = api.baseURL;

interface Purchase {
  id: number;
  client_id: number;
  client_name: string;
  client_email: string;
  plan: string;
  plan_id: number;
  plan_price: string;
  status: "pending" | "approved" | "declined";
  billing_name: string;
  billing_email: string;
  billing_address: string;
  billing_city: string;
  billing_state: string;
  billing_zip: string;
  billing_country: string;
  payment_method: string;
  payment_reference: string;
  additional_notes: string;
  submitted_at: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  admin_notes: string | null;
}

export default function PurchasesPage() {
  const { admin, loading: authLoading } = useAdminAuth(true);
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();
  
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showDeclineDialog, setShowDeclineDialog] = useState(false);
  const [adminNotes, setAdminNotes] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!authLoading && admin) {
      fetchPurchases();
    }
  }, [authLoading, admin, statusFilter]);

  const getAuthHeaders = () => {
    const token = getAdminToken();
    if (!token) {
      throw new Error("No admin token found. Please log in again.");
    }
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  async function fetchPurchases() {
    try {
      setLoading(true);
      let url = `${API_BASE_URL}/api/admin/purchases/`;
      if (statusFilter !== "all") {
        url += `?status=${statusFilter}`;
      }
      
      const headers = getAuthHeaders();
      const response = await fetch(url, {
        method: "GET",
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Failed to fetch purchases" }));
        throw new Error(errorData.error || `HTTP ${response.status}: Failed to fetch purchases`);
      }

      const data = await response.json();
      setPurchases(data.purchases || []);
    } catch (err: any) {
      console.error("Error fetching purchases:", err);
      displayToast(err.message || "Failed to fetch purchases");
    } finally {
      setLoading(false);
    }
  }

  const handleApprove = async () => {
    if (!selectedPurchase) return;
    
    try {
      setProcessing(true);
      const headers = getAuthHeaders();
      const response = await fetch(
        `${API_BASE_URL}/api/admin/purchases/${selectedPurchase.id}/approve/`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            admin_notes: adminNotes || "",
          }),
        }
      );

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: `HTTP ${response.status}: Failed to approve purchase` }));
        throw new Error(error.error || "Failed to approve purchase");
      }

      displayToast("Purchase approved successfully!");
      setShowApproveDialog(false);
      setAdminNotes("");
      setSelectedPurchase(null);
      fetchPurchases();
    } catch (err: any) {
      displayToast(err.message || "Failed to approve purchase");
    } finally {
      setProcessing(false);
    }
  };

  const handleDecline = async () => {
    if (!selectedPurchase || !adminNotes.trim()) {
      displayToast("Admin notes are required when declining a purchase");
      return;
    }

    try {
      setProcessing(true);
      const headers = getAuthHeaders();
      const response = await fetch(
        `${API_BASE_URL}/api/admin/purchases/${selectedPurchase.id}/decline/`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            admin_notes: adminNotes,
          }),
        }
      );

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: `HTTP ${response.status}: Failed to decline purchase` }));
        throw new Error(error.error || "Failed to decline purchase");
      }

      displayToast("Purchase declined");
      setShowDeclineDialog(false);
      setAdminNotes("");
      setSelectedPurchase(null);
      fetchPurchases();
    } catch (err: any) {
      displayToast(err.message || "Failed to decline purchase");
    } finally {
      setProcessing(false);
    }
  };

  const openApproveDialog = (purchase: Purchase) => {
    setSelectedPurchase(purchase);
    setAdminNotes("");
    setShowApproveDialog(true);
  };

  const openDeclineDialog = (purchase: Purchase) => {
    setSelectedPurchase(purchase);
    setAdminNotes("");
    setShowDeclineDialog(true);
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const pendingPurchases = purchases.filter((p) => p.status === "pending");

  return (
    <AdminLayout admin={admin}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Purchase Management</h1>
          <p className="text-muted-foreground mt-1">
            Review and approve or decline subscription purchase requests
          </p>
        </div>

        {/* Filter */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Filter className="h-5 w-5 text-muted-foreground" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary rounded-md px-3 py-2 bg-background text-foreground text-sm"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="declined">Declined</option>
              </select>
              {pendingPurchases.length > 0 && (
                <Badge variant="destructive">{pendingPurchases.length} Pending</Badge>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Purchases List */}
        {purchases.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground">No purchases found</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {purchases.map((purchase) => (
              <Card key={purchase.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{purchase.client_name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{purchase.client_email}</p>
                    </div>
                    <Badge
                      variant={
                        purchase.status === "approved"
                          ? "default"
                          : purchase.status === "declined"
                          ? "destructive"
                          : "secondary"
                      }
                    >
                      {purchase.status.charAt(0).toUpperCase() + purchase.status.slice(1)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <Label className="text-muted-foreground">Plan</Label>
                      <p className="font-semibold">
                        {purchase.plan} - ${purchase.plan_price}/month
                      </p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Submitted</Label>
                      <p>{new Date(purchase.submitted_at).toLocaleString()}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Payment Method</Label>
                      <p>{purchase.payment_method}</p>
                    </div>
                    {purchase.payment_reference && (
                      <div>
                        <Label className="text-muted-foreground">Payment Reference</Label>
                        <p className="font-mono text-sm">{purchase.payment_reference}</p>
                      </div>
                    )}
                  </div>

                  <div className="border-t pt-4 mb-4">
                    <Label className="text-muted-foreground mb-2 block">Billing Address</Label>
                    <p className="text-sm">
                      {purchase.billing_name}
                      <br />
                      {purchase.billing_address}
                      <br />
                      {purchase.billing_city}, {purchase.billing_state} {purchase.billing_zip}
                      <br />
                      {purchase.billing_country}
                      <br />
                      <span className="text-muted-foreground">Email: {purchase.billing_email}</span>
                    </p>
                  </div>

                  {purchase.additional_notes && (
                    <div className="border-t pt-4 mb-4">
                      <Label className="text-muted-foreground mb-2 block">Additional Notes</Label>
                      <p className="text-sm">{purchase.additional_notes}</p>
                    </div>
                  )}

                  {purchase.admin_notes && (
                    <div className="border-t pt-4 mb-4">
                      <Label className="text-muted-foreground mb-2 block">Admin Notes</Label>
                      <p className="text-sm">{purchase.admin_notes}</p>
                    </div>
                  )}

                  {purchase.status === "pending" && (
                    <div className="flex gap-2 pt-4 border-t">
                      <Button
                        onClick={() => openApproveDialog(purchase)}
                        className="flex-1"
                        size="sm"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Approve
                      </Button>
                      <Button
                        onClick={() => openDeclineDialog(purchase)}
                        variant="destructive"
                        className="flex-1"
                        size="sm"
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Decline
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Approve Dialog */}
        <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Approve Purchase Request</DialogTitle>
              <DialogDescription>
                Approve this purchase request? The client will be switched to the {selectedPurchase?.plan} plan.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="approve-notes">Admin Notes (Optional)</Label>
                <Textarea
                  id="approve-notes"
                  value={adminNotes}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setAdminNotes(e.target.value)}
                  placeholder="Optional notes about this approval"
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowApproveDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleApprove} disabled={processing}>
                {processing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Processing...
                  </>
                ) : (
                  "Approve"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Decline Dialog */}
        <Dialog open={showDeclineDialog} onOpenChange={setShowDeclineDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Decline Purchase Request</DialogTitle>
              <DialogDescription>
                Decline this purchase request? Please provide a reason why it was declined.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="decline-notes">Admin Notes *</Label>
                <Textarea
                  id="decline-notes"
                  value={adminNotes}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setAdminNotes(e.target.value)}
                  placeholder="Required: Explain why this purchase was declined"
                  rows={4}
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDeclineDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleDecline} variant="destructive" disabled={processing || !adminNotes.trim()}>
                {processing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Processing...
                  </>
                ) : (
                  "Decline"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <Toast message={toastMessage} show={showToast} onClose={hideToast} />
    </AdminLayout>
  );
}

