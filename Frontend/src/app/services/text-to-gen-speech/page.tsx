"use client";

import { useState, useRef, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Send, Play, Pause, Download, Trash2, Settings } from "lucide-react";
import { Toast, useToast } from "@/components/ui/toast";
import { textToGenSpeech } from "@/lib/aiModulesApi";
import { useClientAuth } from "@/hooks/useClientAuth";
import { PLAYAI_VOICES, DEFAULT_VOICE } from "@/lib/voices";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  audioUrl?: string;
  timestamp: Date;
}

export default function TextToGenSpeechPage() {
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [role, setRole] = useState("general");
  const [language, setLanguage] = useState("english");
  const [voice, setVoice] = useState(DEFAULT_VOICE);
  const [isLoading, setIsLoading] = useState(false);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioRefs = useRef<{ [key: string]: HTMLAudioElement }>({});
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();

  const languages = {
    english: "English",
    spanish: "Spanish",
    french: "French",
    german: "German",
    hindi: "Hindi",
    chinese: "Chinese (Simplified)",
    japanese: "Japanese",
    arabic: "Arabic",
    portuguese: "Portuguese",
    russian: "Russian",
  };

  const getSystemRole = (role: string, lang: string) => {
    const languageName = languages[lang as keyof typeof languages] || "English";
    const roleDescriptions: { [key: string]: string } = {
      general: "You are a helpful assistant.",
      teacher: "You are an educational teacher who explains concepts clearly.",
      doctor: "You are a medical professional providing health information.",
      lawyer: "You are a legal expert providing legal information.",
      "customer-service": "You are a friendly customer service representative.",
      "news-reporter": "You are a professional news reporter.",
      storyteller: "You are an engaging storyteller.",
      poet: "You are a creative poet.",
      comedian: "You are a funny comedian.",
      "business-professional": "You are a business professional.",
      "technical-expert": "You are a technical expert.",
      "casual-friend": "You are a casual and friendly companion.",
    };
    return `${roleDescriptions[role]} Always respond in ${languageName}.`;
  };

  // Load conversation from sessionStorage on mount
  useEffect(() => {
    const savedMessages = sessionStorage.getItem("textToGenSpeech_conversation");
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

  // Save conversation to sessionStorage whenever it changes (exclude audio URLs to save space)
  useEffect(() => {
    if (messages.length > 0) {
      // Remove audio URLs before saving to avoid quota exceeded error
      const messagesWithoutAudio = messages.map(({ audioUrl, ...rest }) => rest);
      try {
        sessionStorage.setItem("textToGenSpeech_conversation", JSON.stringify(messagesWithoutAudio));
      } catch (error) {
        console.error("Failed to save conversation:", error);
        // If still exceeds quota, keep only last 50 messages
        const recentMessages = messagesWithoutAudio.slice(-50);
        try {
          sessionStorage.setItem("textToGenSpeech_conversation", JSON.stringify(recentMessages));
        } catch (err) {
          console.error("Failed to save even recent messages:", err);
        }
      }
    }
  }, [messages]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    try {
      const response = await textToGenSpeech({
        prompt: inputText,
        system_role: getSystemRole(role, language),
        voice: voice,
      });

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.generated_text,
        audioUrl: response.audio,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error: any) {
      console.error("Generation error:", error);
      displayToast(error.message || "Failed to generate response");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const togglePlayPause = (messageId: string, audioUrl: string) => {
    const audio = audioRefs.current[messageId];

    if (!audio) {
      const newAudio = new Audio(audioUrl);
      audioRefs.current[messageId] = newAudio;
      
      newAudio.onended = () => {
        setPlayingMessageId(null);
      };

      newAudio.play();
      setPlayingMessageId(messageId);
    } else {
      if (playingMessageId === messageId) {
        audio.pause();
        setPlayingMessageId(null);
      } else {
        audio.play();
        setPlayingMessageId(messageId);
      }
    }
  };

  const handleDownload = (audioUrl: string) => {
    const a = document.createElement("a");
    a.href = audioUrl;
    a.download = "ai-response.mp3";
    a.click();
    displayToast("Downloaded successfully!");
  };

  const clearConversation = () => {
    if (confirm("Are you sure you want to clear the conversation?")) {
      setMessages([]);
      sessionStorage.removeItem("textToGenSpeech_conversation");
      Object.values(audioRefs.current).forEach((audio) => audio.pause());
      audioRefs.current = {};
      setPlayingMessageId(null);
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
      <div className="flex flex-col h-[calc(100vh-4rem)] max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h1 className="text-2xl font-bold">AI Voice Chat</h1>
            <p className="text-sm text-muted-foreground">
              Chat with AI and hear responses
            </p>
          </div>
          <div className="flex items-center gap-2">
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
                Clear
              </Button>
            )}
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="p-4 border-b bg-muted/50">
            <div className="flex items-center gap-6 flex-wrap">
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
              
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium">Language:</label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger className="w-64">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="english">🇬🇧 English</SelectItem>
                    <SelectItem value="spanish">🇪🇸 Spanish</SelectItem>
                    <SelectItem value="french">🇫🇷 French</SelectItem>
                    <SelectItem value="german">🇩🇪 German</SelectItem>
                    <SelectItem value="hindi">🇮🇳 Hindi</SelectItem>
                    <SelectItem value="chinese">🇨🇳 Chinese (Simplified)</SelectItem>
                    <SelectItem value="japanese">🇯🇵 Japanese</SelectItem>
                    <SelectItem value="arabic">🇸🇦 Arabic</SelectItem>
                    <SelectItem value="portuguese">🇵🇹 Portuguese</SelectItem>
                    <SelectItem value="russian">🇷🇺 Russian</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-4">
                <label className="text-sm font-medium">Voice:</label>
                <Select value={voice} onValueChange={setVoice}>
                  <SelectTrigger className="w-64">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PLAYAI_VOICES.map((v) => (
                      <SelectItem key={v} value={v}>
                        {v.replace("-PlayAI", "")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
              <div className="text-6xl">🎙️</div>
              <div>
                <h2 className="text-2xl font-semibold mb-2">Start a Voice Conversation</h2>
                <p className="text-muted-foreground max-w-md">
                  Type a message below and AI will respond with both text and voice. Your conversation is saved for this session only.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-w-2xl w-full">
                <Card className="cursor-pointer hover:bg-accent transition-colors" onClick={() => setInputText("Tell me a joke")}>
                  <CardContent className="p-4">
                    <p className="text-sm">Tell me a joke</p>
                  </CardContent>
                </Card>
                <Card className="cursor-pointer hover:bg-accent transition-colors" onClick={() => setInputText("Explain quantum physics")}>
                  <CardContent className="p-4">
                    <p className="text-sm">Explain quantum physics</p>
                  </CardContent>
                </Card>
                <Card className="cursor-pointer hover:bg-accent transition-colors" onClick={() => setInputText("Tell me a story")}>
                  <CardContent className="p-4">
                    <p className="text-sm">Tell me a story</p>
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
                    
                    {message.role === "assistant" && message.audioUrl && (
                      <div className="mt-3 pt-3 border-t border-border/50 flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => togglePlayPause(message.id, message.audioUrl!)}
                          className="h-8 w-8 p-0"
                        >
                          {playingMessageId === message.id ? (
                            <Pause className="h-4 w-4" />
                          ) : (
                            <Play className="h-4 w-4" />
                          )}
                        </Button>
                        <div className="flex-1 h-1 bg-secondary rounded-full overflow-hidden">
                          <div className="h-full w-0 bg-primary rounded-full" />
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDownload(message.audioUrl!)}
                          className="h-8 w-8 p-0"
                        >
                          <Download className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                    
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
                      <span className="text-xs text-muted-foreground">Thinking...</span>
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
              disabled={isLoading || !inputText.trim()}
              size="icon"
              className="h-[60px] w-[60px] rounded-xl shrink-0"
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-2">
            💡 Text conversation saved for this session. Audio available until page refresh.
          </p>
        </div>
      </div>

      <Toast show={showToast} message={toastMessage} onClose={hideToast} />
    </DashboardLayout>
  );
}
