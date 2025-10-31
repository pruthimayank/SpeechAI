"use client";

import { useState, useRef, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Mic, Play, Pause, Volume2, Wifi, WifiOff, MessageSquare, User, Bot, Trash2, RefreshCw } from "lucide-react";
import { Toast, useToast } from "@/components/ui/toast";
import { useClientAuth } from "@/hooks/useClientAuth";
import { useWebSocket } from "@/hooks/useWebSocket";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface VoiceMessage {
  id: string;
  role: "user" | "assistant";
  audioUrl?: string;
  transcript?: string;
  generatedText?: string;
  timestamp: Date;
}

export default function LiveVoiceSessionPage() {
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [useLiveMode, setUseLiveMode] = useState(true);
  const [conversationMessages, setConversationMessages] = useState<VoiceMessage[]>([]);
  const [currentTranscript, setCurrentTranscript] = useState("");
  const [currentGeneratedText, setCurrentGeneratedText] = useState("");
  const [currentAudioUrl, setCurrentAudioUrl] = useState("");
  const [systemRole, setSystemRole] = useState("You are a helpful, friendly assistant. Respond naturally and conversationally.");
  const [voice, setVoice] = useState("Thunder-PlayAI");
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Array<{role: string, content: string}>>([]);
  const [hasAttemptedConnect, setHasAttemptedConnect] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRefsRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();
  
  // WebSocket connection for live speech-to-speech
  const { isConnected, connect: wsConnect, disconnect: wsDisconnect, resetIntentionalDisconnect: wsResetDisconnect, send: wsSend } = useWebSocket({
    url: "/ws/speech-to-speech/",
    onMessage: (data) => {
      if (data.type === 'start') {
        setIsProcessing(true);
        setCurrentTranscript("");
        setCurrentGeneratedText("");
        setCurrentAudioUrl("");
      } else if (data.type === 'transcript') {
        setCurrentTranscript(data.transcript);
      } else if (data.type === 'generated_text') {
        setCurrentGeneratedText(data.text);
      } else if (data.type === 'audio') {
        // Add user message with transcript
        if (currentTranscript) {
          const userMessage: VoiceMessage = {
            id: `user-${Date.now()}`,
            role: "user",
            transcript: currentTranscript,
            timestamp: new Date(),
          };
          setConversationMessages(prev => [...prev, userMessage]);
        }
        
        // Add assistant message with generated text and audio
        const assistantMessage: VoiceMessage = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          audioUrl: data.audio,
          transcript: data.transcript || currentTranscript,
          generatedText: data.generated_text || currentGeneratedText,
          timestamp: new Date(),
        };
        
        setConversationMessages(prev => [...prev, assistantMessage]);
        
        // Auto-play the response
        setTimeout(() => {
          const audioElement = audioRefsRef.current.get(assistantMessage.id);
          if (audioElement) {
            audioElement.load();
            audioElement.play().catch(err => console.error("Auto-play failed:", err));
            setPlayingMessageId(assistantMessage.id);
          }
        }, 100);
        
        // Update messages history if provided
        if (data.messages && Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
        
        // Reset current processing state
        setCurrentTranscript("");
        setCurrentGeneratedText("");
        setCurrentAudioUrl("");
      } else if (data.type === 'done') {
        setIsProcessing(false);
      } else if (data.type === 'error') {
        setIsProcessing(false);
        displayToast(data.message);
        setCurrentTranscript("");
        setCurrentGeneratedText("");
        setCurrentAudioUrl("");
      }
    },
    onError: () => {
      setIsProcessing(false);
      // Only show toast if user has explicitly attempted to connect or after first attempt
      if (hasAttemptedConnect) {
        displayToast("WebSocket connection error");
      }
    },
    autoConnect: false,
  });
  
  // Connect WebSocket when live mode is enabled
  useEffect(() => {
    if (useLiveMode && !isConnected && !hasAttemptedConnect) {
      // Small delay
      const timeout = setTimeout(() => {
        setHasAttemptedConnect(true);
        wsConnect();
      }, 1000);
      
      return () => clearTimeout(timeout);
    }
  }, [useLiveMode, isConnected, wsConnect, hasAttemptedConnect]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversationMessages]);

  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const clearConversation = () => {
    setConversationMessages([]);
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

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const audioChunks: Blob[] = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
        await handleVoiceInput(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
      setRecordingTime(0);

      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      console.error("Error starting recording:", error);
      displayToast("Failed to start recording. Please check microphone permissions.");
      // Cleanup on error
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
      if (mediaRecorderRef.current) {
        try {
          mediaRecorderRef.current.stop();
        } catch (e) {
          // Ignore errors during cleanup
        }
        mediaRecorderRef.current = null;
      }
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    }
  };

  const handleVoiceInput = async (audioBlob: Blob) => {
    setIsProcessing(true);
    setCurrentTranscript("");
    setCurrentGeneratedText("");
    setCurrentAudioUrl("");

    // Convert blob to base64
    const fileToBase64 = (blob: Blob): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1]; // Remove data:audio/...;base64, prefix
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    };

    if (useLiveMode && isConnected) {
      try {
        const audioBase64 = await fileToBase64(audioBlob);
        
        const sent = wsSend({
          type: 'audio',
          audio: audioBase64,
          system_role: systemRole,
          messages: messages || [],
          voice: voice,
        });
        
        if (!sent) {
          displayToast("Failed to send audio. WebSocket not connected.");
          setIsProcessing(false);
        }
        return;
      } catch (error: any) {
        console.error("Processing error:", error);
        displayToast(error.message || "Failed to process voice input");
        setIsProcessing(false);
        return;
      }
    }

    // Fallback: Show error if not using live mode
    displayToast("Live mode is required for voice sessions. Please ensure WebSocket is connected.");
    setIsProcessing(false);
  };

  const togglePlayPause = (messageId: string) => {
    const audioElement = audioRefsRef.current.get(messageId);
    if (!audioElement) return;
    
    if (playingMessageId === messageId) {
      audioElement.pause();
      setPlayingMessageId(null);
    } else {
      // Stop any currently playing audio
      audioRefsRef.current.forEach((audio, id) => {
        if (id !== messageId && !audio.paused) {
          audio.pause();
        }
      });
      audioElement.play();
      setPlayingMessageId(messageId);
    }
  };

  const setAudioRef = (messageId: string, audio: HTMLAudioElement | null) => {
    if (audio) {
      audioRefsRef.current.set(messageId, audio);
      
      // Add event listeners
      audio.addEventListener("play", () => setPlayingMessageId(messageId));
      audio.addEventListener("pause", () => {
        if (playingMessageId === messageId) {
          setPlayingMessageId(null);
        }
      });
      audio.addEventListener("ended", () => {
        if (playingMessageId === messageId) {
          setPlayingMessageId(null);
        }
      });
    } else {
      audioRefsRef.current.delete(messageId);
    }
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
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold mb-2">Live Voice Session</h1>
              <p className="text-muted-foreground">
                Speak naturally and have a voice conversation with AI.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {useLiveMode ? (
                isConnected ? (
                  <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                    <Wifi className="h-4 w-4" />
                    <span className="text-sm font-medium">Live Connected</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
                    <WifiOff className="h-4 w-4" />
                    <span className="text-sm font-medium">Offline</span>
                  </span>
                )
              ) : (
                <span className="text-muted-foreground text-sm">Standard Mode</span>
              )}
              {useLiveMode && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRetryConnection}
                  disabled={isProcessing || isRetrying}
                  className="gap-2"
                >
                  <RefreshCw className={`h-4 w-4 ${(isProcessing || isRetrying) ? "animate-spin" : ""}`} />
                  {isRetrying ? "Retrying..." : "Retry Connection"}
                </Button>
              )}
              {conversationMessages.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearConversation}
                  className="gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  Clear
                </Button>
              )}
            </div>
          </div>

          {/* System Role Input */}
          <Card className="mb-4">
            <CardContent className="pt-6 space-y-4">
              <div>
                <Label htmlFor="system-role" className="text-sm font-medium mb-2 block">
                  AI Personality / System Role
                </Label>
                <Input
                  id="system-role"
                  value={systemRole}
                  onChange={(e) => setSystemRole(e.target.value)}
                  placeholder="You are a helpful, friendly assistant..."
                  className="w-full"
                />
              </div>
              <div>
                <Label htmlFor="voice" className="text-sm font-medium mb-2 block">
                  Voice
                </Label>
                <Select value={voice} onValueChange={setVoice}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["Arista-PlayAI", "Atlas-PlayAI", "Basil-PlayAI", "Briggs-PlayAI", "Calum-PlayAI", "Celeste-PlayAI", "Cheyenne-PlayAI", "Chip-PlayAI", "Cillian-PlayAI", "Deedee-PlayAI", "Fritz-PlayAI", "Gail-PlayAI", "Indigo-PlayAI", "Mamaw-PlayAI", "Mason-PlayAI", "Mikail-PlayAI", "Mitch-PlayAI", "Quinn-PlayAI", "Thunder-PlayAI"].map((v) => (
                      <SelectItem key={v} value={v}>
                        {v.replace("-PlayAI", "")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column: Microphone Input */}
          <Card className="lg:h-[calc(100vh-250px)] flex flex-col">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Mic className="h-5 w-5" />
                Record Voice
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col items-center justify-center space-y-6">
              {/* Big Microphone Button */}
              <div className="relative">
                <button
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isProcessing || !isConnected}
                  className={`relative h-40 w-40 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isRecording
                      ? "bg-red-500 hover:bg-red-600 scale-110 shadow-2xl"
                      : "bg-primary hover:bg-primary/90 shadow-lg"
                  } ${isProcessing || !isConnected ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                >
                  <Mic className="h-20 w-20 text-white" />
                  
                  {isRecording && (
                    <>
                      {/* Pulsing Ring Animation */}
                      <span className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-75" />
                      <span className="absolute inset-0 rounded-full bg-red-500 animate-pulse" />
                    </>
                  )}
                </button>
              </div>

              {/* Status Text */}
              <div className="text-center space-y-2">
                {isRecording ? (
                  <>
                    <p className="text-xl font-bold text-red-500">Recording...</p>
                    <p className="text-3xl font-mono">{formatTime(recordingTime)}</p>
                    <p className="text-sm text-muted-foreground">Click mic to stop</p>
                  </>
                ) : isProcessing ? (
                  <>
                    <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
                    <p className="text-lg font-semibold">Processing...</p>
                    {currentGeneratedText && (
                      <div className="mt-2 p-2 bg-primary/10 rounded text-sm">
                        <p className="font-medium text-primary mb-1">SpeechAI Response:</p>
                        <p>{currentGeneratedText}</p>
                      </div>
                    )}
                  </>
                ) : !isConnected ? (
                  <>
                    <p className="text-lg font-semibold text-muted-foreground">Not Connected</p>
                    <p className="text-sm text-muted-foreground">Please wait for connection</p>
                  </>
                ) : (
                  <>
                    <p className="text-lg font-semibold">Ready to listen</p>
                    <p className="text-sm text-muted-foreground">Click microphone to speak</p>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Middle Column: Conversation History */}
          <Card className="lg:h-[calc(100vh-250px)] flex flex-col lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Conversation
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
              {conversationMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                  <div className="text-6xl opacity-30">🎤</div>
                  <p className="text-lg text-muted-foreground">No messages yet</p>
                  <p className="text-sm text-muted-foreground max-w-md">
                    Start speaking to begin your voice conversation with AI. Your speech will be transcribed, 
                    AI will generate a thoughtful response, and you'll hear it spoken back.
                  </p>
                </div>
              ) : (
                <>
                  {conversationMessages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      {message.role === "assistant" && (
                        <div className="flex-shrink-0">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold shadow-md">
                            <Bot className="h-5 w-5" />
                          </div>
                        </div>
                      )}
                      
                      <div className={`flex flex-col gap-2 max-w-[80%] ${message.role === "user" ? "items-end" : "items-start"}`}>
                        <div
                          className={`rounded-lg p-4 ${
                            message.role === "user"
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted"
                          }`}
                        >
                          {/* Transcript (user speech) */}
                          {message.transcript && (
                            <div className="mb-2">
                              {message.role === "user" && (
                                <>
                                  <p className="text-xs font-medium opacity-70 mb-1">
                                    You said:
                                  </p>
                                  <p className="text-sm">{message.transcript}</p>
                                </>
                              )}
                            </div>
                          )}

                          {/* Generated Text (AI response) */}
                          {message.generatedText && (
                            <div>
                              <p className="text-xs font-medium opacity-70 mb-1">AI Response:</p>
                              <p className="text-sm">{message.generatedText}</p>
                            </div>
                          )}
                          
                          {/* Audio Player for Assistant */}
                          {message.role === "assistant" && message.audioUrl && (
                            <div className="mt-3 flex items-center gap-2">
                              <audio
                                ref={(el) => setAudioRef(message.id, el)}
                                src={message.audioUrl}
                                className="hidden"
                              />
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => togglePlayPause(message.id)}
                                className="h-8 w-8 rounded-full p-0"
                              >
                                {playingMessageId === message.id ? (
                                  <Pause className="h-4 w-4" />
                                ) : (
                                  <Play className="h-4 w-4 ml-0.5" />
                                )}
                              </Button>
                              <Volume2 className="h-4 w-4 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">Voice Response</span>
                            </div>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {message.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                      
                      {message.role === "user" && (
                        <div className="flex-shrink-0">
                          <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center font-bold shadow-md">
                            <User className="h-5 w-5" />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  {isProcessing && (
                    <div className="flex gap-3 justify-start">
                      <div className="flex-shrink-0">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold shadow-md">
                          <Bot className="h-5 w-5" />
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <div className="rounded-lg p-4 bg-muted">
                          <Loader2 className="h-5 w-5 animate-spin text-primary" />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Toast show={showToast} message={toastMessage} onClose={hideToast} />
    </DashboardLayout>
  );
}

