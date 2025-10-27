"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Download, CreditCard, Calendar, Loader2, AlertCircle } from "lucide-react";
import { useClientAuth } from "@/hooks/useClientAuth";
import { getAllPlans, type SubscriptionPlan } from "@/lib/plansApi";

export default function BillingPage() {
  // Authentication
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchPlans() {
      if (authLoading || !authUser) return;
      
      try {
        setLoading(true);
        const data = await getAllPlans();
        setPlans(data);
      } catch (err: any) {
        setError(err.message || "Failed to fetch plans");
        console.error("Error fetching plans:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchPlans();
  }, [authLoading, authUser]);

  // Helper function to get module features from modules array
  const getModuleFeatures = (modules: string[]) => {
    const moduleMap: Record<string, string> = {
      audio_to_audio: "Audio to Audio (Speech-to-Speech)",
      audio_to_text: "Audio to Text (Speech-to-Text)",
      text_to_audio: "Text to Audio (Text-to-Speech)",
      text_to_text: "Text to Text (LLM)",
    };
    return modules.map((m) => moduleMap[m] || m);
  };

  // Helper function to get limit features from limits object
  const capitalizeWords = (str: string) =>
    str
      .split(" ")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  
  const getLimitFeatures = (limits: Record<string, any>) => {
    return Object.entries(limits).flatMap(([module, moduleLimits]) => {
      const formattedModule = capitalizeWords(module.replace(/[_-]/g, " "));
      return [
        `${formattedModule}:`,
        ...Object.entries(moduleLimits).map(([key, value]) => {
          const formattedKey = capitalizeWords(key.replace(/[_-]/g, " "));
          return `${formattedKey}: ${value}`;
        })
      ];
    });
  };

  // Show loading state
  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading billing information...</p>
        </div>
      </div>
    );
  }

  // Get client's subscription plan from authUser
  const clientSubscription = authUser?.subscription_plan;

  return (
    <DashboardLayout user={authUser}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Billing & Subscription</h1>
          <p className="text-muted-foreground mt-1">
            Manage your subscription and billing information
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <Card className="border-red-500 bg-red-50 dark:bg-red-950">
            <CardContent className="pt-6 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <p className="text-red-600 dark:text-red-400">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Current Plan */}
        <Card>
          <CardHeader>
            <CardTitle>Current Plan</CardTitle>
          </CardHeader>
          <CardContent>
            {clientSubscription ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold">{clientSubscription.name}</p>
                    <p className="text-muted-foreground mt-1">
                      ${clientSubscription.price}/month
                    </p>
                  </div>
                  <Badge variant="default">Active</Badge>
                </div>
                
                {/* Plan Features */}
                <div className="pt-4 border-t">
                  <p className="text-sm font-semibold mb-4">Your Plan Includes:</p>
                  <div className="grid gap-2">
                    <p className="text-xs font-semibold text-muted-foreground">
                      MODULES
                    </p>
                    {getModuleFeatures(clientSubscription.modules || []).map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-primary" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                    <div className="mt-4">
                      <p className="text-xs font-semibold text-muted-foreground mb-2">
                        LIMITS
                      </p>

                      {getLimitFeatures(clientSubscription.limits || {}).map((limit, idx) => {
                        const isModuleHeader = limit.endsWith(":");

                        return (
                          <div
                            key={idx}
                            className={`flex items-start gap-2 ${isModuleHeader ? "mt-2 mb-1" : "mb-2"}`}
                          >
                            {/* Only show check icon for individual limits, not module headers */}
                            {!isModuleHeader && <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />}
                            <span className={`text-sm ${isModuleHeader ? "font-semibold" : "text-gray-400"}`}>
                              {limit}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-muted-foreground mb-4">You don't have an active subscription</p>
                <p className="text-sm text-muted-foreground">Choose a plan below to get started</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Available Plans */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">Available Plans</h2>
          {plans.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground">No plans available at the moment.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {plans.map((plan, index) => {
                const isCurrentPlan = clientSubscription?.id === plan.id;
                const moduleFeatures = getModuleFeatures(plan.modules || []);
                const limitFeatures = getLimitFeatures(plan.limits || {});
                
                return (
                  <Card
                    key={plan.id}
                    className={`relative ${
                      isCurrentPlan ? "border-primary shadow-lg" : ""
                    }`}
                  >
                    {isCurrentPlan && (
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                        <Badge className="px-3 py-1">Current Plan</Badge>
                      </div>
                    )}
                    <CardHeader>
                      <CardTitle>{plan.name}</CardTitle>
                      <div className="mt-4">
                        <span className="text-4xl font-bold">${plan.price}</span>
                        <span className="text-muted-foreground">/month</span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4 mb-6">
                        {/* Modules */}
                        {moduleFeatures.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold text-muted-foreground mb-2">
                              MODULES
                            </p>
                            <ul className="space-y-2">
                              {moduleFeatures.map((feature, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                                  <span className="text-sm">{feature}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        
                        {/* Limits */}
                        {limitFeatures.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold text-muted-foreground mb-2">
                              LIMITS
                            </p>
                            <ul>
                              {limitFeatures.map((limit, idx) => {
                                const isModuleHeader = limit.endsWith(":");
                                return (
                                  <li
                                    key={idx}
                                    className={`flex items-start gap-2 ${isModuleHeader ? "mb-1 mt-2" : "mb-2"}`}
                                  >
                                    {isModuleHeader ? "" : <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />}
                                    <span className={`text-sm ${isModuleHeader ? "": "text-gray-400"} `}>{limit}</span>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        )}
                      </div>
                      <Button
                        className="w-full"
                        variant={isCurrentPlan ? "outline" : "default"}
                        disabled={isCurrentPlan}
                      >
                        {isCurrentPlan ? "Current Plan" : "Upgrade"}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

