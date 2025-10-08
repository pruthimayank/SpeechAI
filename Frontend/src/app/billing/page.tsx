"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Download, CreditCard, Calendar } from "lucide-react";

export default function BillingPage() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const currentPlan = {
    name: "Pro",
    price: 49,
    nextBilling: "Feb 15, 2025",
  };

  const plans = [
    {
      id: "free",
      name: "Free",
      price: 0,
      period: "month",
      features: [
        "500 requests/month",
        "60 minutes of audio processing",
        "2-3 basic voices",
        "5 requests/minute rate limit",
        "Community support",
        "Standard processing speed",
      ],
      isCurrent: false,
    },
    {
      id: "pro",
      name: "Pro",
      price: 49,
      period: "month",
      features: [
        "10,000 requests/month",
        "600 minutes of audio processing",
        "20+ premium voices",
        "50 requests/minute rate limit",
        "Priority support",
        "Fast processing speed",
        "Voice cloning (up to 3 voices)",
        "Usage analytics dashboard",
      ],
      isCurrent: true,
      popular: true,
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price: "Custom",
      period: "month",
      features: [
        "Unlimited requests",
        "Unlimited audio processing",
        "All premium features",
        "500 requests/minute rate limit",
        "Dedicated account manager",
        "99.9% SLA uptime guarantee",
        "Custom voice development",
        "White-label options",
        "Priority API access",
        "Advanced analytics",
      ],
      isCurrent: false,
    },
  ];

  const invoices = [
    {
      id: "1",
      date: "Jan 15, 2025",
      description: "Pro Plan",
      amount: 49.0,
      status: "paid",
    },
    {
      id: "2",
      date: "Dec 15, 2024",
      description: "Pro Plan",
      amount: 49.0,
      status: "paid",
    },
    {
      id: "3",
      date: "Nov 15, 2024",
      description: "Pro Plan",
      amount: 49.0,
      status: "paid",
    },
  ];

  return (
    <DashboardLayout user={user}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Billing & Subscription</h1>
          <p className="text-muted-foreground mt-1">
            Manage your subscription and billing information
          </p>
        </div>

        {/* Current Plan */}
        <Card>
          <CardHeader>
            <CardTitle>💳 Current Plan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">{currentPlan.name} Plan</p>
                <p className="text-muted-foreground mt-1">
                  ${currentPlan.price}/month
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  Next billing date: {currentPlan.nextBilling}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline">Manage Plan</Button>
                <Button variant="outline" className="text-destructive">
                  Cancel Subscription
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Available Plans */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">📊 Available Plans</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {plans.map((plan) => (
              <Card
                key={plan.id}
                className={`relative ${
                  plan.popular ? "border-primary shadow-lg" : ""
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <Badge className="px-3 py-1">Most Popular</Badge>
                  </div>
                )}
                <CardHeader>
                  <CardTitle>{plan.name}</CardTitle>
                  <div className="mt-4">
                    <span className="text-4xl font-bold">
                      {typeof plan.price === "number" ? `$${plan.price}` : plan.price}
                    </span>
                    {typeof plan.price === "number" && (
                      <span className="text-muted-foreground">/{plan.period}</span>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full"
                    variant={plan.isCurrent ? "outline" : "default"}
                    disabled={plan.isCurrent}
                  >
                    {plan.isCurrent
                      ? "Current Plan"
                      : plan.id === "enterprise"
                      ? "Contact Sales"
                      : "Upgrade"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Payment Method */}
        <Card>
          <CardHeader>
            <CardTitle>💳 Payment Method</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-muted rounded-lg">
                  <CreditCard className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-medium">Visa ending in 4242</p>
                  <p className="text-sm text-muted-foreground">Expires 12/26</p>
                </div>
              </div>
              <Button variant="outline">Update</Button>
            </div>
          </CardContent>
        </Card>

        {/* Billing History */}
        <Card>
          <CardHeader>
            <CardTitle>💵 Billing History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {invoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between py-3 border-b last:border-0"
                >
                  <div className="flex items-center gap-4">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{invoice.date}</p>
                      <p className="text-sm text-muted-foreground">
                        {invoice.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="font-semibold">${invoice.amount.toFixed(2)}</p>
                    <Badge variant="secondary">{invoice.status}</Badge>
                    <Button variant="ghost" size="icon">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Usage Alert */}
        <Card className="border-orange-200 dark:border-orange-900 bg-orange-50 dark:bg-orange-950/20">
          <CardContent className="pt-6">
            <p className="text-sm">
              ⚠️ <strong>Note:</strong> You're using 85% of your monthly quota. Consider
              upgrading to avoid service interruption.
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

