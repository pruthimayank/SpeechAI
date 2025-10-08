"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Sparkles } from "lucide-react";

export default function CreateAgentPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    type: "receptionist",
    voice: "sarah",
    language: "english",
    phoneNumber: "",
    greeting: "",
    knowledgeBase: "",
    instructions: "",
  });

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const agentTypes = [
    { 
      value: "receptionist", 
      label: "🏢 Receptionist", 
      description: "Answer calls, route to departments, provide info"
    },
    { 
      value: "appointment-setter", 
      label: "📅 Appointment Setter", 
      description: "Schedule meetings and manage calendars"
    },
    { 
      value: "lead-qualifier", 
      label: "🎯 Lead Qualifier", 
      description: "Qualify leads and collect information"
    },
    { 
      value: "customer-service", 
      label: "💬 Customer Service", 
      description: "Handle customer inquiries and support"
    },
    { 
      value: "custom", 
      label: "⚡ Custom Agent", 
      description: "Build your own custom AI agent"
    },
  ];

  const voices = [
    { value: "sarah", label: "Sarah (Female, US)" },
    { value: "john", label: "John (Male, US)" },
    { value: "emma", label: "Emma (Female, UK)" },
    { value: "james", label: "James (Male, UK)" },
    { value: "maria", label: "Maria (Female, ES)" },
  ];

  const languages = [
    { value: "english", label: "English" },
    { value: "spanish", label: "Spanish" },
    { value: "french", label: "French" },
    { value: "german", label: "German" },
    { value: "mandarin", label: "Mandarin" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      console.log("Creating agent:", formData);
      setIsLoading(false);
      alert("Agent created successfully! (This is a demo)");
      router.push("/phone/dashboard");
    }, 2000);
  };

  const selectedType = agentTypes.find(t => t.value === formData.type);

  return (
    <DashboardLayout user={user}>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Create AI Phone Agent</h1>
            <p className="text-muted-foreground mt-1">
              Set up your AI agent in minutes
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Agent Type */}
          <Card>
            <CardHeader>
              <CardTitle>1. Choose Agent Type</CardTitle>
              <CardDescription>
                Select the type of AI agent you want to create
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                {agentTypes.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, type: type.value })}
                    className={`p-4 rounded-lg border-2 text-left transition-all hover:shadow-md ${
                      formData.type === type.value
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <p className="font-semibold">{type.label}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {type.description}
                    </p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle>2. Basic Information</CardTitle>
              <CardDescription>
                Configure your agent's identity and contact details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Agent Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g., Reception Assistant"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <Input
                  id="phoneNumber"
                  placeholder="+1 (555) 123-4567"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  Optional: Add a phone number to receive inbound calls
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Voice & Language */}
          <Card>
            <CardHeader>
              <CardTitle>3. Voice & Language Settings</CardTitle>
              <CardDescription>
                Customize how your agent sounds and speaks
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Voice</Label>
                  <Select 
                    value={formData.voice} 
                    onValueChange={(value) => setFormData({ ...formData, voice: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {voices.map((voice) => (
                        <SelectItem key={voice.value} value={voice.value}>
                          {voice.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Language</Label>
                  <Select 
                    value={formData.language} 
                    onValueChange={(value) => setFormData({ ...formData, language: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {languages.map((lang) => (
                        <SelectItem key={lang.value} value={lang.value}>
                          {lang.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Agent Behavior */}
          <Card>
            <CardHeader>
              <CardTitle>4. Agent Behavior</CardTitle>
              <CardDescription>
                Define how your agent greets callers and responds
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="greeting">Greeting Message</Label>
                <Textarea
                  id="greeting"
                  placeholder="e.g., Thank you for calling! How can I help you today?"
                  value={formData.greeting}
                  onChange={(e) => setFormData({ ...formData, greeting: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="instructions">Special Instructions</Label>
                <Textarea
                  id="instructions"
                  placeholder="e.g., Always be polite, ask for caller's name, transfer to sales if interested in products..."
                  value={formData.instructions}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          {/* Knowledge Base */}
          <Card>
            <CardHeader>
              <CardTitle>5. Knowledge Base</CardTitle>
              <CardDescription>
                Provide information your agent should know
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="knowledgeBase">Knowledge Base URL or Text</Label>
                <Textarea
                  id="knowledgeBase"
                  placeholder="Paste URL to your website, FAQ page, or enter text directly..."
                  value={formData.knowledgeBase}
                  onChange={(e) => setFormData({ ...formData, knowledgeBase: e.target.value })}
                  rows={4}
                />
                <p className="text-xs text-muted-foreground">
                  Your agent will use this information to answer questions
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex gap-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => router.back()}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isLoading || !formData.name}
              className="flex-1 gap-2"
            >
              {isLoading ? (
                "Creating..."
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Create Agent
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

