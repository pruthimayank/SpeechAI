"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AgentCard } from "@/components/phone/AgentCard";
import { CallHistoryItem } from "@/components/phone/CallHistoryItem";
import { Phone, PhoneCall, Plus, TrendingUp, Clock, CheckCircle } from "lucide-react";

export default function PhoneDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  // Mock data - will be replaced with real API calls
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

  const stats = {
    totalAgents: 3,
    activeAgents: 2,
    callsToday: 57,
    avgDuration: 98, // seconds
    successRate: 85, // percentage
  };

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">📞 Phone Services</h1>
            <p className="text-muted-foreground mt-1">
              Manage your AI phone agents and view call analytics
            </p>
          </div>
          <Button onClick={() => router.push("/phone/create-agent")} className="gap-2">
            <Plus className="h-4 w-4" />
            Create Agent
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
              <Phone className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalAgents}</div>
              <p className="text-xs text-muted-foreground">
                {stats.activeAgents} active
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Calls Today</CardTitle>
              <PhoneCall className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.callsToday}</div>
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
                {Math.floor(stats.avgDuration / 60)}:{(stats.avgDuration % 60).toString().padStart(2, "0")}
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
              <div className="text-2xl font-bold">{stats.successRate}%</div>
              <p className="text-xs text-muted-foreground">
                Call completion rate
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Active Agents */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-bold">Your AI Agents</h2>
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
            <h2 className="text-2xl font-bold">Recent Calls</h2>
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

        {/* Getting Started */}
        <Card className="border-primary/50 bg-primary/5">
          <CardHeader>
            <CardTitle>🚀 Getting Started with Phone Services</CardTitle>
            <CardDescription>
              Set up your first AI phone agent in minutes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
                1
              </div>
              <div>
                <p className="font-medium">Create an AI Agent</p>
                <p className="text-sm text-muted-foreground">
                  Choose from receptionist, appointment setter, or custom agent types
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
                2
              </div>
              <div>
                <p className="font-medium">Configure Your Agent</p>
                <p className="text-sm text-muted-foreground">
                  Set up knowledge base, voice, language, and call flow
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
                3
              </div>
              <div>
                <p className="font-medium">Start Receiving Calls</p>
                <p className="text-sm text-muted-foreground">
                  Connect your phone number and let AI handle your calls 24/7
                </p>
              </div>
            </div>
            
            <Button className="w-full mt-4" onClick={() => router.push("/phone/create-agent")}>
              Create Your First Agent
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

