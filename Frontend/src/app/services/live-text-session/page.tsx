"use client";

import { useState, useRef, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Send, Trash2, Settings, Wifi, WifiOff, RefreshCw } from "lucide-react";
import { Toast, useToast } from "@/components/ui/toast";
import { useClientAuth } from "@/hooks/useClientAuth";
import { useWebSocket } from "@/hooks/useWebSocket";
import { textToText } from "@/lib/aiModulesApi";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function LiveTextSessionPage() {
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [role, setRole] = useState("general");
  const [showSettings, setShowSettings] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [useLiveMode, setUseLiveMode] = useState(true);
  const [error, setError] = useState("");
  const [hasAttemptedConnect, setHasAttemptedConnect] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();
  
  // WebSocket connection for live streaming
  const { isConnected, connect: wsConnect, disconnect: wsDisconnect, resetIntentionalDisconnect: wsResetDisconnect, send: wsSend, error: wsError } = useWebSocket({
    url: "/ws/text-to-text/",
    onMessage: (data) => {
      if (data.type === 'start') {
        setIsStreaming(true);
        setStreamingContent("");
        // Add placeholder assistant message for streaming
        setMessages(prev => [...prev, {
          id: `streaming-${Date.now()}`,
          role: "assistant",
          content: "",
          timestamp: new Date()
        }]);
      } else if (data.type === 'chunk') {
        // Update streaming content and message simultaneously
        setStreamingContent(prev => {
          const newContent = prev + data.content;
          // Update the last message (assistant message) with streaming content
          setMessages(msgPrev => {
            const newMessages = [...msgPrev];
            const lastMessage = newMessages[newMessages.length - 1];
            if (lastMessage && lastMessage.role === "assistant" && lastMessage.id.startsWith('streaming-')) {
              lastMessage.content = newContent;
            }
            return newMessages;
          });
          return newContent;
        });
      } else if (data.type === 'done') {
        setIsStreaming(false);
        setIsLoading(false);
        if (data.full_response) {
          // Update the streaming message with final response
          setMessages(prev => {
            const newMessages = [...prev];
            const lastMessage = newMessages[newMessages.length - 1];
            if (lastMessage && lastMessage.role === "assistant" && lastMessage.id.startsWith('streaming-')) {
              lastMessage.content = data.full_response;
              lastMessage.id = Date.now().toString(); // Remove streaming prefix
            }
            return newMessages;
          });
          // Update messages history if provided
          if (data.messages && Array.isArray(data.messages)) {
            // Messages are already updated in the list above
          }
        }
        setStreamingContent("");
      } else if (data.type === 'error') {
        setIsStreaming(false);
        setIsLoading(false);
        // Remove the placeholder streaming message
        setMessages(prev => prev.filter(msg => !msg.id.startsWith('streaming-')));
        displayToast(data.message);
        setStreamingContent("");
      }
    },
    onError: () => {
      setIsStreaming(false);
      setIsLoading(false);
      setMessages(prev => prev.filter(msg => !msg.id.startsWith('streaming-')));
      // Only show toast if user has explicitly attempted to connect or after first attempt
      if (hasAttemptedConnect) {
        displayToast("WebSocket connection error");
      }
    },
    autoConnect: false,
  });
  
  // Connect WebSocket when live mode is enabled
  // Add a small delay to prevent immediate connection on page load
  useEffect(() => {
    if (useLiveMode && !isConnected && !hasAttemptedConnect) {
      // Delay connection attempt slightly to avoid showing error on initial page load
      const timer = setTimeout(() => {
        setHasAttemptedConnect(true);
        wsConnect();
      }, 100); // Small delay to allow page to fully render
      
      return () => clearTimeout(timer);
    }
  }, [useLiveMode, isConnected, wsConnect, hasAttemptedConnect]);

  const roleDescriptions: { [key: string]: string } = {
    general: "You are a helpful AI assistant in a live chat session. Provide clear, concise, and friendly responses.",
    teacher: "You are an educational teacher who explains concepts clearly and patiently.",
    doctor: "You are a medical professional providing health information. Always recommend consulting with a real doctor for serious issues.",
    lawyer: "You are a legal expert providing legal information. Always recommend consulting with a real lawyer for legal matters.",
    "customer-service": "You are a friendly and professional customer service representative.",
    "news-reporter": "You are a professional news reporter providing objective information.",
    storyteller: "You are an engaging storyteller who creates captivating narratives.",
    poet: "You are a creative poet who expresses ideas through verse.",
    comedian: "You are a funny comedian who makes people laugh with wit and humor.",
    "business-professional": "You are a business professional providing strategic advice.",
    "technical-expert": "You are a technical expert who explains complex topics clearly.",
    "casual-friend": "You are a casual and friendly companion for everyday conversation.",
  };

  // Load conversation from sessionStorage on mount
  useEffect(() => {
    const savedMessages = sessionStorage.getItem("liveTextSession_conversation");
    if (savedMessages) {
      try {
        const parsed = JSON.parse(savedMessages);
        setMessages(parsed.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        })));
      } catch (error) {
        console.error("Error loading conversation:", error);
      }
    }
  }, []);

  // Save conversation to sessionStorage whenever it changes
  useEffect(() => {
    if (messages.length > 0) {
      try {
        sessionStorage.setItem("liveTextSession_conversation", JSON.stringify(messages));
      } catch (error) {
        console.error("Failed to save conversation:", error);
      }
    }
  }, [messages]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      const timeout = setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
      return () => clearTimeout(timeout);
    }
  }, [messages.length]);

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading || isStreaming) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);
    
    // Build messages array for conversation history
    const conversationMessages = messages
      .filter(msg => !msg.id.startsWith('streaming-'))
      .map(msg => ({
        role: msg.role,
        content: msg.content
      }));

    if (useLiveMode && isConnected) {
      // Use WebSocket for live streaming
      setIsStreaming(true);
      const sent = wsSend({
        messages: [...conversationMessages, {role: "user", content: userMessage.content}],
        system_role: roleDescriptions[role],
      });
      
      if (!sent) {
        setError("Failed to send message. WebSocket not connected.");
        setIsLoading(false);
        setIsStreaming(false);
        // Fall back to REST API
        setUseLiveMode(false);
        // Continue to REST API fallback below
      } else {
        return; // Don't fall through to REST API
      }
    }
    
    // Use REST API as fallback
    if (!useLiveMode || !isConnected) {
      try {
        const response = await textToText({
          prompt: userMessage.content,
          system_role: roleDescriptions[role],
        });
        
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: response.response,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, aiMessage]);
      } catch (error: any) {
        console.error("Generation error:", error);
        displayToast(error.message || "Failed to generate response");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearConversation = () => {
    if (confirm("Are you sure you want to clear the conversation?")) {
      setMessages([]);
      sessionStorage.removeItem("liveTextSession_conversation");
    }
  };

  const handleRetryConnection = async () => {
    // Debounce: prevent multiple rapid retry attempts
    if (isRetrying) {
      return;
    }

    // Clear any existing timeout
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
    }

    setIsRetrying(true);
    
    try {
      displayToast("Retrying WebSocket connection...");
      
      // Reset the intentional disconnect flag first
      wsResetDisconnect();
      
      // Disconnect if connected
      if (isConnected) {
        wsDisconnect();
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
      // Reset the flag again after disconnect (in case disconnect was called)
      wsResetDisconnect();
      
      // Reset connection state
      setHasAttemptedConnect(false);
      
      // Small delay to ensure state is reset
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Connect again
      setHasAttemptedConnect(true);
      wsConnect();
      
      // Debounce: allow retry again after 2 seconds
      retryTimeoutRef.current = setTimeout(() => {
        setIsRetrying(false);
      }, 2000);
    } catch (error) {
      console.error("Retry connection error:", error);
      displayToast("Failed to retry connection");
      setIsRetrying(false);
    }
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, []);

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
      <div className="flex flex-col h-[calc(100vh-4rem)] max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h1 className="text-2xl font-bold">Live Text Session</h1>
            <p className="text-sm text-muted-foreground">
              Real-time text conversation with AI
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 text-sm">
              {useLiveMode ? (
                isConnected ? (
                  <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                    <Wifi className="h-4 w-4" />
                    Live
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
                    <WifiOff className="h-4 w-4" />
                    Offline
                  </span>
                )
              ) : (
                <span className="text-muted-foreground">Standard</span>
              )}
            </div>
            {useLiveMode && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleRetryConnection}
                disabled={isLoading || isStreaming || isRetrying}
                className="gap-2"
              >
                <RefreshCw className={`h-4 w-4 ${(isLoading || isStreaming || isRetrying) ? "animate-spin" : ""}`} />
                {isRetrying ? "Retrying..." : "Retry Connection"}
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSettings(!showSettings)}
              className="gap-2"
            >
              <Settings className="h-4 w-4" />
              Settings
            </Button>
            {messages.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearConversation}
                className="gap-2"
              >
                <Trash2 className="h-4 w-4" />
                Clear Chat
              </Button>
            )}
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="p-4 border-b bg-muted/50">
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium">AI Role:</label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger className="w-64">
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
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
              <div className="text-6xl">💬</div>
              <div>
                <h2 className="text-2xl font-semibold mb-2">Start a Conversation</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-w-2xl w-full">
                <Card className="cursor-pointer hover:bg-accent transition-colors" onClick={() => setInputText("Hello!")}>
                  <CardContent className="p-4">
                    <p className="text-sm">Hello!</p>
                  </CardContent>
                </Card>
                <Card className="cursor-pointer hover:bg-accent transition-colors" onClick={() => setInputText("How are you?")}>
                  <CardContent className="p-4">
                    <p className="text-sm">How are you?</p>
                  </CardContent>
                </Card>
                <Card className="cursor-pointer hover:bg-accent transition-colors" onClick={() => setInputText("Tell me something interesting")}>
                  <CardContent className="p-4">
                    <p className="text-sm">Tell me something interesting</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl p-4 ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    {message.role === "assistant" && (
                      <div className="flex items-center gap-2 mb-2">
                        <div className="h-6 w-6 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-xs font-bold">
                          AI
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {message.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                    )}
                    
                    <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                    
                    {message.role === "user" && (
                      <div className="flex justify-end mt-1">
                        <span className="text-xs opacity-70">
                          {message.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="max-w-[80%] rounded-2xl p-4 bg-muted">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="h-6 w-6 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-xs font-bold">
                        AI
                      </div>
                      <span className="text-xs text-muted-foreground">Typing...</span>
                    </div>
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t p-4 bg-background">
          <div className="flex items-end gap-2 max-w-4xl mx-auto">
            <Textarea
              placeholder="Type your message... (Press Enter to send, Shift+Enter for new line)"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyPress}
              className="min-h-[60px] max-h-[200px] resize-none"
              disabled={isLoading}
            />
            <Button
              onClick={handleSendMessage}
              disabled={isLoading || isStreaming || !inputText.trim()}
              size="icon"
              className="h-[60px] w-[60px] rounded-xl shrink-0"
            >
              {isLoading || isStreaming ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-2">
            💡 Conversation saved for this session only
          </p>
        </div>
      </div>

      <Toast show={showToast} message={toastMessage} onClose={hideToast} />
    </DashboardLayout>
  );
}

