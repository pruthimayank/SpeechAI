"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Key, Eye, EyeOff, Copy, RefreshCw, Trash2, Plus, AlertCircle } from "lucide-react";

export default function ApiKeysPage() {
  const [user, setUser] = useState<any>(null);
  const [showKeys, setShowKeys] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const apiKeys = [
    {
      id: "1",
      name: "Production Key",
      key: "sk_live_9x8y7z6w5v4u3t2s1r0q",
      createdAt: "Jan 15, 2025",
      lastUsed: "5 minutes ago",
      isActive: true,
    },
    {
      id: "2",
      name: "Development Key",
      key: "sk_test_a1b2c3d4e5f6g7h8i9j0",
      createdAt: "Jan 10, 2025",
      lastUsed: "2 hours ago",
      isActive: true,
    },
  ];

  const usage = {
    plan: "Pro",
    rateLimit: 50,
    monthlyQuota: 10000,
    used: 8500,
    resetsIn: "12 days",
  };

  const toggleKeyVisibility = (keyId: string) => {
    setShowKeys((prev) => ({ ...prev, [keyId]: !prev[keyId] }));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const maskKey = (key: string) => {
    return key.slice(0, 8) + "..." + key.slice(-4);
  };

  return (
    <DashboardLayout user={user}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">API Key Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage your API keys and monitor usage
          </p>
        </div>

        {/* API Keys List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">🔑 Your API Keys</h2>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Create New API Key
            </Button>
          </div>

          {apiKeys.map((apiKey) => (
            <Card key={apiKey.id}>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-lg">{apiKey.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-sm text-muted-foreground">
                          Created: {apiKey.createdAt}
                        </p>
                        <span className="text-muted-foreground">•</span>
                        <p className="text-sm text-muted-foreground">
                          Last used: {apiKey.lastUsed}
                        </p>
                      </div>
                    </div>
                    <Badge variant={apiKey.isActive ? "default" : "secondary"}>
                      {apiKey.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2 p-3 bg-muted rounded-lg font-mono text-sm">
                    <Key className="h-4 w-4 text-muted-foreground" />
                    <code className="flex-1">
                      {showKeys[apiKey.id] ? apiKey.key : maskKey(apiKey.key)}
                    </code>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleKeyVisibility(apiKey.id)}
                    >
                      {showKeys[apiKey.id] ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(apiKey.key)}
                      className="gap-2"
                    >
                      <Copy className="h-4 w-4" />
                      Copy
                    </Button>
                    <Button variant="outline" size="sm" className="gap-2">
                      <RefreshCw className="h-4 w-4" />
                      Regenerate
                    </Button>
                    <Button variant="outline" size="sm" className="gap-2 text-destructive">
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Usage & Rate Limits */}
        <Card>
          <CardHeader>
            <CardTitle>📊 API Usage & Rate Limits</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm font-medium mb-1">Current Plan</p>
                <p className="text-2xl font-bold">{usage.plan}</p>
              </div>
              <div>
                <p className="text-sm font-medium mb-1">Rate Limit</p>
                <p className="text-2xl font-bold">{usage.rateLimit} requests/minute</p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium">Monthly Quota</p>
                <p className="text-sm text-muted-foreground">
                  {usage.used.toLocaleString()} / {usage.monthlyQuota.toLocaleString()} requests
                </p>
              </div>
              <Progress value={(usage.used / usage.monthlyQuota) * 100} />
              <p className="text-xs text-muted-foreground mt-2">
                {((usage.used / usage.monthlyQuota) * 100).toFixed(1)}% used • Resets in{" "}
                {usage.resetsIn}
              </p>
            </div>

            <Button className="w-full">Upgrade Plan</Button>
          </CardContent>
        </Card>

        {/* Security Best Practices */}
        <Card className="border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              🔒 Security Best Practices
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span>•</span>
                <span>Never share your API keys publicly or commit them to version control</span>
              </li>
              <li className="flex items-start gap-2">
                <span>•</span>
                <span>Use environment variables in production to store your keys securely</span>
              </li>
              <li className="flex items-start gap-2">
                <span>•</span>
                <span>Rotate keys regularly (recommended every 90 days)</span>
              </li>
              <li className="flex items-start gap-2">
                <span>•</span>
                <span>Use separate keys for development, staging, and production environments</span>
              </li>
              <li className="flex items-start gap-2">
                <span>•</span>
                <span>Monitor your API usage regularly for any suspicious activity</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

