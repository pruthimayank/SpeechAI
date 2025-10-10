"use client";

import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CreditCard, Plus, Edit, Check } from "lucide-react";

export default function PlansPage() {
  const [admin, setAdmin] = useState<any>(null);

  useEffect(() => {
    const adminData = localStorage.getItem("adminUser");
    if (adminData) {
      setAdmin(JSON.parse(adminData));
    }
  }, []);

  const plans = [
    {
      id: "1",
      name: "Free",
      price: 0,
      clients: 456,
      features: [
        "500 requests/month",
        "60 minutes audio",
        "2-3 basic voices",
        "Community support",
      ],
      color: "from-gray-400 to-gray-500",
    },
    {
      id: "2",
      name: "Pro",
      price: 49,
      clients: 678,
      popular: true,
      features: [
        "10,000 requests/month",
        "600 minutes audio",
        "20+ premium voices",
        "Priority support",
        "Voice cloning",
      ],
      color: "from-primary to-secondary",
    },
    {
      id: "3",
      name: "Business",
      price: 199,
      clients: 89,
      features: [
        "50,000 requests/month",
        "Unlimited audio",
        "All premium features",
        "Phone services",
        "Dedicated support",
      ],
      color: "from-purple-500 to-pink-500",
    },
    {
      id: "4",
      name: "Enterprise",
      price: "Custom",
      clients: 11,
      features: [
        "Unlimited requests",
        "Custom voice development",
        "99.9% SLA",
        "White-label",
        "Dedicated account manager",
      ],
      color: "from-orange-500 to-red-500",
    },
  ];

  const stats = [
    { title: "Total Plans", value: "4" },
    { title: "Total Subscriptions", value: "1,234" },
    { title: "MRR", value: "$12.3K" },
    { title: "ARR", value: "$148K" },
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
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => (
            <Card key={plan.id} className="relative">
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-gradient-to-r from-primary to-secondary">
                    Most Popular
                  </Badge>
                </div>
              )}
              <CardHeader>
                <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${plan.color} flex items-center justify-center text-white mb-3`}>
                  <CreditCard className="h-6 w-6" />
                </div>
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <div className="text-3xl font-bold mt-2">
                  {typeof plan.price === "number" ? `$${plan.price}` : plan.price}
                  {typeof plan.price === "number" && (
                    <span className="text-sm text-muted-foreground">/month</span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {plan.clients} clients
                </p>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 mb-4">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button variant="outline" className="w-full gap-2">
                  <Edit className="h-4 w-4" />
                  Edit Plan
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}

