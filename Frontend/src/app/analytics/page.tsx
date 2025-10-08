"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BarChart3, TrendingUp, Globe, Download, Calendar } from "lucide-react";

export default function AnalyticsPage() {
  const [user, setUser] = useState<any>(null);
  const [timeRange, setTimeRange] = useState("30");

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const stats = {
    totalCalls: 8542,
    minutesProcessed: 345,
    successRate: 99.2,
    growth: 12.5,
  };

  const serviceBreakdown = [
    { name: "Text-to-Speech", percentage: 62, count: 5296, color: "bg-blue-500" },
    { name: "Speech-to-Text", percentage: 28, count: 2392, color: "bg-green-500" },
    { name: "Speech-to-Speech", percentage: 7, count: 598, color: "bg-purple-500" },
    { name: "Text-to-Text", percentage: 3, count: 256, color: "bg-orange-500" },
  ];

  const recentCalls = [
    {
      timestamp: "2025-01-08 14:32:15",
      endpoint: "/api/text-to-speech",
      status: "200",
      latency: "245ms",
      size: "2.3 MB",
    },
    {
      timestamp: "2025-01-08 14:31:08",
      endpoint: "/api/speech-to-text",
      status: "200",
      latency: "1.2s",
      size: "5.1 MB",
    },
    {
      timestamp: "2025-01-08 14:29:42",
      endpoint: "/api/text-to-speech",
      status: "200",
      latency: "198ms",
      size: "1.8 MB",
    },
    {
      timestamp: "2025-01-08 14:28:15",
      endpoint: "/api/speech-to-speech",
      status: "429",
      latency: "45ms",
      size: "0 B",
    },
    {
      timestamp: "2025-01-08 14:27:33",
      endpoint: "/api/text-to-text",
      status: "200",
      latency: "312ms",
      size: "0.5 MB",
    },
  ];

  const geographicData = [
    { country: "United States", calls: 4523, percentage: 53 },
    { country: "United Kingdom", calls: 1708, percentage: 20 },
    { country: "Germany", calls: 1025, percentage: 12 },
    { country: "France", calls: 854, percentage: 10 },
    { country: "Others", calls: 432, percentage: 5 },
  ];

  return (
    <DashboardLayout user={user}>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Monitor your API usage and performance
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[180px]">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 Days</SelectItem>
                <SelectItem value="30">Last 30 Days</SelectItem>
                <SelectItem value="60">Last 60 Days</SelectItem>
                <SelectItem value="90">Last 90 Days</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Export
            </Button>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total API Calls</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalCalls.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">
                <span className="text-green-600">↑ {stats.growth}%</span> from last period
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Minutes Processed</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.minutesProcessed}</div>
              <p className="text-xs text-muted-foreground mt-1">
                <span className="text-green-600">↑ 8.3%</span> from last period
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.successRate}%</div>
              <p className="text-xs text-muted-foreground mt-1">
                <span className="text-green-600">↑ 0.5%</span> from last period
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Latency</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">247ms</div>
              <p className="text-xs text-muted-foreground mt-1">
                <span className="text-green-600">↓ 15ms</span> from last period
              </p>
            </CardContent>
          </Card>
        </div>

        {/* API Calls Over Time */}
        <Card>
          <CardHeader>
            <CardTitle>📈 API Calls Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center border-2 border-dashed rounded-lg">
              <div className="text-center text-muted-foreground">
                <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Line chart showing API usage over time</p>
                <p className="text-sm">(Integrate with Recharts)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Service Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>🎯 Service Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {serviceBreakdown.map((service, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{service.name}</span>
                    <span className="text-muted-foreground">
                      {service.count.toLocaleString()} calls ({service.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className={`h-full ${service.color}`}
                      style={{ width: `${service.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Geographic Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              🌍 Geographic Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {geographicData.map((location, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold">
                      {location.percentage}%
                    </div>
                    <span className="font-medium">{location.country}</span>
                  </div>
                  <span className="text-muted-foreground">{location.calls.toLocaleString()} calls</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent API Calls */}
        <Card>
          <CardHeader>
            <CardTitle>📝 Recent API Calls</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">
                      Timestamp
                    </th>
                    <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">
                      Endpoint
                    </th>
                    <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">
                      Status
                    </th>
                    <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">
                      Latency
                    </th>
                    <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">
                      Size
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recentCalls.map((call, index) => (
                    <tr key={index} className="border-b last:border-0">
                      <td className="py-3 px-2 text-sm font-mono">{call.timestamp}</td>
                      <td className="py-3 px-2 text-sm font-mono">{call.endpoint}</td>
                      <td className="py-3 px-2">
                        <Badge variant={call.status === "200" ? "default" : "destructive"}>
                          {call.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-sm">{call.latency}</td>
                      <td className="py-3 px-2 text-sm">{call.size}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

