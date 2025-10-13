"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CallHistoryItem } from "@/components/phone/CallHistoryItem";
import { Search, Filter, Download, ArrowLeft } from "lucide-react";

export default function CallHistoryPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterDirection, setFilterDirection] = useState("all");

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  // Mock call data - replace with API call
  const allCalls = [
    {
      id: "1",
      phoneNumber: "+1 (555) 111-2222",
      direction: "inbound" as const,
      status: "completed" as const,
      duration: 145,
      timestamp: new Date(Date.now() - 2 * 60000).toISOString(),
      agentName: "Reception Assistant",
      recording: "url",
    },
    {
      id: "2",
      phoneNumber: "+1 (555) 333-4444",
      direction: "outbound" as const,
      status: "completed" as const,
      duration: 89,
      timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
      agentName: "Appointment Scheduler",
      recording: "url",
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
    {
      id: "4",
      phoneNumber: "+1 (555) 777-8888",
      direction: "outbound" as const,
      status: "no-answer" as const,
      duration: 0,
      timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
      agentName: "Lead Qualifier",
    },
    {
      id: "5",
      phoneNumber: "+1 (555) 999-0000",
      direction: "inbound" as const,
      status: "failed" as const,
      duration: 12,
      timestamp: new Date(Date.now() - 20 * 60000).toISOString(),
      agentName: "Customer Service",
    },
  ];

  // Filter calls
  const filteredCalls = allCalls.filter(call => {
    const matchesSearch = call.phoneNumber.includes(searchQuery) || 
                         call.agentName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || call.status === filterStatus;
    const matchesDirection = filterDirection === "all" || call.direction === filterDirection;
    
    return matchesSearch && matchesStatus && matchesDirection;
  });

  const handleExport = () => {
    alert("Export functionality coming soon!");
  };

  return (
    <DashboardLayout user={user}>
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
            <h1 className="text-3xl font-bold">Call History</h1>
            <p className="text-muted-foreground mt-1">
              View and manage all your phone calls
            </p>
          </div>
          <Button variant="outline" onClick={handleExport} className="gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid gap-4 md:grid-cols-3">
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
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="voicemail">Voicemail</SelectItem>
                  <SelectItem value="no-answer">No Answer</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>

              {/* Direction Filter */}
              <Select value={filterDirection} onValueChange={setFilterDirection}>
                <SelectTrigger>
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4" />
                    <SelectValue placeholder="Filter by direction" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Directions</SelectItem>
                  <SelectItem value="inbound">Inbound</SelectItem>
                  <SelectItem value="outbound">Outbound</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Call List */}
        <div>
          <p className="text-sm text-muted-foreground mb-4">
            Showing {filteredCalls.length} of {allCalls.length} calls
          </p>
          
          <div className="space-y-3">
            {filteredCalls.length > 0 ? (
              filteredCalls.map((call) => (
                <CallHistoryItem
                  key={call.id}
                  call={call}
                  onPlayRecording={(id) => alert(`Playing recording for call ${id}`)}
                />
              ))
            ) : (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">No calls found matching your filters</p>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => {
                    setSearchQuery("");
                    setFilterStatus("all");
                    setFilterDirection("all");
                  }}
                >
                  Clear Filters
                </Button>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

