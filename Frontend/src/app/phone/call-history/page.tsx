"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, Download, ArrowLeft, Loader2, AlertCircle, Phone, Clock } from "lucide-react";
import { useClientAuth } from "@/hooks/useClientAuth";
import { getAllBolnaExecutions, type BolnaExecution } from "@/lib/bolnaApi";
import { Toast, useToast } from "@/components/ui/toast";

export default function CallHistoryPage() {
  const router = useRouter();
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();
  
  const [executions, setExecutions] = useState<BolnaExecution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterAgent, setFilterAgent] = useState("all");

  // Fetch all agents for the filter dropdown
  const [agents, setAgents] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    async function fetchData() {
      if (authLoading) return;
      
      try {
        setLoading(true);
        setError("");
        
        // TODO: Replace with actual API calls
        // const [executionsData, agentsData] = await Promise.all([
        //   getAllBolnaExecutions({ limit: 100 }),
        //   getBolnaAgents(),
        // ]);
        // setExecutions(executionsData.executions);
        // setAgents(agentsData.agents.map(a => ({ id: a.id, name: a.agent_name })));
        
        // Dummy data for now
        await new Promise(resolve => setTimeout(resolve, 500));
        setExecutions([]);
        setAgents([
          { id: "agent_123abc456def", name: "Sales Bot" },
          { id: "agent_789ghi012jkl", name: "Support Agent" },
          { id: "agent_345mno678pqr", name: "Customer Service" },
          { id: "agent_901stu234vwx", name: "Lead Qualifier" },
        ]);
      } catch (err: any) {
        console.error("Error fetching data:", err);
        setError(err.message || "Failed to fetch call history");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [authLoading]);

  // Filter executions
  const filteredExecutions = executions.filter(execution => {
    const phoneNumber = execution.from_number || execution.to_number;
    const matchesSearch = (phoneNumber && phoneNumber.includes(searchQuery)) || 
                         (execution.execution_id && execution.execution_id.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = filterStatus === "all" || execution.status === filterStatus;
    const matchesAgent = filterAgent === "all" || execution.agent_id === filterAgent;
    
    return matchesSearch && matchesStatus && matchesAgent;
  });

  const formatDuration = (ms?: number) => {
    if (!ms) return "0:00";
    const seconds = Math.floor(ms / 1000);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ended':
        return 'bg-green-500/10 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900';
      case 'ongoing':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-900';
      case 'error':
        return 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-900';
      default:
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-200 dark:border-gray-900';
    }
  };

  const handleExport = () => {
    displayToast("Export functionality coming soon!");
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading call history...</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout user={authUser}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => router.push("/phone/dashboard")}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">Bolna Execution History</h1>
            <p className="text-muted-foreground mt-1">
              View and manage all your agent executions
            </p>
          </div>
          <Button variant="outline" onClick={handleExport} className="gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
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

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid gap-4 md:grid-cols-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search phone number or agent..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              {/* Agent Filter */}
              <Select value={filterAgent} onValueChange={setFilterAgent}>
                <SelectTrigger>
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4" />
                    <SelectValue placeholder="Filter by agent" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Agents</SelectItem>
                  {agents.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id}>{agent.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Status Filter */}
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4" />
                    <SelectValue placeholder="Filter by status" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Execution List */}
        <div>
          <p className="text-sm text-muted-foreground mb-4">
            Showing {filteredExecutions.length} of {executions.length} executions
          </p>
          
          {executions.length === 0 && !error ? (
            <Card className="p-12 text-center">
              <Phone className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-semibold mb-2">No Executions Yet</p>
              <p className="text-muted-foreground mb-4">
                Execution history from your Bolna agents will appear here
              </p>
              <Button onClick={() => router.push("/phone/dashboard")}>
                Go to Dashboard
              </Button>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredExecutions.length > 0 ? (
                filteredExecutions.map((execution) => (
                  <Card key={execution.execution_id} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={getStatusColor(execution.status)}>
                              {execution.status}
                            </Badge>
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm font-medium">
                              Execution ID: {execution.execution_id}
                            </p>
                            {(execution.from_number || execution.to_number) && (
                              <p className="text-lg font-semibold">
                                {execution.from_number || execution.to_number}
                              </p>
                            )}
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatTimestamp(execution.created_at)}
                              </span>
                              {execution.duration && (
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  Duration: {formatDuration(execution.duration * 1000)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          {execution.recording_url && (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="mt-2"
                              onClick={() => window.open(execution.recording_url, '_blank')}
                            >
                              Play Recording
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card className="p-12 text-center">
                  <p className="text-muted-foreground">No executions found matching your filters</p>
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={() => {
                      setSearchQuery("");
                      setFilterStatus("all");
                      setFilterAgent("all");
                    }}
                  >
                    Clear Filters
                  </Button>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
      
      <Toast show={showToast} message={toastMessage} onClose={hideToast} />
    </DashboardLayout>
  );
}

