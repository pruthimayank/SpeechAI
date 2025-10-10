"use client";

import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Users, Search, Plus, Edit, Trash2, Eye } from "lucide-react";

export default function ClientsPage() {
  const [admin, setAdmin] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const adminData = localStorage.getItem("adminUser");
    if (adminData) {
      setAdmin(JSON.parse(adminData));
    }
  }, []);

  const clients = [
    {
      id: "1",
      name: "John Doe",
      email: "john@example.com",
      plan: "Pro",
      status: "active",
      apiCalls: 8542,
      joined: "Jan 15, 2025",
    },
    {
      id: "2",
      name: "Jane Smith",
      email: "jane@example.com",
      plan: "Free",
      status: "active",
      apiCalls: 456,
      joined: "Jan 12, 2025",
    },
    {
      id: "3",
      name: "Acme Corp",
      email: "acme@example.com",
      plan: "Business",
      status: "active",
      apiCalls: 125000,
      joined: "Dec 20, 2024",
    },
    {
      id: "4",
      name: "Tech Solutions",
      email: "tech@example.com",
      plan: "Pro",
      status: "suspended",
      apiCalls: 0,
      joined: "Nov 5, 2024",
    },
  ];

  const stats = [
    { title: "Total Clients", value: "1,234" },
    { title: "Active", value: "1,156" },
    { title: "New This Month", value: "87" },
    { title: "Suspended", value: "12" },
  ];

  return (
    <AdminLayout admin={admin}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">👥 Clients</h1>
            <p className="text-muted-foreground mt-1">
              Manage all your clients and their accounts
            </p>
          </div>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Add Client
          </Button>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Search clients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Clients Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Clients</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {clients.map((client) => (
                <div
                  key={client.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-semibold">
                      {client.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold">{client.name}</p>
                      <p className="text-sm text-muted-foreground">{client.email}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <Badge variant="outline">{client.plan}</Badge>
                      <p className="text-xs text-muted-foreground mt-1">{client.apiCalls.toLocaleString()} calls</p>
                    </div>
                    
                    <Badge variant={client.status === "active" ? "default" : "destructive"}>
                      {client.status}
                    </Badge>
                    
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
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

