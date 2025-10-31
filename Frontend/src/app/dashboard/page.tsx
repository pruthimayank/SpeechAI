"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AgentCard } from "@/components/phone/AgentCard";
import { CallHistoryItem } from "@/components/phone/CallHistoryItem";
import { 
  BarChart3, TrendingUp, Clock, Zap, FileText, Mic, MessageSquare, Radio, 
  Phone, PhoneCall, Plus, CheckCircle, Loader2 
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
} from "recharts";
import Link from "next/link";
import { useClientAuth } from "@/hooks/useClientAuth";
import { getUsage, getSubscriptionHistory } from "@/lib/plansApi";
import { getSessionInfo, type SessionInfo } from "@/lib/clientAuth";
import { useChartColors } from "@/lib/chartColors";

export default function DashboardPage() {
  const router = useRouter();
  // Authentication
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const [usageData, setUsageData] = useState<any>(null);
  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null);
  const [dataLoading, setDataLoading] = useState(true);
  const fetchedRef = useRef<string | null>(null);

  // Get user's subscription plan
  const userPlan = authUser?.subscription_plan;

  useEffect(() => {
    async function fetchData() {
      if (authLoading || !authUser || !authUser.email) return;
      // Prevent fetching multiple times
      if (fetchedRef.current === authUser.email) return;
      
      try {
        setDataLoading(true);
        fetchedRef.current = authUser.email;
        const [usage, session] = await Promise.all([
          getUsage().catch(() => null),
          getSessionInfo().catch(() => null),
        ]);
        setUsageData(usage);
        setSessionInfo(session);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        fetchedRef.current = null; // Reset on error
      } finally {
        setDataLoading(false);
      }
    }

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, authUser?.email]);

  // Calculate usage stats from subscription plan limits and usage data
  const getTotalUsage = () => {
    let totalUsed = 0;
    let totalLimit = 0;
    
    // Get limits from current subscription plan
    const planLimits = userPlan?.limits as Record<string, any>;
    const perModuleLimits = planLimits?.per_module as Record<string, any> | undefined;
    
    // Get usage from usage API response
    const modulesUsage = usageData?.usage?.modules as Record<string, any> | undefined;
    
    if (!perModuleLimits) {
      // If no plan limits, try to get from usage data as fallback
      if (modulesUsage) {
        Object.values(modulesUsage).forEach((moduleUsage: any) => {
          totalUsed += moduleUsage.requests_today || 0;
          totalLimit += moduleUsage.requests_per_day || 0;
        });
      }
      return { used: totalUsed, total: totalLimit };
    }
    
    // Calculate total limit from subscription plan
    Object.values(perModuleLimits).forEach((moduleLimit: any) => {
      if (moduleLimit?.requests_per_day) {
        totalLimit += Number(moduleLimit.requests_per_day) || 0;
      }
    });
    
    // Calculate total used from usage data
    if (modulesUsage) {
      Object.values(modulesUsage).forEach((moduleUsage: any) => {
        totalUsed += Number(moduleUsage.requests_today) || 0;
      });
    }
    
    return { used: totalUsed, total: totalLimit };
  };

  const { used: totalUsed, total: totalLimit } = getTotalUsage();
  const usagePercentage = totalLimit > 0 ? Math.round((totalUsed / totalLimit) * 100) : 0;

  // Get module usage for display, combining plan limits with usage data
  const getModuleUsage = () => {
    const planLimits = userPlan?.limits as Record<string, any>;
    const perModuleLimits = planLimits?.per_module as Record<string, any> | undefined;
    const modulesUsage = usageData?.usage?.modules as Record<string, any> | undefined;
    
    if (!perModuleLimits) return [];
    
    return Object.entries(perModuleLimits).map(([moduleName, moduleLimit]: [string, any]) => {
      const limit = Number(moduleLimit?.requests_per_day) || 0;
      const used = modulesUsage?.[moduleName]?.requests_today 
        ? Number(modulesUsage[moduleName].requests_today) 
        : 0;
      
      return {
        module: moduleName,
        used: used,
        limit: limit,
        percentage: limit > 0 ? Math.round((used / limit) * 100) : 0,
      };
    }).filter(m => m.limit > 0);
  };

  // Get usage history for line chart (last 15 days)
  const getUsageHistoryForLineChart = () => {
    const usageHistory = usageData?.usage_history || [];
    
    if (usageHistory.length === 0) {
      // Fallback: show today only with current usage
      const today = new Date().toISOString().slice(0, 10);
      return [{
        date: today,
        total_used: totalUsed
      }];
    }
    
    // Sort by date (most recent first) and take last 15 days
    return usageHistory
      .sort((a: any, b: any) => b.date.localeCompare(a.date))
      .slice(0, 15)
      .reverse() // Reverse to show oldest to newest
      .map((item: any) => ({
        date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        total_used: item.total_used || 0
      }));
  };


  const moduleUsage = getModuleUsage();
  const chartColors = useChartColors();

  // Show loading state
  if (authLoading || dataLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const services = [
    { name: "Text-to-Speech", icon: Mic, href: "/services/text-to-speech", color: "bg-blue-500" },
    { name: "Speech-to-Text", icon: MessageSquare, href: "/services/speech-to-text", color: "bg-green-500" },
    { name: "Speech-to-Speech", icon: Radio, href: "/services/speech-to-speech", color: "bg-purple-500" },
    { name: "Text-to-Text", icon: FileText, href: "/services/text-to-text", color: "bg-orange-500" },
  ];


  const phoneStats = {
    totalAgents: 3,
    activeAgents: 2,
    callsToday: 57,
    avgDuration: 98,
    successRate: 85,
  };

  // ---- Usage history chart data (last 15 days):
  const usageHistoryData = getUsageHistoryForLineChart();

  return (
    <DashboardLayout user={authUser}>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {authUser?.name || "User"}!</h1>
        </div>
        
        {/* Quick Actions */}
        <div>
          <p className="text-muted-foreground mt-1">
            Quick Actions
          </p>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <Link key={service.name} href={service.href}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                    <CardContent className="flex items-center space-x-4 pt-6">
                      <div className={`p-3 rounded-lg ${service.color}`}>
                        <Icon className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <p className="font-medium">{service.name}</p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Stats Cards */}
        <div>
          <p className="text-muted-foreground mt-1">
            Account Overview
          </p>
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Daily Usage</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {totalUsed} / {totalLimit || "∞"}
                </div>
                <div className="mt-2">
                  <Progress value={usagePercentage} className="h-2" />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {usagePercentage}% of daily limit used
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Session Requests
                  <p className="text-xs text-muted-foreground mt-1">
                    Total requests this session
                  </p>
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{sessionInfo?.requests_count?.toLocaleString() || "0"}</div>
                <div className="flex items-center justify-between gap-2">
                  {sessionInfo?.expires_at && (() => {
                    const now = new Date();
                    const expires = new Date(sessionInfo.expires_at);
                    const msLeft = expires.getTime() - now.getTime();
                    if (msLeft <= 0) {
                      return (
                        <p className="text-xs text-muted-foreground mt-2">
                          Session expired
                        </p>
                      );
                    }
                    const totalSeconds = Math.floor(msLeft / 1000);
                    const hours = Math.floor(totalSeconds / 3600);
                    const minutes = Math.floor((totalSeconds % 3600) / 60);
                    return (
                      <p className="text-xs text-muted-foreground mt-2">
                        Expires in:{" "}
                        {hours > 0 && `${hours}h `}
                        {minutes > 0 && `${minutes}m `}
                      </p>
                    );
                  })()}
                  <p className="text-xs text-muted-foreground mt-2">
                    {sessionInfo?.is_expired ? "Expired" : (sessionInfo?.is_valid ? "Active" : "Expired")}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Current Plan</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userPlan?.name || "No Plan"}</div>
                <Button variant="link" className="p-0 h-auto text-xs mt-2" asChild>
                  <Link href="/billing">View Plans</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Usage History Line Chart Section (last 15 days) */}
        <div className="w-full">
          <Card>
            <CardHeader>
              <CardTitle>Usage Over Time</CardTitle>
              <CardDescription>
                Daily usage history (last 15 days)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={340}>
                <LineChart
                  data={usageHistoryData}
                  margin={{ top: 16, right: 16, left: 0, bottom: 16 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.border} opacity={0.3} />
                  <XAxis
                    dataKey="date"
                    type="category"
                  />
                  <YAxis allowDecimals={false} type="number" />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="total_used"
                    name="Total Used"
                    stroke={chartColors.primary}
                    strokeWidth={2}
                    dot={{
                      r: 4,
                      fill: chartColors.primary,
                      stroke: "white",
                      strokeWidth: 2
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>


        {/* Module Usage Breakdown */}
        {moduleUsage.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Module Usage Today</CardTitle>
              <CardDescription>Per-module daily usage breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {moduleUsage.map((module) => (
                  <div key={module.module} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium capitalize">
                        {module.module.replace(/[-_]/g, ' ')}
                      </span>
                      <span className={`font-semibold ${module.percentage >= 90 ? "text-red-600" : module.percentage >= 70 ? "text-yellow-600" : ""}`}>
                        {module.used} / {module.limit} ({module.percentage}%)
                      </span>
                    </div>
                    <Progress value={module.percentage} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Session Information */}
        {sessionInfo && (
          <Card>
            <CardHeader>
              <CardTitle>Session Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Session Status</p>
                  <Badge variant={sessionInfo.is_valid ? "default" : "destructive"} className="mt-1">
                    {sessionInfo.is_expired ? "Expired" : (sessionInfo.is_valid ? "Active" : "Invalid")}
                  </Badge>
                </div>
                <div>
                  <p className="text-muted-foreground">Total Requests</p>
                  <p className="font-semibold mt-1">{sessionInfo.requests_count.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Created At</p>
                  <p className="mt-1">{sessionInfo.created_at}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Expires At</p>
                  <p className={`mt-1 ${sessionInfo.is_expired ? "text-red-600 font-semibold" : ""}`}>
                    {sessionInfo.expires_at}
                  </p>
                </div>
                {sessionInfo.last_request_at && (
                  <div className="md:col-span-2">
                    <p className="text-muted-foreground">Last Request</p>
                    <p className="mt-1">{sessionInfo.last_request_at}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}        
      </div>
    </DashboardLayout>
  );
}

