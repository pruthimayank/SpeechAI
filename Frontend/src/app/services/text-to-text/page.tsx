"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Download, Share2, Sparkles, Loader2 } from "lucide-react";
import { textToText } from "@/lib/aiModulesApi";
import { useClientAuth } from "@/hooks/useClientAuth";

export default function TextToTextPage() {
  // Authentication
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [role, setRole] = useState("general");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleConvert = async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    setError("");
    
    try {
      // Call the secure API (no API key needed - backend adds it!)
      const response = await textToText({
        prompt: inputText,
        system_role: `You are a ${role} AI assistant. Please respond to the following query in a helpful and informative manner.`,
      });
      
      setOutputText(response.response);
    } catch (error: any) {
      console.error("Conversion error:", error);
      setError(error.message || "Unable to convert text. Please try again.");
      setOutputText("");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(outputText);
      // You could add a toast notification here
      alert("Copied to clipboard!");
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([outputText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "converted-text.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const characterCount = inputText.length;
  const maxCharacters = 5000;

  // Show loading state while authenticating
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
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Text-to-Text AI</h1>
          <p className="text-muted-foreground mt-1">
            Transform and enhance text with AI-powered processing
          </p>
        </div>

        {/* Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">AI Assistant Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label>AI Role</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General Assistant</SelectItem>
                  <SelectItem value="teacher">Teacher</SelectItem>
                  <SelectItem value="doctor">Doctor</SelectItem>
                  <SelectItem value="lawyer">Lawyer</SelectItem>
                  <SelectItem value="customer-service">Customer Service</SelectItem>
                  <SelectItem value="news-reporter">News Reporter</SelectItem>
                  <SelectItem value="storyteller">Storyteller</SelectItem>
                  <SelectItem value="poet">Poet</SelectItem>
                  <SelectItem value="comedian">Comedian</SelectItem>
                  <SelectItem value="business-professional">Business Professional</SelectItem>
                  <SelectItem value="technical-expert">Technical Expert</SelectItem>
                  <SelectItem value="casual-friend">Casual Friend</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900">
              <p className="text-sm text-muted-foreground">
                💡 <strong>Role-based Output:</strong> The AI will adapt its response style based on your selected role. For example, a "Teacher" will explain concepts clearly, while a "Comedian" will add humor.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Input Area */}
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/50 rounded-md">
                  {error}
                </div>
              )}
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Your Question or Text</Label>
                  <span className="text-sm text-muted-foreground">
                    {characterCount}/{maxCharacters}
                  </span>
                </div>
                <Textarea
                  placeholder="Ask me anything... I can help with questions, writing, translations, code, and more!"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="min-h-[200px] resize-none"
                  maxLength={maxCharacters}
                  disabled={isLoading}
                />
                <div className="flex justify-between items-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setInputText("");
                      setError("");
                    }}
                    disabled={isLoading}
                  >
                    Clear
                  </Button>
                  <Button
                    onClick={handleConvert}
                    disabled={isLoading || !inputText.trim()}
                    className="gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Generate Response
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Output Area */}
        {outputText && (
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <Label>AI Response</Label>
                <Textarea
                  value={outputText}
                  readOnly
                  className="min-h-[200px] resize-none bg-muted"
                />
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleCopy} className="gap-2">
                    <Copy className="h-4 w-4" />
                    Copy to Clipboard
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleDownload} className="gap-2">
                    <Download className="h-4 w-4" />
                    Download .txt
                  </Button>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Share2 className="h-4 w-4" />
                    Share
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tip */}
        <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
          <CardContent className="pt-6">
            <p className="text-sm">
              💡 <strong>Secure & Fast:</strong> Your API key is managed server-side for maximum security. 
              All requests are authenticated automatically - no need to manage keys in your browser!
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

