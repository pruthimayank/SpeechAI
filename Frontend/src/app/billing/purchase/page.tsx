"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, ArrowLeft } from "lucide-react";
import { useClientAuth } from "@/hooks/useClientAuth";
import { getAllPlans, purchasePlan, type SubscriptionPlan } from "@/lib/plansApi";
import { Toast, useToast } from "@/components/ui/toast";

export default function PurchasePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const planId = searchParams.get("planId");
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();
  
  const [plan, setPlan] = useState<SubscriptionPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const fetchedPlanIdRef = useRef<string | null>(null);
  const [formData, setFormData] = useState({
    billing_name: "",
    billing_email: "",
    billing_address: "",
    billing_city: "",
    billing_state: "",
    billing_zip: "",
    billing_country: "",
    payment_method: "",
    payment_reference: "",
    additional_notes: "",
  });

  // Reset plan when planId changes
  useEffect(() => {
    if (fetchedPlanIdRef.current !== planId && planId) {
      setPlan(null);
      fetchedPlanIdRef.current = null;
    }
  }, [planId]);

  useEffect(() => {
    async function fetchPlan() {
      if (authLoading || !authUser || !planId) return;
      // Prevent fetching if we've already fetched for this planId
      if (fetchedPlanIdRef.current === planId) return;
      
      try {
        setLoading(true);
        fetchedPlanIdRef.current = planId;
        const plans = await getAllPlans();
        const selectedPlan = plans.find((p: SubscriptionPlan) => p.id === parseInt(planId));
        if (selectedPlan) {
          setPlan(selectedPlan);
          // Pre-fill billing email with client email
          setFormData(prev => ({ ...prev, billing_email: authUser.email || "" }));
        } else {
          displayToast("Plan not found");
          router.push("/billing");
        }
      } catch (err: any) {
        displayToast(err.message || "Failed to fetch plan");
        router.push("/billing");
      } finally {
        setLoading(false);
      }
    }

    fetchPlan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, authUser?.email, planId]); // Use stable identifier and remove router/displayToast

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!plan || !planId) return;
    
    // Validate required fields
    const required = [
      'billing_name', 'billing_email', 'billing_address',
      'billing_city', 'billing_state', 'billing_zip',
      'billing_country', 'payment_method'
    ];
    
    const missing = required.filter(field => !formData[field as keyof typeof formData]);
    if (missing.length > 0) {
      displayToast(`Please fill in all required fields: ${missing.map(f => f.replace('_', ' ')).join(', ')}`);
      return;
    }

    try {
      setSubmitting(true);
      const result = await purchasePlan(parseInt(planId), formData);
      
      if (result.status === "pending") {
        displayToast("Purchase request submitted! Waiting for admin approval.");
        setTimeout(() => router.push("/billing"), 2000);
      } else {
        displayToast(result.message || "Plan purchased successfully!");
        setTimeout(() => router.push("/billing"), 1500);
      }
    } catch (err: any) {
      displayToast(err.message || "Failed to submit purchase request");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!plan) {
    return null;
  }

  return (
    <DashboardLayout user={authUser}>
      <div className="max-w-3xl mx-auto space-y-6">
        <Button variant="ghost" onClick={() => router.push("/billing")} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Billing
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>Purchase {plan.name} Plan</CardTitle>
            <CardDescription>
              Please provide your billing details to complete the purchase request
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Plan Summary */}
              <div className="bg-muted p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold">{plan.name} Plan</p>
                    <p className="text-sm text-muted-foreground">Monthly subscription</p>
                  </div>
                  <p className="text-2xl font-bold">${plan.price}/month</p>
                </div>
              </div>

              {/* Billing Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Billing Information</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="billing_name">Full Name *</Label>
                    <Input
                      id="billing_name"
                      value={formData.billing_name}
                      onChange={(e) => setFormData({ ...formData, billing_name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="billing_email">Email *</Label>
                    <Input
                      id="billing_email"
                      type="email"
                      value={formData.billing_email}
                      onChange={(e) => setFormData({ ...formData, billing_email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="billing_address">Address *</Label>
                  <Input
                    id="billing_address"
                    value={formData.billing_address}
                    onChange={(e) => setFormData({ ...formData, billing_address: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="billing_city">City *</Label>
                    <Input
                      id="billing_city"
                      value={formData.billing_city}
                      onChange={(e) => setFormData({ ...formData, billing_city: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="billing_state">State *</Label>
                    <Input
                      id="billing_state"
                      value={formData.billing_state}
                      onChange={(e) => setFormData({ ...formData, billing_state: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="billing_zip">ZIP Code *</Label>
                    <Input
                      id="billing_zip"
                      value={formData.billing_zip}
                      onChange={(e) => setFormData({ ...formData, billing_zip: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="billing_country">Country *</Label>
                  <Input
                    id="billing_country"
                    value={formData.billing_country}
                    onChange={(e) => setFormData({ ...formData, billing_country: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Payment Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Payment Information</h3>
                
                <div>
                  <Label htmlFor="payment_method">Payment Method *</Label>
                  <Select
                    value={formData.payment_method}
                    onValueChange={(value) => setFormData({ ...formData, payment_method: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                      <SelectItem value="Credit Card">Credit Card</SelectItem>
                      <SelectItem value="Debit Card">Debit Card</SelectItem>
                      <SelectItem value="PayPal">PayPal</SelectItem>
                      <SelectItem value="Stripe">Stripe</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="payment_reference">Payment Reference (Transaction ID, etc.)</Label>
                  <Input
                    id="payment_reference"
                    value={formData.payment_reference}
                    onChange={(e) => setFormData({ ...formData, payment_reference: e.target.value })}
                    placeholder="Optional: Enter transaction ID or reference number"
                  />
                </div>

                <div>
                  <Label htmlFor="additional_notes">Additional Notes</Label>
                  <Textarea
                    id="additional_notes"
                    value={formData.additional_notes}
                    onChange={(e) => setFormData({ ...formData, additional_notes: e.target.value })}
                    placeholder="Optional: Any additional information about your payment"
                    rows={3}
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <Button type="button" variant="outline" onClick={() => router.push("/billing")} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting} className="flex-1">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Purchase Request"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
      <Toast message={toastMessage} show={showToast} onClose={hideToast} />
    </DashboardLayout>
  );
}

