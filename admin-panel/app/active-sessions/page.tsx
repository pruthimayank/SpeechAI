"use client";

import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { 
  Activity, 
  Eye, 
  Ban, 
  Search, 
  Filter,
  Clock,
  TrendingUp,
  AlertTriangle,
  Loader2,
  X
} from "lucide-react";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { getAllClients, type Client } from "@/lib/clientsApi";
import { getAllSessions, revokeSession, type Session } from "@/lib/sessionsApi";
import { Toast, useToast } from "@/components/ui/toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ActiveSessionsPage() {
  const { admin, loading: authLoading } = useAdminAuth(true);
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [planFilter, setPlanFilter] = useState<string>("all");
  const [revoking, setRevoking] = useState<number | null>(null);

  useEffect(() => {
    async function fetchData() {
      if (authLoading || !admin) return;
      
      try {
        setLoading(true);
        const [sessionsData, clientsData] = await Promise.all([
          getAllSessions(),
          getAllClients().catch(() => [])
        ]);
        setSessions(sessionsData);
        setClients(clientsData);
      } catch (error: any) {
        console.error("Error fetching data:", error);
        displayToast(error.message || "Failed to fetch sessions");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, admin]);

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading sessions...</p>
        </div>
      </div>
    );
  }

  // Transform sessions to display format
  const displaySessions = sessions.map((session) => ({
    id: session.id.toString(),
    clientId: session.client_id,
    clientName: session.client_name,
    email: session.client_email,
    username: session.client_username,
    token: session.auth_token || "Not available",
    issued: session.created_at,
    lastActive: session.last_request_at,
    expires: session.expires_at,
    apiCallsToday: session.requests_count,
    ttsUsage: 0, // Will be calculated from usage data
    sttUsage: 0, // Will be calculated from usage data
    stsUsage: 0, // Will be calculated from usage data
    status: session.is_expired ? "expired" : (session.is_valid ? "active" : "inactive"),
    plan: session.subscription_plan?.name || "No Plan",
    planDetails: session.subscription_plan,
    sessionData: session, // Keep original session data
  }));

  // Filter sessions
  let filteredSessions = displaySessions.filter(
    (session) =>
      session.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      session.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      session.plan.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Apply additional filters
  if (statusFilter !== "all") {
    filteredSessions = filteredSessions.filter(s => s.status === statusFilter);
  }
  if (planFilter !== "all") {
    filteredSessions = filteredSessions.filter(s => s.plan === planFilter);
  }

  // Get unique plans for filter
  const uniquePlans = Array.from(new Set(displaySessions.map(s => s.plan)));

  // Stats (using real session data)
  const activeSessions = displaySessions.filter(s => s.status === "active").length;
  const expiredSessions = displaySessions.filter(s => s.status === "expired").length;
  const totalRequests = displaySessions.reduce((sum, s) => sum + s.apiCallsToday, 0);
  
  const stats = [
    {
      title: "Active Sessions",
      value: activeSessions.toString(),
      icon: Activity,
    },
    {
      title: "Total API Calls Today",
      value: totalRequests.toLocaleString(),
      icon: TrendingUp,
    },
    {
      title: "Expired Sessions",
      value: expiredSessions.toString(),
      icon: AlertTriangle,
    },
    {
      title: "Total Sessions",
      value: sessions.length.toString(),
      icon: Clock,
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-foreground";
      case "high-usage":
        return "bg-muted-foreground";
      case "expired":
        return "bg-destructive";
      default:
        return "bg-muted";
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge variant="default">Active</Badge>;
      case "high-usage":
        return <Badge variant="secondary">High Usage</Badge>;
      case "expired":
        return <Badge variant="destructive">Expired</Badge>;
      default:
        return <Badge variant="secondary">Inactive</Badge>;
    }
  };

  const openViewModal = (session: any) => {
    setSelectedSession(session.sessionData || null);
    // Find the original client for additional info
    const client = clients.find(c => c.id === session.clientId);
    setSelectedClient(client || null);
    setShowViewModal(true);
  };

  const handleRevokeToken = async (session: any) => {
    if (!confirm(`Are you sure you want to revoke the session for ${session.clientName}? This will log them out.`)) {
      return;
    }

    try {
      setRevoking(session.sessionData.id);
      await revokeSession(session.sessionData.id);
      displayToast(`Session revoked for ${session.clientName}`);
      // Refetch sessions
      const sessionsData = await getAllSessions();
      setSessions(sessionsData);
    } catch (error: any) {
      displayToast(error.message || "Failed to revoke session");
    } finally {
      setRevoking(null);
    }
  };

  const clearFilters = () => {
    setStatusFilter("all");
    setPlanFilter("all");
    setShowFilterModal(false);
  };

  return (
    <AdminLayout admin={admin}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Active Client Sessions</h1>
          <p className="text-muted-foreground mt-1">
            Monitor API key and usage for all clients
          </p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Search and Filter */}
        <div className="flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search by client name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button 
            variant="outline" 
            className="gap-2"
            onClick={() => setShowFilterModal(true)}
          >
            <Filter className="h-4 w-4" />
            Filters
            {(statusFilter !== "all" || planFilter !== "all") && (
              <Badge variant="secondary" className="ml-1">
                {[statusFilter !== "all" ? 1 : 0, planFilter !== "all" ? 1 : 0].reduce((a, b) => a + b, 0)}
              </Badge>
            )}
          </Button>
        </div>

        {/* Sessions Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Sessions ({filteredSessions.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredSessions.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">
                  {searchQuery || statusFilter !== "all" || planFilter !== "all" 
                    ? "No sessions found matching your filters." 
                    : "No sessions found."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredSessions.map((session) => (
                <div
                  key={session.id}
                  className="p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`h-3 w-3 rounded-full ${getStatusColor(session.status)}`} />
                      <div>
                        <p className="font-semibold">{session.clientName}</p>
                        <p className="text-sm text-muted-foreground">{session.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(session.status)}
                      <Badge variant="outline">{session.plan}</Badge>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Auth Token (Partial)</p>
                      <p className="text-sm font-mono break-all">
                        {session.token || "Not available"}
                      </p>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <p className="text-muted-foreground">Created</p>
                        <p className="font-medium text-xs">{session.issued || "N/A"}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Last Active</p>
                        <p className="font-medium text-xs">{session.lastActive || "N/A"}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Expires</p>
                        <p className={`font-medium text-xs ${session.sessionData?.is_expired ? "text-red-600" : ""}`}>
                          {session.expires || "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <p className="text-muted-foreground">Total Requests: </p>
                    <p className="font-semibold text-lg">
                      {session.apiCallsToday > 0 
                        ? session.apiCallsToday.toLocaleString() 
                        : "0"}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="gap-2"
                      onClick={() => openViewModal(session)}
                    >
                      <Eye className="h-4 w-4" />
                      View Details
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="gap-2 text-red-600"
                      onClick={() => handleRevokeToken(session)}
                      disabled={revoking === session.sessionData?.id}
                    >
                      {revoking === session.sessionData?.id ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Revoking...
                        </>
                      ) : (
                        <>
                          <Ban className="h-4 w-4" />
                          Revoke Session
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* View Details Modal */}
      <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Session Details</DialogTitle>
            <DialogDescription>
              Detailed information about this client's session and authentication
            </DialogDescription>
          </DialogHeader>
          {(selectedSession || selectedClient) && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Client Name</p>
                  <p className="text-lg">{selectedSession?.client_name || selectedClient?.name}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Email</p>
                  <p className="text-lg">{selectedSession?.client_email || selectedClient?.email}</p>
                </div>
              </div>

              {selectedSession && (
                <>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground">Session Status</p>
                      <Badge variant={selectedSession.is_valid ? "default" : "destructive"}>
                        {selectedSession.is_expired ? "Expired" : (selectedSession.is_valid ? "Active" : "Invalid")}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground">Session ID</p>
                      <p className="font-mono text-sm">{selectedSession.id}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground">Created At</p>
                      <p className="text-sm">{selectedSession.created_at}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground">Expires At</p>
                      <p className={`text-sm ${selectedSession.is_expired ? "text-red-600 font-semibold" : ""}`}>
                        {selectedSession.expires_at}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground">Last Request</p>
                      <p className="text-sm">{selectedSession.last_request_at}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground">Requests Count</p>
                      <p className="text-sm font-semibold">{selectedSession.requests_count.toLocaleString()}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-muted-foreground mb-2">Auth Token (Partial)</p>
                    <div className="p-3 bg-muted rounded-lg font-mono text-sm break-all">
                      {selectedSession.auth_token || "Not available"}
                    </div>
                  </div>
                </>
              )}

              <div>
                <p className="text-sm font-semibold text-muted-foreground mb-2">API Key</p>
                <div className="p-3 bg-muted rounded-lg font-mono text-sm break-all">
                  {selectedSession?.api_key || selectedClient?.api_key || "Not generated"}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Client Status</p>
                  <Badge variant={selectedClient?.is_active !== false ? "default" : "destructive"}>
                    {selectedClient?.is_active !== false ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Subscription Plan</p>
                  <p>{selectedSession?.subscription_plan?.name || selectedClient?.subscription_plan?.name || "No Plan"}</p>
                </div>
              </div>

              {(selectedSession?.subscription_plan || selectedClient?.subscription_plan) && (
                <>
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground mb-2">Modules Access</p>
                    <div className="flex flex-wrap gap-2">
                      {(selectedClient?.subscription_plan?.modules || []).map((module: string) => (
                        <Badge key={module} variant="outline">{module}</Badge>
                      ))}
                    </div>
                  </div>

                  {selectedClient?.subscription_plan?.limits && (
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-2">Usage Limits</p>
                      <div className="space-y-2">
                        {Object.entries(selectedClient.subscription_plan.limits.per_module || {}).map(([module, limits]: [string, any]) => (
                          <div key={module} className="p-2 bg-muted rounded">
                            <p className="text-sm font-semibold mb-1 capitalize">{module.replace(/[-_]/g, ' ')}</p>
                            {Object.entries(limits || {}).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-xs text-muted-foreground">
                                <span className="capitalize">{key.replace(/_/g, ' ')}</span>
                                <span className="font-semibold">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {selectedSession && (
                <div className="border-t pt-4">
                  <p className="text-sm font-semibold text-muted-foreground mb-2">Session Analytics</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Requests Count:</span>
                      <span className="font-medium">{selectedSession.requests_count.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Last Request:</span>
                      <span className="font-medium">{selectedSession.last_request_at}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Session Created:</span>
                      <span className="font-medium">{selectedSession.created_at}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Session Expires:</span>
                      <span className={`font-medium ${selectedSession.is_expired ? "text-red-600" : ""}`}>
                        {selectedSession.expires_at}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setShowViewModal(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Filter Modal */}
      <Dialog open={showFilterModal} onOpenChange={setShowFilterModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Filter Sessions</DialogTitle>
            <DialogDescription>
              Apply filters to narrow down the session list
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Status</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Plan</label>
              <Select value={planFilter} onValueChange={setPlanFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Select plan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Plans</SelectItem>
                  {uniquePlans.map((plan) => (
                    <SelectItem key={plan} value={plan}>
                      {plan}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={clearFilters}>
              Clear Filters
            </Button>
            <Button onClick={() => setShowFilterModal(false)}>
              Apply Filters
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Toast message={toastMessage} show={showToast} onClose={hideToast} />
    </AdminLayout>
  );
}
