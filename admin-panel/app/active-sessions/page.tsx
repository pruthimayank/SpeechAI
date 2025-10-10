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
  AlertTriangle 
} from "lucide-react";

export default function ActiveSessionsPage() {
  const [admin, setAdmin] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const adminData = localStorage.getItem("adminUser");
    if (adminData) {
      setAdmin(JSON.parse(adminData));
    }
  }, []);

  // Mock session data
  const sessions = [
    {
      id: "1",
      clientName: "John Doe",
      email: "john@example.com",
      token: "eyJhbGciOiJIUzI1NiIsInR5cCI6...3fg",
      issued: "2h ago",
      lastActive: "5m ago",
      expires: "22h left",
      apiCallsToday: 1234,
      ttsUsage: 85,
      sttUsage: 23,
      stsUsage: 18,
      status: "active",
      plan: "Pro",
    },
    {
      id: "2",
      clientName: "Jane Smith",
      email: "jane@example.com",
      token: "eyJhbGciOiJIUzI1NiIsInR5cCI6...9kl",
      issued: "1d ago",
      lastActive: "2h ago",
      expires: "Never",
      apiCallsToday: 456,
      ttsUsage: 42,
      sttUsage: 35,
      stsUsage: 12,
      status: "active",
      plan: "Free",
    },
    {
      id: "3",
      clientName: "Acme Corp",
      email: "acme@example.com",
      token: "eyJhbGciOiJIUzI1NiIsInR5cCI6...7mn",
      issued: "5h ago",
      lastActive: "1m ago",
      expires: "19h left",
      apiCallsToday: 8945,
      ttsUsage: 92,
      sttUsage: 78,
      stsUsage: 65,
      status: "high-usage",
      plan: "Business",
    },
    {
      id: "4",
      clientName: "Tech Solutions",
      email: "tech@example.com",
      token: "eyJhbGciOiJIUzI1NiIsInR5cCI6...2pq",
      issued: "3d ago",
      lastActive: "3d ago",
      expires: "Expired",
      apiCallsToday: 0,
      ttsUsage: 0,
      sttUsage: 0,
      stsUsage: 0,
      status: "expired",
      plan: "Pro",
    },
  ];

  const stats = [
    {
      title: "Active Sessions",
      value: "156",
      icon: Activity,
    },
    {
      title: "Total API Calls Today",
      value: "45,678",
      icon: TrendingUp,
    },
    {
      title: "Rate Limited Requests",
      value: "234 (0.5%)",
      icon: AlertTriangle,
    },
    {
      title: "Expired Tokens",
      value: "12",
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

  return (
    <AdminLayout admin={admin}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">🔐 Active Client Sessions</h1>
          <p className="text-muted-foreground mt-1">
            Monitor JWT tokens and rate limiting for all clients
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

        {/* Search */}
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
          <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" />
            Filters
          </Button>
        </div>

        {/* Sessions Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Active Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {sessions.map((session) => (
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
                      <p className="text-xs text-muted-foreground">Token (Partial)</p>
                      <p className="text-sm font-mono">{session.token}</p>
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
                      <span className="font-semibold">{session.apiCallsToday.toLocaleString()}</span>
                    </div>
                    
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span>Text-to-Speech</span>
                        <span className={session.ttsUsage > 90 ? "text-red-600" : ""}>{session.ttsUsage}%</span>
                      </div>
                      <Progress value={session.ttsUsage} className="h-1.5" />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span>Speech-to-Text</span>
                        <span className={session.sttUsage > 90 ? "text-red-600" : ""}>{session.sttUsage}%</span>
                      </div>
                      <Progress value={session.sttUsage} className="h-1.5" />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span>Speech-to-Speech</span>
                        <span className={session.stsUsage > 90 ? "text-red-600" : ""}>{session.stsUsage}%</span>
                      </div>
                      <Progress value={session.stsUsage} className="h-1.5" />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="gap-2">
                      <Eye className="h-4 w-4" />
                      View Details
                    </Button>
                    <Button variant="outline" size="sm" className="gap-2 text-red-600">
                      <Ban className="h-4 w-4" />
                      Revoke Token
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

