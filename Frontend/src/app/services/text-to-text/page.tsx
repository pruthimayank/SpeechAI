"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Download, Share2, Sparkles, Loader2, Wifi, WifiOff } from "lucide-react";
import { textToText } from "@/lib/aiModulesApi";
import { useClientAuth } from "@/hooks/useClientAuth";
import { Toast, useToast } from "@/components/ui/toast";
import { useWebSocket } from "@/hooks/useWebSocket";

export default function TextToTextPage() {
  // Authentication
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [role, setRole] = useState("general");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [useLiveMode, setUseLiveMode] = useState(true); // Toggle for WebSocket vs REST
  const [isStreaming, setIsStreaming] = useState(false);
  const [messages, setMessages] = useState<Array<{role: string, content: string}>>([]); // Conversation history
  
  // Toast notifications
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();
  
  // WebSocket connection - connect when live mode is enabled
  const { isConnected, error: wsError, connect: wsConnect, send: wsSend } = useWebSocket({
    url: "/ws/text-to-text/",
    onMessage: (data) => {
      if (data.type === 'start') {
        setIsStreaming(true);
        setOutputText("");
      } else if (data.type === 'chunk') {
        setOutputText(prev => prev + data.content);
      } else if (data.type === 'done') {
        setIsStreaming(false);
        setIsLoading(false);
        if (data.full_response) {
          setOutputText(data.full_response);
          // Update messages history if provided
          if (data.messages && Array.isArray(data.messages)) {
            setMessages(data.messages);
          }
        }
      } else if (data.type === 'error') {
        setIsStreaming(false);
        setIsLoading(false);
        setError(data.message);
        displayToast(data.message);
      }
    },
    onError: () => {
      setIsStreaming(false);
      setIsLoading(false);
      displayToast("WebSocket connection error");
    },
    autoConnect: false, // Connect manually
  });
  
  // Connect WebSocket when live mode is enabled
  useEffect(() => {
    if (useLiveMode && !isConnected) {
      wsConnect();
    }
  }, [useLiveMode, isConnected, wsConnect]);

  const handleConvert = async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    setError("");
    setOutputText("");
    
    if (useLiveMode) {
      // Try to connect if not connected
      if (!isConnected) {
        wsConnect();
        // Wait a bit for connection
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
      if (isConnected) {
        // Use WebSocket for live streaming with message history
        setIsStreaming(true);
        const sent = wsSend({
          messages: [...messages, {role: "user", content: inputText}], // Append new user message
          system_role: `You are a ${role} AI assistant. Please respond to the following query in a helpful and informative manner.`,
        });
        
        if (!sent) {
          setError("Failed to send message. WebSocket not connected.");
          setIsLoading(false);
          setIsStreaming(false);
        }
        return; // Don't fall through to REST API
      } else {
        // Connection failed, fall back
        setError("WebSocket connection failed. Falling back to REST API.");
        setUseLiveMode(false);
        // Fall through to REST API
      }
    }
    
    if (!useLiveMode || !isConnected) {
      // Use REST API as fallback
      try {
        const response = await textToText({
          prompt: inputText,
          system_role: `You are a ${role} AI assistant. Please respond to the following query in a helpful and informative manner.`,
        });
        
        setOutputText(response.response);
        setIsLoading(false);
      } catch (error: any) {
        console.error("Conversion error:", error);
        setError(error.message || "Unable to convert text. Please try again.");
        setOutputText("");
        setIsLoading(false);
      }
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(outputText);
      displayToast("Copied to clipboard!");
    } catch (err) {
      console.error("Failed to copy:", err);
      displayToast("Failed to copy text");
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
    displayToast("Downloaded successfully!");
  };

  const characterCount = inputText.length;
  const maxCharacters = 2000;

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
                <strong>Role-based Output:</strong> The AI will adapt its response style based on your selected role. For example, a "Teacher" will explain concepts clearly, while a "Comedian" will add humor.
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
                  placeholder="Ask me anything... What's going on your mind?"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="min-h-[100px] resize-none"
                  maxLength={maxCharacters}
                  disabled={isLoading}
                />
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setInputText("");
                        setError("");
                        setOutputText("");
                        setMessages([]); // Clear conversation history
                      }}
                      disabled={isLoading || isStreaming}
                    >
                      Clear All
                    </Button>
                    {messages.length > 0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setMessages([]);
                          setOutputText("");
                        }}
                        disabled={isLoading || isStreaming}
                      >
                        Clear History
                      </Button>
                    )}
                    <div className="flex items-center gap-2 text-sm">
                      {useLiveMode ? (
                        isConnected ? (
                          <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                            <Wifi className="h-4 w-4" />
                            Live Mode
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
                            <WifiOff className="h-4 w-4" />
                            Offline
                          </span>
                        )
                      ) : (
                        <span className="text-muted-foreground">Standard Mode</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setUseLiveMode(!useLiveMode)}
                      disabled={isLoading || isStreaming}
                    >
                      {useLiveMode ? "Switch to Standard" : "Switch to Live"}
                    </Button>
                    <Button
                      onClick={handleConvert}
                      disabled={isLoading || isStreaming || !inputText.trim()}
                      className="gap-2"
                    >
                      {isLoading || isStreaming ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          {isStreaming ? "Streaming..." : "Processing..."}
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
                  {/* TODO: Add share button if needed */}
                  {/* <Button variant="outline" size="sm" className="gap-2">
                    <Share2 className="h-4 w-4" />
                    Share
                  </Button> */}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      
      {/* Toast Notification */}
      <Toast show={showToast} message={toastMessage} onClose={hideToast} />
    </DashboardLayout>
  );
}

