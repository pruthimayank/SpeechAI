"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Phone, PhoneCall, Clock, DollarSign, Loader2, AlertCircle, RefreshCw, TrendingUp, Users } from "lucide-react";
import { useClientAuth } from "@/hooks/useClientAuth";
import { useRetellAgents } from "@/hooks/useRetellAgents";
import Link from "next/link";

export default function PhoneDashboardPage() {
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const { agents, stats, loading, error, refresh } = useRetellAgents();

  const formatDuration = (seconds: number) => {
    if (isNaN(seconds) || seconds === null) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your Retell agents...</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout user={authUser}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Phone Services Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Manage your Retell AI phone agents and view analytics
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={refresh} className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
            <Button asChild className="gap-2">
              <Link href="/phone/call-history">
                <PhoneCall className="h-4 w-4" />
                View All Calls
              </Link>
            </Button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <Card className="border-red-500 bg-red-50 dark:bg-red-950">
            <CardContent className="pt-6 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <p className="text-red-600 dark:text-red-400">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Stats Overview */}
        {stats && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.total_agents}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.active_agents} active
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Calls Today</CardTitle>
                <PhoneCall className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.calls_today}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.calls_this_month} this month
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
                  {formatDuration(stats.avg_duration)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {stats.success_rate.toFixed(1)}% success rate
                </p>
              </CardContent>
            </Card>

            
          </div>
        )}

        {/* Agents List */}
        <div>
          <div className="mb-4">
            <h2 className="text-2xl font-bold">Your AI Agents</h2>
            <p className="text-muted-foreground">All agents from your Retell account</p>
          </div>

          {agents.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="pt-6 text-center py-12">
                <Phone className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Agents Found</h3>
                <p className="text-muted-foreground mb-4 max-w-md mx-auto">
                  No Retell AI agents found in your account. Create agents on the{' '}
                  <a 
                    href="https://beta.retellai.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Retell Dashboard
                  </a>
                  {' '}to get started.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {agents.map((agent) => (
                <Card key={agent.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-2xl">
                          {agent.type === 'receptionist' && '🏢'}
                          {agent.type === 'appointment-setter' && '📅'}
                          {agent.type === 'lead-qualifier' && '🎯'}
                          {agent.type === 'customer-service' && '💬'}
                          {agent.type === 'custom' && '⚡'}
                        </div>
                        <div>
                          <CardTitle className="text-lg">{agent.name}</CardTitle>
                          <CardDescription className="capitalize">
                            {agent.type.replace('-', ' ')}
                          </CardDescription>
                        </div>
                      </div>
                      <Badge variant={agent.status === 'active' ? 'default' : 'secondary'}>
                        {agent.status}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="space-y-4">
                      {/* Phone Number */}
                      {agent.phone_number && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Phone</span>
                          <span className="text-sm font-medium flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {agent.phone_number}
                          </span>
                        </div>
                      )}

                      {/* Call Stats */}
                      <div className="pt-3 border-t">
                        <div className="grid grid-cols-2 gap-4 text-center">
                          <div>
                            <p className="text-xs text-muted-foreground">Calls Today</p>
                            <p className="text-lg font-semibold">{agent.stats.calls_today}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Total Calls</p>
                            <p className="text-lg font-semibold">{agent.stats.total_calls}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Avg Duration</p>
                            <p className="text-sm font-medium">{formatDuration(agent.stats.avg_duration)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Success Rate</p>
                            <p className="text-sm font-medium">{agent.stats.success_rate}%</p>
                          </div>
                        </div>
                      </div>

                      {/* View Details Button */}
                      <Button asChild variant="outline" size="sm" className="w-full">
                        <Link href={`/phone/agents/${agent.id}`}>
                          View Details & Analytics
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Getting Started Guide */}
        {agents.length === 0 && (
          <Card className="border-primary/50 bg-primary/5">
            <CardHeader>
              <CardTitle>How to Get Started</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
                  1
                </div>
                <div>
                  <p className="font-medium">Go to Retell Dashboard</p>
                  <p className="text-sm text-muted-foreground">
                    Visit{' '}
                    <a 
                      href="https://beta.retellai.com" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      beta.retellai.com
                    </a>
                    {' '}to create your AI phone agents
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
                  2
                </div>
                <div>
                  <p className="font-medium">Configure Your API Key</p>
                  <p className="text-sm text-muted-foreground">
                    Add your Retell API key to your SpeechAI account settings
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
                  3
                </div>
                <div>
                  <p className="font-medium">View Your Agents</p>
                  <p className="text-sm text-muted-foreground">
                    Refresh this page to see your agents and their analytics
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
