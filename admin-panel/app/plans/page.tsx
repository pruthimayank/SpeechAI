"use client";

import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CreditCard, Plus, Edit, Check, Loader2 } from "lucide-react";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { getAllPlans, type SubscriptionPlan } from "@/lib/plansApi";

export default function PlansPage() {
  const { admin, loading: authLoading } = useAdminAuth(true);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchPlans() {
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

    if (!authLoading && admin) {
      fetchPlans();
    }
  }, [authLoading, admin]);

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading plans...</p>
        </div>
      </div>
    );
  }

  // Map modules to features for display
  const getModuleFeatures = (modules: string[]) => {
    const moduleMap: Record<string, string> = {
      audio_to_audio: "Audio to Audio",
      audio_to_text: "Audio to Text (Speech-to-Text)",
      text_to_audio: "Text to Audio (Text-to-Speech)",
      text_to_text: "Text to Text (LLM)",
    };
    return modules.map((m) => moduleMap[m] || m);
  };

  const getPlanColor = (index: number) => {
    const colors = [
      "from-gray-400 to-gray-500",
      "from-primary to-secondary",
      "from-purple-500 to-pink-500",
      "from-orange-500 to-red-500",
      "from-green-500 to-teal-500",
      "from-blue-500 to-cyan-500",
    ];
    return colors[index % colors.length];
  };

  const stats = [
    { title: "Total Plans", value: plans.length.toString() },
    { title: "Active Plans", value: plans.filter((p) => p.active).length.toString() },
    { title: "Inactive Plans", value: plans.filter((p) => !p.active).length.toString() },
    { title: "Total Revenue", value: `$${plans.reduce((sum, p) => sum + Number(p.price), 0).toFixed(2)}` },
  ];

  return (
    <AdminLayout admin={admin}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">💳 Subscription Plans</h1>
            <p className="text-muted-foreground mt-1">
              Manage pricing tiers and subscription plans
            </p>
          </div>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Create Plan
          </Button>
        </div>

        {/* Error Message */}
        {error && (
          <Card className="border-red-500 bg-red-50 dark:bg-red-950">
            <CardContent className="pt-6">
              <p className="text-red-600 dark:text-red-400">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Plans Grid */}
        {plans.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground">No plans found. Create your first plan to get started.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {plans.map((plan, index) => {
              const features = getModuleFeatures(plan.modules || []);
              const limitFeatures = Object.entries(plan.limits || {}).map(
                ([key, value]) => `${key}: ${value}`
              );
              
              return (
                <Card key={plan.id} className="relative">
                  {!plan.active && (
                    <div className="absolute top-2 right-2">
                      <Badge variant="destructive">Inactive</Badge>
                    </div>
                  )}
                  <CardHeader>
                    <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${getPlanColor(index)} flex items-center justify-center text-white mb-3`}>
                      <CreditCard className="h-6 w-6" />
                    </div>
                    <CardTitle className="text-2xl">{plan.name}</CardTitle>
                    <div className="text-3xl font-bold mt-2">
                      ${plan.price}
                      <span className="text-sm text-muted-foreground">/month</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 mb-4">
                      {/* Modules */}
                      {features.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground mb-1">
                            MODULES
                          </p>
                          <ul className="space-y-1">
                            {features.map((feature, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm">
                                <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                                <span>{feature}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {/* Limits */}
                      {limitFeatures.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground mb-1">
                            LIMITS
                          </p>
                          <ul className="space-y-1">
                            {limitFeatures.map((limit, idx) => (
                              <li key={idx} className="text-xs text-muted-foreground">
                                • {limit}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                    <Button variant="outline" className="w-full gap-2">
                      <Edit className="h-4 w-4" />
                      Edit Plan
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

