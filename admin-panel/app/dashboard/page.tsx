"use client";

import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Activity, TrendingUp, AlertCircle, Loader2, ShoppingCart } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer } from "recharts";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { getAllClients } from "@/lib/clientsApi";
import { getAllPlans } from "@/lib/plansApi";
import { getAllSessions } from "@/lib/sessionsApi";
import { getAllPurchases, type Purchase } from "@/lib/purchasesApi";
import { useChartColors } from "@/lib/chartColors";

export default function DashboardPage() {
  const { admin, loading } = useAdminAuth(true);
  const [clients, setClients] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setDataLoading(true);
        const [clientsData, plansData, sessionsData, purchasesData] = await Promise.all([
          getAllClients(),
          getAllPlans(),
          getAllSessions().catch(() => []),
          getAllPurchases().catch(() => []),
        ]);
        setClients(clientsData);
        setPlans(plansData);
        setSessions(sessionsData);
        setPurchases(purchasesData);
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

  // Calculate real stats from sessions
  const activeSessions = sessions.filter(s => s.is_valid && !s.is_expired).length;
  const expiredSessions = sessions.filter(s => s.is_expired).length;
  const totalRequests = sessions.reduce((sum, s) => sum + (s.requests_count || 0), 0);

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
      title: "Total API Calls",
      value: totalRequests.toLocaleString(),
      change: `${sessions.length} active sessions`,
      icon: Activity,
      trend: "up",
    },
    {
      title: "Active Sessions",
      value: activeSessions.toString(),
      change: `${expiredSessions} expired`,
      icon: TrendingUp,
      trend: "up",
    },
  ];

  const getTimeAgo = (dateString: string) => {
    if (!dateString) return "Never";
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  // Map sessions to activities
  const sessionActivities = sessions.map((session) => ({
    id: `session-${session.id}`,
    timestamp: new Date(session.last_request_at || session.created_at).getTime(),
    type: session.is_expired ? "error" : (session.is_valid ? "success" : "warning"),
    message: `${session.client_name} - ${session.requests_count} requests`,
    time: getTimeAgo(session.last_request_at || session.created_at),
    client: session.client_name,
    activityType: "session" as const,
  }));

  // Map purchases to activities
  const purchaseActivities = purchases.map((purchase) => ({
    id: `purchase-${purchase.id}`,
    timestamp: new Date(purchase.submitted_at).getTime(),
    type: purchase.status === "approved" ? "success" : (purchase.status === "declined" ? "error" : "warning"),
    message: purchase.status === "pending"
      ? `${purchase.client_name} requested ${purchase.plan} plan`
      : purchase.status === "approved"
        ? `${purchase.client_name}'s ${purchase.plan} plan purchase approved`
        : `${purchase.client_name}'s ${purchase.plan} plan purchase declined`,
    time: getTimeAgo(purchase.submitted_at),
    client: purchase.client_name,
    plan: purchase.plan,
    status: purchase.status,
    activityType: "purchase" as const,
  }));

  // Combine and sort all activities by timestamp
  const recentActivities = [...sessionActivities, ...purchaseActivities]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 10); // Show top 10 most recent

  const chartColors = useChartColors();

  // Prepare total requests per client data
  const totalRequestsPerClient: { name: string; requests: number }[] = clients
    .map((client) => {
      const clientSessions = sessions.filter(
        (s) => s.client_id === client.id
      );
      const requestsSum = clientSessions.reduce((sum, sess) => sum + (sess.requests_count || 0), 0);
      console.log(client.username, requestsSum);
      return {
        name:
          client.username && client.username.length > 15
            ? client.username.substring(0, 15) + "..."
            : client.username || client.name || `Client ${client.id}`,
        requests: requestsSum,
      };
    })
    .filter((item) => item.requests > 0)
    .sort((a, b) => b.requests - a.requests)
    .slice(0, 10);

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
                    <span className="text-foreground">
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
        <div className="grid gap-6 md:grid-cols-2">
          {/* Total Requests Per Client Chart */}
          <Card>
            <CardHeader>
              <CardTitle>API Requests By Client</CardTitle>
              <CardDescription>Total requests per client (top 10)</CardDescription>
            </CardHeader>
            <CardContent>
              {totalRequestsPerClient.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={totalRequestsPerClient}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chartColors.border} opacity={0.3} />
                    <XAxis
                      dataKey="name"
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      interval={0}
                    />
                    <YAxis />
                    <Bar dataKey="requests" fill={chartColors.primary} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  <p>No client API request data available</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Purchase Status Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Purchase Requests Status</CardTitle>
              <CardDescription>Distribution of purchase request statuses</CardDescription>
            </CardHeader>
            <CardContent>
              {purchases.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={[
                        {
                          name: "Pending",
                          value: purchases.filter((p) => p.status === "pending").length,
                          color: chartColors.muted,
                        },
                        {
                          name: "Approved",
                          value: purchases.filter((p) => p.status === "approved").length,
                          color: chartColors.primary,
                        },
                        {
                          name: "Declined",
                          value: purchases.filter((p) => p.status === "declined").length,
                          color: chartColors.destructive,
                        },
                      ].filter((item) => item.value > 0)}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }: any) => `${name} ${((percent as number) * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill={chartColors.primary}
                      dataKey="value"
                    >
                      {[
                        { name: "Pending", color: chartColors.muted },
                        { name: "Approved", color: chartColors.primary },
                        { name: "Declined", color: chartColors.destructive },
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  <p>No purchase data available</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Sessions Status Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Sessions Status</CardTitle>
              <CardDescription>Active vs expired sessions</CardDescription>
            </CardHeader>
            <CardContent>
              {sessions.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={[
                      {
                        name: "Active",
                        count: sessions.filter((s) => s.is_valid && !s.is_expired).length,
                      },
                      {
                        name: "Expired",
                        count: sessions.filter((s) => s.is_expired).length,
                      },
                      {
                        name: "Invalid",
                        count: sessions.filter((s) => !s.is_valid && !s.is_expired).length,
                      },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={chartColors.border} opacity={0.3} />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke={chartColors.primary}
                      strokeWidth={3}
                      dot={{ r: 6, fill: chartColors.primary }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  <p>No session data available</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Clients by Plan Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Clients by Subscription Plan</CardTitle>
              <CardDescription>Distribution of clients across plans</CardDescription>
            </CardHeader>
            <CardContent>
              {clients.length > 0 && plans.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={plans
                      .map((plan) => ({
                        name: plan.name,
                        clients: clients.filter(
                          (c) => c.subscription_plan?.id === plan.id
                        ).length,
                      }))
                      .filter((item) => item.clients > 0)}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={chartColors.border} opacity={0.3} />
                    <XAxis dataKey="name" type="category" />
                    <YAxis type="number" />
                    <Line
                      type="monotone"
                      dataKey="clients"
                      stroke={chartColors.primary}
                      strokeWidth={3}
                      dot={{ r: 6, fill: chartColors.primary }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  <p>No client data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Recent session activity and purchase requests across all clients</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivities.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No recent activity</p>
                </div>
              ) : (
                recentActivities.map((activity) => {
                  const Icon = activity.activityType === "purchase" ? ShoppingCart : AlertCircle;
                  return (
                    <div
                      key={activity.id}
                      className="flex items-start gap-3 p-3 rounded-lg border hover:bg-accent/50 transition-colors"
                    >
                      <Icon
                        className={`h-5 w-5 mt-0.5 ${
                          activity.type === "warning"
                            ? "text-muted-foreground"
                            : activity.type === "error"
                            ? "text-destructive"
                            : "text-foreground"
                        }`}
                      />
                      <div className="flex-1">
                        <p className="text-sm">{activity.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {activity.time}
                          {activity.activityType === "purchase" && activity.plan && (
                            <span className="ml-2">• {activity.plan}</span>
                          )}
                        </p>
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
                        {activity.activityType === "purchase" && activity.status
                          ? activity.status
                          : activity.type}
                      </Badge>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
