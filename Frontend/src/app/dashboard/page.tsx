"use client";

import { useEffect, useState } from "react";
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
import Link from "next/link";
import { useClientAuth } from "@/hooks/useClientAuth";

export default function DashboardPage() {
  const router = useRouter();
  // Authentication
  const { user: authUser, loading: authLoading } = useClientAuth(true);

  // Get user's subscription plan
  const userPlan = authUser?.subscription_plan;
  
  // Usage stats - to be implemented with analytics backend
  const stats = {
    totalRequests: "Coming Soon", // Will be tracked via analytics
    requestsLimit: userPlan?.limits?.requests_per_day || "N/A",
    minutesProcessed: "Coming Soon", // Will be tracked via analytics
    minutesLimit: userPlan?.limits?.audio_minutes || "N/A",
    requestsToday: "Coming Soon", // Will be tracked via analytics
    successRate: "N/A", // Will be tracked via analytics
  };

  const recentActivities = [
    { type: "Voice-to-Text", time: "2 mins ago", status: "completed" },
    { type: "Text-to-Speech conversion", time: "1 hour ago", status: "completed" },
    { type: "Speech-to-Text job", time: "3 hours ago", status: "completed" },
  ];

  // Show loading state
  if (authLoading) {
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

  // Phone Services Mock Data
  const agents = [
    {
      id: "1",
      name: "Reception Assistant",
      type: "receptionist",
      status: "active" as const,
      callsToday: 45,
      totalCalls: 328,
      phoneNumber: "+1 (555) 123-4567",
      language: "English",
    },
    {
      id: "2",
      name: "Appointment Scheduler",
      type: "appointment-setter",
      status: "active" as const,
      callsToday: 12,
      totalCalls: 87,
      phoneNumber: "+1 (555) 987-6543",
      language: "English",
    },
    {
      id: "3",
      name: "Lead Qualifier",
      type: "lead-qualifier",
      status: "paused" as const,
      callsToday: 0,
      totalCalls: 156,
      phoneNumber: "+1 (555) 456-7890",
      language: "English",
    },
  ];

  const recentCalls = [
    {
      id: "1",
      phoneNumber: "+1 (555) 111-2222",
      direction: "inbound" as const,
      status: "completed" as const,
      duration: 145,
      timestamp: new Date(Date.now() - 2 * 60000).toISOString(),
      agentName: "Reception Assistant",
      recording: "url-to-recording",
    },
    {
      id: "2",
      phoneNumber: "+1 (555) 333-4444",
      direction: "outbound" as const,
      status: "completed" as const,
      duration: 89,
      timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
      agentName: "Appointment Scheduler",
      recording: "url-to-recording",
    },
    {
      id: "3",
      phoneNumber: "+1 (555) 555-6666",
      direction: "inbound" as const,
      status: "voicemail" as const,
      duration: 30,
      timestamp: new Date(Date.now() - 8 * 60000).toISOString(),
      agentName: "Reception Assistant",
    },
  ];

  const phoneStats = {
    totalAgents: 3,
    activeAgents: 2,
    callsToday: 57,
    avgDuration: 98,
    successRate: 85,
  };

  return (
    <DashboardLayout user={authUser}>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {authUser?.name || "User"}!</h1>
          <p className="text-muted-foreground mt-1">
            Here's what's happening with your account today.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Usage</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.totalRequests} / {stats.requestsLimit}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Daily API call usage
              </p>
              <p className="text-xs text-blue-600 mt-1">
                Analytics tracking coming soon
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">API Calls Today</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.requestsToday}</div>
              <p className="text-xs text-muted-foreground mt-2">
                Real-time tracking
              </p>
              <p className="text-xs text-blue-600 mt-1">
                Analytics tracking coming soon
              </p>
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

        {/* Quick Actions */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <Link key={service.name} href={service.href}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                    <CardContent className="flex items-center space-x-4 pt-6">
                      <div className={`p-3 rounded-lg ${service.color}`}>
                        <Icon className="h-6 w-6 text-white" />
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

        {/* Usage Analytics Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Usage Analytics</CardTitle>
            <CardDescription>Last 30 Days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center border-2 border-dashed rounded-lg">
              <div className="text-center text-muted-foreground">
                <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Usage chart visualization</p>
                <p className="text-sm">(Integrate with Recharts or Chart.js)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="flex items-center space-x-4">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{activity.type}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                  <Badge variant="secondary">{activity.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Divider */}
        <div className="border-t pt-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold">Phone Services</h2>
              <p className="text-muted-foreground mt-1">
                Manage your AI phone agents and calls
              </p>
            </div>
            <Button onClick={() => router.push("/phone/create-agent")} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Agent
            </Button>
          </div>

          {/* Phone Stats */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
                <Phone className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{phoneStats.totalAgents}</div>
                <p className="text-xs text-muted-foreground">
                  {phoneStats.activeAgents} active
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Calls Today</CardTitle>
                <PhoneCall className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{phoneStats.callsToday}</div>
                <p className="text-xs text-muted-foreground">
                  <TrendingUp className="inline h-3 w-3 mr-1" />
                  +12% from yesterday
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Math.floor(phoneStats.avgDuration / 60)}:{(phoneStats.avgDuration % 60).toString().padStart(2, "0")}
                </div>
                <p className="text-xs text-muted-foreground">Per call</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{phoneStats.successRate}%</div>
                <p className="text-xs text-muted-foreground">
                  Call completion rate
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Active Agents */}
          <div className="mb-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-semibold">Your AI Agents</h3>
              <Button 
                variant="outline" 
                onClick={() => router.push("/phone/create-agent")}
              >
                View All
              </Button>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {agents.map((agent) => (
                <AgentCard
                  key={agent.id}
                  agent={agent}
                  onEdit={(id) => router.push(`/phone/agent/${id}`)}
                  onDelete={(id) => console.log("Delete agent:", id)}
                  onToggleStatus={(id) => console.log("Toggle status:", id)}
                />
              ))}
            </div>
          </div>

          {/* Recent Calls */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-semibold">Recent Calls</h3>
              <Button 
                variant="outline"
                onClick={() => router.push("/phone/call-history")}
              >
                View All
              </Button>
            </div>
            
            <div className="space-y-3">
              {recentCalls.map((call) => (
                <CallHistoryItem
                  key={call.id}
                  call={call}
                  onPlayRecording={(id) => console.log("Play recording:", id)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

