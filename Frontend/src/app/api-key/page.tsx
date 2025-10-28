"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Copy, Eye, EyeOff, Key, Loader2 } from "lucide-react";
import { useClientAuth } from "@/hooks/useClientAuth";
import { Toast, useToast } from "@/components/ui/toast";

export default function ApiKeyPage() {
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const [showKey, setShowKey] = useState(false);
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();

  const apiKey = authUser?.api_key || "No API key available";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(apiKey);
      displayToast("API Key copied to clipboard!");
    } catch (error) {
      displayToast("Failed to copy API key");
    }
  };

  const maskApiKey = (key: string) => {
    if (key.length <= 12) return key;
    const firstPart = key.substring(0, 8);
    const lastPart = key.substring(key.length - 4);
    return `${firstPart}${'•'.repeat(key.length - 12)}${lastPart}`;
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout user={authUser}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">API Key</h1>
          <p className="text-muted-foreground mt-1">
            Your API key for accessing SpeechAI services
          </p>
        </div>

        {/* API Key Display */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Key className="h-5 w-5 text-primary" />
              <CardTitle>Your API Key</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="api-key">API Key</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Input
                    id="api-key"
                    type="text"
                    value={showKey ? apiKey : maskApiKey(apiKey)}
                    readOnly
                    className="pr-10 font-mono text-sm"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
                    onClick={() => setShowKey(!showKey)}
                  >
                    {showKey ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleCopy}
                  className="shrink-0"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                This key is automatically included in your API requests when you're logged in
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Account Information */}
        <Card>
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-2">
              <div className="flex justify-between py-2 border-b">
                <dt className="text-sm text-muted-foreground">Name</dt>
                <dd className="text-sm font-medium">{authUser?.name || "N/A"}</dd>
              </div>
              <div className="flex justify-between py-2 border-b">
                <dt className="text-sm text-muted-foreground">Email</dt>
                <dd className="text-sm font-medium">{authUser?.email || "N/A"}</dd>
              </div>
              <div className="flex justify-between py-2 border-b">
                <dt className="text-sm text-muted-foreground">Username</dt>
                <dd className="text-sm font-medium">{authUser?.username || "N/A"}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-sm text-muted-foreground">Current Plan</dt>
                <dd className="text-sm font-medium">{authUser?.plan || "Free"}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      <Toast show={showToast} message={toastMessage} onClose={hideToast} />
    </DashboardLayout>
  );
}


