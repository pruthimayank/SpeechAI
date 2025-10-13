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
  const [clients, setClients] = useState<Client[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [planFilter, setPlanFilter] = useState<string>("all");

  useEffect(() => {
    async function fetchClients() {
      if (authLoading || !admin) return;
      
      try {
        setLoading(true);
        const data = await getAllClients();
        setClients(data);
      } catch (error) {
        console.error("Error fetching clients:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchClients();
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

  // Transform clients to sessions format
  const sessions = clients
    .filter(c => c.is_active !== false)
    .map((client) => ({
      id: client.id?.toString() || "",
      clientName: client.name,
      email: client.email,
      token: client.auth_token || client.api_key || "Not available",
      issued: "N/A", // Not tracked yet
      lastActive: "N/A", // Not tracked yet
      expires: client.api_key ? "Never" : "N/A",
      apiCallsToday: 0, // Coming soon from analytics
      ttsUsage: 0, // Coming soon
      sttUsage: 0, // Coming soon
      stsUsage: 0, // Coming soon
      status: client.is_active !== false ? "active" : "inactive",
      plan: client.subscription_plan?.name || "No Plan",
      planDetails: client.subscription_plan,
    }));

  // Filter sessions
  let filteredSessions = sessions.filter(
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
  const uniquePlans = Array.from(new Set(sessions.map(s => s.plan)));

  // Stats (using real and mock data)
  const stats = [
    {
      title: "Active Sessions",
      value: sessions.length.toString(),
      icon: Activity,
    },
    {
      title: "Total API Calls Today",
      value: "Coming Soon", // Will be from analytics
      icon: TrendingUp,
    },
    {
      title: "Rate Limited Requests",
      value: "Coming Soon", // Will be from analytics
      icon: AlertTriangle,
    },
    {
      title: "Expired Tokens",
      value: "0", // Will be tracked later
      icon: Clock,
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500";
      case "high-usage":
        return "bg-orange-500";
      case "expired":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-500">Active</Badge>;
      case "high-usage":
        return <Badge className="bg-orange-500">High Usage</Badge>;
      case "expired":
        return <Badge variant="destructive">Expired</Badge>;
      default:
        return <Badge variant="secondary">Inactive</Badge>;
    }
  };

  const openViewModal = (session: any) => {
    // Find the original client
    const client = clients.find(c => c.id?.toString() === session.id);
    setSelectedClient(client || null);
    setShowViewModal(true);
  };

  const handleRevokeToken = (session: any) => {
    // This would call an API to revoke the token
    alert("Token revoke functionality coming soon!");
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
            <CardTitle>All Active Sessions ({filteredSessions.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredSessions.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">
                  {searchQuery || statusFilter !== "all" || planFilter !== "all" 
                    ? "No sessions found matching your filters." 
                    : "No active sessions."}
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
                      <p className="text-xs text-muted-foreground">Token / API Key (Partial)</p>
                      <p className="text-sm font-mono break-all">
                        {session.token ? session.token.substring(0, 40) + "..." : "Not available"}
                      </p>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <p className="text-muted-foreground">Issued</p>
                        <p className="font-medium">{session.issued}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Last Active</p>
                        <p className="font-medium">{session.lastActive}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Expires</p>
                        <p className="font-medium">{session.expires}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">API Calls Today:</span>
                      <span className="font-semibold">
                        {session.apiCallsToday > 0 
                          ? session.apiCallsToday.toLocaleString() 
                          : "Coming Soon"}
                      </span>
                    </div>
                    
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span>Text-to-Speech Usage</span>
                        <span className={session.ttsUsage > 90 ? "text-red-600" : ""}>
                          {session.ttsUsage > 0 ? `${session.ttsUsage}%` : "N/A"}
                        </span>
                      </div>
                      <Progress value={session.ttsUsage} className="h-1.5" />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span>Speech-to-Text Usage</span>
                        <span className={session.sttUsage > 90 ? "text-red-600" : ""}>
                          {session.sttUsage > 0 ? `${session.sttUsage}%` : "N/A"}
                        </span>
                      </div>
                      <Progress value={session.sttUsage} className="h-1.5" />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span>Speech-to-Speech Usage</span>
                        <span className={session.stsUsage > 90 ? "text-red-600" : ""}>
                          {session.stsUsage > 0 ? `${session.stsUsage}%` : "N/A"}
                        </span>
                      </div>
                      <Progress value={session.stsUsage} className="h-1.5" />
                    </div>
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
                    >
                      <Ban className="h-4 w-4" />
                      Revoke Token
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
          {selectedClient && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Client Name</p>
                  <p className="text-lg">{selectedClient.name}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Email</p>
                  <p className="text-lg">{selectedClient.email}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-muted-foreground mb-2">API Key</p>
                <div className="p-3 bg-muted rounded-lg font-mono text-sm break-all">
                  {selectedClient.api_key || "Not generated"}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-muted-foreground mb-2">Auth Token</p>
                <div className="p-3 bg-muted rounded-lg font-mono text-sm break-all">
                  {selectedClient.auth_token || "Not available"}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Status</p>
                  <Badge variant={selectedClient.is_active !== false ? "default" : "destructive"}>
                    {selectedClient.is_active !== false ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Subscription Plan</p>
                  <p>{selectedClient.subscription_plan?.name || "No Plan"}</p>
                </div>
              </div>

              {selectedClient.subscription_plan && (
                <>
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground mb-2">Modules Access</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedClient.subscription_plan.modules.map((module) => (
                        <Badge key={module} variant="outline">{module}</Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-muted-foreground mb-2">Usage Limits</p>
                    <div className="space-y-2">
                      {Object.entries(selectedClient.subscription_plan.limits).map(([key, value]) => (
                        <div key={key} className="flex justify-between p-2 bg-muted rounded">
                          <span className="text-sm capitalize">{key.replace(/_/g, ' ')}</span>
                          <span className="text-sm font-semibold">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div className="border-t pt-4">
                <p className="text-sm font-semibold text-muted-foreground mb-2">Session Analytics</p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">API Calls Today:</span>
                    <span className="font-medium">Coming Soon</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Last Active:</span>
                    <span className="font-medium">Coming Soon</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Token Issued:</span>
                    <span className="font-medium">Coming Soon</span>
                  </div>
                </div>
              </div>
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
    </AdminLayout>
  );
}
