"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, BookOpen, Code, Key, Zap, Database, Globe } from "lucide-react";

export default function DocsPage() {
  const [user, setUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const quickLinks = [
    { icon: BookOpen, title: "Getting Started", href: "#getting-started" },
    { icon: Key, title: "Authentication", href: "#authentication" },
    { icon: Code, title: "API Endpoints", href: "#endpoints" },
    { icon: Zap, title: "Rate Limits", href: "#rate-limits" },
    { icon: Database, title: "Error Handling", href: "#errors" },
    { icon: Globe, title: "SDKs", href: "#sdks" },
  ];

  const sdks = [
    { name: "Python", version: "1.0.0", install: "pip install speechai" },
    { name: "JavaScript", version: "1.0.0", install: "npm install speechai" },
    { name: "Ruby", version: "1.0.0", install: "gem install speechai" },
    { name: "Go", version: "1.0.0", install: "go get github.com/speechai/speechai-go" },
    { name: "PHP", version: "1.0.0", install: "composer require speechai/speechai-php" },
    { name: "Java", version: "1.0.0", install: "maven dependency" },
  ];

  return (
    <DashboardLayout user={user}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">API Documentation</h1>
          <p className="text-muted-foreground mt-1">
            Everything you need to integrate SpeechAI into your application
          </p>
        </div>

        {/* Search */}
        <Card>
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search documentation..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Quick Links */}
        <div>
          <h2 className="text-xl font-semibold mb-4">📚 Quick Links</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {quickLinks.map((link, index) => {
              const Icon = link.icon;
              return (
                <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="flex items-center gap-4 pt-6">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <p className="font-medium">{link.title}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Getting Started */}
        <Card>
          <CardHeader>
            <CardTitle>📚 Getting Started</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">1. Authentication</h3>
              <p className="text-sm text-muted-foreground mb-2">
                All API requests require authentication using your API key. Include it in the
                Authorization header:
              </p>
              <div className="bg-muted p-4 rounded-lg font-mono text-sm overflow-x-auto">
                <pre>{`Authorization: Bearer YOUR_API_KEY`}</pre>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">2. Making Your First API Call</h3>
              <p className="text-sm text-muted-foreground mb-2">
                Here's a simple example of converting text to speech:
              </p>
              <div className="bg-muted p-4 rounded-lg font-mono text-sm overflow-x-auto">
                <pre>{`curl -X POST https://api.speechai.com/v1/text-to-speech \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "text": "Hello, world!",
    "voice": "sarah",
    "format": "mp3"
  }'`}</pre>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">3. Handling Responses</h3>
              <p className="text-sm text-muted-foreground mb-2">
                Successful responses return JSON with the result:
              </p>
              <div className="bg-muted p-4 rounded-lg font-mono text-sm overflow-x-auto">
                <pre>{`{
  "audio_url": "https://storage.speechai.com/abc123.mp3",
  "duration": 2.5,
  "characters": 13,
  "voice": "sarah"
}`}</pre>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">4. Error Handling</h3>
              <p className="text-sm text-muted-foreground mb-2">
                Errors are returned with appropriate HTTP status codes:
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge>400</Badge>
                  <span className="text-sm">Bad Request - Invalid parameters</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge>401</Badge>
                  <span className="text-sm">Unauthorized - Invalid API key</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge>429</Badge>
                  <span className="text-sm">Too Many Requests - Rate limit exceeded</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge>500</Badge>
                  <span className="text-sm">Internal Server Error</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* API Endpoints */}
        <Card>
          <CardHeader>
            <CardTitle>🔌 API Endpoints</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge>POST</Badge>
                <code className="text-sm">/api/v1/text-to-speech</code>
              </div>
              <p className="text-sm text-muted-foreground">
                Convert text to speech audio
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary">POST</Badge>
                <code className="text-sm">/api/v1/speech-to-text</code>
              </div>
              <p className="text-sm text-muted-foreground">
                Transcribe audio to text
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary">POST</Badge>
                <code className="text-sm">/api/v1/speech-to-speech</code>
              </div>
              <p className="text-sm text-muted-foreground">
                Transform voice in audio file
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary">POST</Badge>
                <code className="text-sm">/api/v1/text-to-text</code>
              </div>
              <p className="text-sm text-muted-foreground">
                Translate or transform text
              </p>
            </div>
          </CardContent>
        </Card>

        {/* SDK Libraries */}
        <Card>
          <CardHeader>
            <CardTitle>💻 SDK Libraries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {sdks.map((sdk, index) => (
                <div key={index} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">{sdk.name}</h3>
                    <Badge variant="secondary">v{sdk.version}</Badge>
                  </div>
                  <code className="text-xs bg-muted p-2 rounded block">
                    {sdk.install}
                  </code>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <Button variant="outline" className="w-full">
                Download Postman Collection
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Rate Limits */}
        <Card>
          <CardHeader>
            <CardTitle>⚡ Rate Limits & Best Practices</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Rate Limits</h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Free: 5 requests/minute</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Pro: 50 requests/minute</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Enterprise: 500 requests/minute</span>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Best Practices</h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Implement exponential backoff for retries</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Cache responses when possible</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Use webhooks for long-running tasks</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Monitor your API usage regularly</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

