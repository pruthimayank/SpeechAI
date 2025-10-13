"use client";

import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Activity, TrendingUp, AlertCircle, Loader2 } from "lucide-react";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { getAllClients } from "@/lib/clientsApi";
import { getAllPlans } from "@/lib/plansApi";

export default function DashboardPage() {
  const { admin, loading } = useAdminAuth(true);
  const [clients, setClients] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setDataLoading(true);
        const [clientsData, plansData] = await Promise.all([
          getAllClients(),
          getAllPlans(),
        ]);
        setClients(clientsData);
        setPlans(plansData);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setDataLoading(false);
      }
    }

    if (!loading && admin) {
      fetchData();
    }
  }, [loading, admin]);

  if (loading || dataLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Clients",
      value: clients.length.toString(),
      change: `${clients.filter(c => c.is_active !== false).length} active`,
      icon: Users,
      trend: "up",
    },
    {
      title: "Total Plans",
      value: plans.length.toString(),
      change: `${plans.filter(p => p.active).length} active`,
      icon: TrendingUp,
      trend: "up",
    },
    {
      title: "API Calls Today",
      value: "0",
      change: "Coming soon",
      icon: Activity,
      trend: "up",
    },
    {
      title: "Active Sessions",
      value: "0",
      change: "Coming soon",
      icon: TrendingUp,
      trend: "up",
    },
  ];

  const recentActivities = [
    {
      id: 1,
      type: "warning",
      message: "3 clients near rate limit (>90% usage)",
      time: "5m ago",
    },
    {
      id: 2,
      type: "success",
      message: "New client signup: Jane Smith (Free plan)",
      time: "10m ago",
    },
    {
      id: 3,
      type: "success",
      message: "Acme Corp upgraded to Business plan",
      time: "1h ago",
    },
    {
      id: 4,
      type: "error",
      message: "Token revoked for suspicious activity",
      time: "2h ago",
    },
  ];

  return (
    <AdminLayout admin={admin}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {admin?.name || "Admin"}!</h1>
          <p className="text-muted-foreground mt-1">
            Here's what's happening with your platform today.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title} className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className={stat.trend === "up" ? "text-green-600" : "text-red-600"}>
                      {stat.change}
                    </span>{" "}
                    from last period
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Charts Row */}
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>API Usage Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] flex items-center justify-center border-2 border-dashed rounded-lg">
                <div className="text-center text-muted-foreground">
                  <Activity className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>Line chart visualization</p>
                  <p className="text-sm">(Coming soon - integrate with analytics API)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 p-3 rounded-lg border hover:bg-accent/50 transition-colors"
                >
                  <AlertCircle
                    className={`h-5 w-5 mt-0.5 ${
                      activity.type === "warning"
                        ? "text-yellow-600"
                        : activity.type === "error"
                        ? "text-red-600"
                        : "text-green-600"
                    }`}
                  />
                  <div className="flex-1">
                    <p className="text-sm">{activity.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
                  </div>
                  <Badge
                    variant={
                      activity.type === "warning"
                        ? "secondary"
                        : activity.type === "error"
                        ? "destructive"
                        : "default"
                    }
                  >
                    {activity.type}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

