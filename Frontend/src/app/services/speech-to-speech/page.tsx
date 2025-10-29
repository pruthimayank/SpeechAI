"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Play, Pause, Download, FileAudio, Sparkles, RefreshCw, Mic, Loader2, Wifi, WifiOff } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { Slider } from "@/components/ui/slider";
import { Toast, useToast } from "@/components/ui/toast";
import { speechToGenSpeech } from "@/lib/aiModulesApi";
import { useClientAuth } from "@/hooks/useClientAuth";
import { useWebSocket } from "@/hooks/useWebSocket";
import { PLAYAI_VOICES, DEFAULT_VOICE } from "@/lib/voices";

export default function SpeechToSpeechPage() {
  // Authentication
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [transformedAudioUrl, setTransformedAudioUrl] = useState("");
  const [targetVoice, setTargetVoice] = useState("same");
  const [language, setLanguage] = useState("auto");
  const [role, setRole] = useState("general");
  const [preserveEmotion, setPreserveEmotion] = useState(false);
  const [adjustSpeed, setAdjustSpeed] = useState(false);
  const [pitch, setPitch] = useState<number[]>([0]);
  const [loudness, setLoudness] = useState<number[]>([100]);
  const [speed, setSpeed] = useState<number[]>([1]);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showVoiceUpload, setShowVoiceUpload] = useState(false);
  const [customVoiceName, setCustomVoiceName] = useState("");
  const [customVoiceFile, setCustomVoiceFile] = useState<File | null>(null);
  const [savedCustomVoices, setSavedCustomVoices] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [sourceAudioUrl, setSourceAudioUrl] = useState<string>("");
  const [isSourcePlaying, setIsSourcePlaying] = useState(false);
  const [sourceCurrentTime, setSourceCurrentTime] = useState(0);
  const [sourceDuration, setSourceDuration] = useState(0);
  const [transformedCurrentTime, setTransformedCurrentTime] = useState(0);
  const [transformedDuration, setTransformedDuration] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [useLiveMode, setUseLiveMode] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const [messages, setMessages] = useState<Array<{role: string, content: string}>>([]); // Conversation history
  const [hasAttemptedConnect, setHasAttemptedConnect] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const sourceAudioRef = useRef<HTMLAudioElement>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();
  
  // WebSocket connection for speech-to-speech
  const { isConnected, connect: wsConnect, send: wsSend } = useWebSocket({
    url: "/ws/speech-to-speech/",
    onMessage: (data) => {
      if (data.type === 'start') {
        setIsStreaming(true);
        setTranscript("");
        setTransformedAudioUrl("");
      } else if (data.type === 'transcript') {
        setTranscript(data.transcript);
      } else if (data.type === 'audio') {
        setTransformedAudioUrl(data.audio);
        if (data.transcript) {
          setTranscript(data.transcript);
        }
        // Update messages history if provided
        if (data.messages && Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      } else if (data.type === 'done') {
        setIsStreaming(false);
        setIsLoading(false);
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
      // Only show error toast if connection was attempted (not on initial page load)
      if (hasAttemptedConnect) {
        displayToast("WebSocket connection error");
      }
    },
    autoConnect: false,
  });
  
  // Connect WebSocket when live mode is enabled
  useEffect(() => {
    if (useLiveMode && !isConnected && !hasAttemptedConnect) {
      setHasAttemptedConnect(true);
      wsConnect();
    }
  }, [useLiveMode, isConnected, wsConnect, hasAttemptedConnect]);

  useEffect(() => {
    // Load saved custom voices from localStorage
    const savedVoices = localStorage.getItem("customVoices");
    if (savedVoices) {
      setSavedCustomVoices(JSON.parse(savedVoices));
    }
  }, []);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setSourceFile(file);
      // Create URL for audio playback
      const url = URL.createObjectURL(file);
      setSourceAudioUrl(url);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "audio/*": [".mp3", ".wav", ".m4a", ".flac"],
    },
    maxSize: 200 * 1024 * 1024,
    multiple: false,
  });

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };
  
  const handleTransform = async () => {
    if (!sourceFile) return;

    setIsLoading(true);
    setError("");
    setTransformedAudioUrl("");
    setTranscript("");
    
    // Convert file to base64 for WebSocket
    const fileToBase64 = (file: File): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1]; // Remove data:audio/...;base64, prefix
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    };
    
    if (useLiveMode) {
      // Try to connect if not connected
      if (!isConnected) {
        wsConnect();
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
      if (isConnected) {
        try {
          // Convert file to base64
          const audioBase64 = await fileToBase64(sourceFile);
          
          // Get system role based on selected role
          const getSystemRole = (role: string) => {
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
            return roleDescriptions[role] || roleDescriptions.general;
          };

          // Determine voice - use targetVoice if not "same", otherwise default to Thunder-PlayAI
          const selectedVoice = targetVoice !== "same" ? targetVoice : DEFAULT_VOICE;

          // Send via WebSocket with message history
          const sent = wsSend({
            type: 'audio',
            audio: audioBase64,
            system_role: getSystemRole(role),
            messages: messages || [], // Include conversation history if available
            voice: selectedVoice,
          });
          
          if (!sent) {
            setError("Failed to send audio. WebSocket not connected.");
            setIsLoading(false);
          }
          return; // Don't fall through to REST API
        } catch (error: any) {
          setError(error.message || "Failed to process audio");
          setIsLoading(false);
          return;
        }
      } else {
        // Connection failed, fall back
        setError("WebSocket connection failed. Falling back to REST API.");
        setUseLiveMode(false);
      }
    }
    
    // Use REST API as fallback
    if (!useLiveMode || !isConnected) {
      try {
        // Get system role based on selected role
        const getSystemRole = (role: string) => {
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
          return roleDescriptions[role] || roleDescriptions.general;
        };

        // Determine voice - use targetVoice if not "same", otherwise default to Thunder-PlayAI
        const selectedVoice = targetVoice !== "same" ? targetVoice : DEFAULT_VOICE;
        
        const response = await speechToGenSpeech(sourceFile, getSystemRole(role), selectedVoice);
        setTransformedAudioUrl(response.audio);
        setIsLoading(false);
      } catch (error: any) {
        console.error("Transformation error:", error);
        setError(error.message || "Unable to transform speech. Please try again.");
        setTransformedAudioUrl("");
        setIsLoading(false);
      }
    }
  };

  const handleDownload = () => {
    if (transformedAudioUrl) {
      const a = document.createElement("a");
      a.href = transformedAudioUrl;
      a.download = "transformed-audio.mp3";
      a.click();
      displayToast("Downloaded successfully!");
    }
  };

  const handleCustomVoiceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCustomVoiceFile(e.target.files[0]);
    }
  };

  const handleSaveCustomVoice = () => {
    if (!customVoiceFile || !customVoiceName.trim()) {
      alert("Please provide a name and upload an audio file");
      return;
    }

    const newVoice = {
      id: `custom_${Date.now()}`,
      name: customVoiceName,
      file: customVoiceFile.name,
      createdAt: new Date().toISOString(),
      previewUrl: URL.createObjectURL(customVoiceFile),
    };

    const updatedVoices = [...savedCustomVoices, newVoice];
    setSavedCustomVoices(updatedVoices);
    localStorage.setItem("customVoices", JSON.stringify(updatedVoices));

    setCustomVoiceName("");
    setCustomVoiceFile(null);
    setShowVoiceUpload(false);
    alert("Custom voice saved successfully!");
  };

  const handleDeleteCustomVoice = (voiceId: string) => {
    const updatedVoices = savedCustomVoices.filter((v) => v.id !== voiceId);
    setSavedCustomVoices(updatedVoices);
    localStorage.setItem("customVoices", JSON.stringify(updatedVoices));
    
    if (targetVoice === voiceId) {
      setTargetVoice(DEFAULT_VOICE);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/wav" });
        const file = new File([blob], `recording_${Date.now()}.wav`, { type: "audio/wav" });
        setSourceFile(file);
        // Create URL for audio playback
        const url = URL.createObjectURL(blob);
        setSourceAudioUrl(url);
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      setRecordingTime(0);
      
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      console.error("Error accessing microphone:", error);
      setError("Unable to access microphone. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
      setIsRecording(false);
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
    }
  };

  const formatRecordingTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatTime = (seconds: number) => {
    if (!isFinite(seconds) || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const toggleSourcePlayPause = () => {
    if (sourceAudioRef.current) {
      if (isSourcePlaying) {
        sourceAudioRef.current.pause();
      } else {
        sourceAudioRef.current.play();
      }
      setIsSourcePlaying(!isSourcePlaying);
    }
  };

  // Audio event listeners for source audio
  useEffect(() => {
    const audio = sourceAudioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setSourceCurrentTime(audio.currentTime);
    };

    const handleLoadedMetadata = () => {
      setSourceDuration(audio.duration);
    };

    const handleEnded = () => {
      setIsSourcePlaying(false);
      setSourceCurrentTime(0);
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [sourceAudioUrl]);

  // Audio event listeners for transformed audio
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setTransformedCurrentTime(audio.currentTime);
    };

    const handleLoadedMetadata = () => {
      setTransformedDuration(audio.duration);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setTransformedCurrentTime(0);
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [transformedAudioUrl]);

  // Use PlayAI voices from constants, with "same" option for preserving original voice
  const playAiVoices = PLAYAI_VOICES.map((v) => ({
    id: v,
    name: v.replace("-PlayAI", ""),
  }));

  const allVoices = [
    ...playAiVoices,
    ...savedCustomVoices.map((v) => ({
      id: v.id,
      name: `${v.name} (Custom)`,
    })),
  ];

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
          <h1 className="text-3xl font-bold">Speech-to-Speech</h1>
          <p className="text-muted-foreground mt-1">
            Transform voices while preserving the original message
          </p>
        </div>

        {/* Voice Transformation Settings - Side by Side Layout */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left: Source Audio & Recording */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg"> Source Audio</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Source Audio Upload */}
              <div className="space-y-2">
                <Label>Upload Audio File</Label>
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                    isDragActive
                      ? "border-primary bg-primary/5"
                      : "border-muted-foreground/25 hover:border-primary/50"
                  }`}
                >
                  <input {...getInputProps()} />
                  <FileAudio className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
                  {sourceFile ? (
                    <>
                      <p className="text-sm font-medium">{sourceFile.name}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {(sourceFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-medium">Drag & drop audio file</p>
                      <p className="text-xs text-muted-foreground mt-1">or click to browse</p>
                    </>
                  )}
                </div>
                
                {/* Record Audio Button */}
                <div className="flex justify-center">
                  <Button
                    type="button"
                    variant={isRecording ? "destructive" : "outline"}
                    size="sm"
                    onClick={isRecording ? stopRecording : startRecording}
                    className="gap-2"
                  >
                    <Mic className="h-4 w-4" />
                    {isRecording ? `Stop Recording (${formatRecordingTime(recordingTime)})` : "Record Audio"}
                  </Button>
                </div>
              </div>

              <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
                <p className="text-sm text-muted-foreground">
                  <strong>💡 Tip:</strong> Upload clear audio or record your voice for best transformation results.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Right: Target Voice & Transformation Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Transformation Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Target Voice */}
              <div className="space-y-2">
                <Label>Target Voice</Label>
                <Select value={targetVoice} onValueChange={setTargetVoice}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="same">Same as Source</SelectItem>
                    {allVoices.map((voice) => (
                      <SelectItem key={voice.id} value={voice.id}>
                        {voice.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Language */}
              <div className="space-y-2">
                <Label>Language</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto-detect</SelectItem>
                    <SelectItem value="english">English</SelectItem>
                    <SelectItem value="spanish">Spanish</SelectItem>
                    <SelectItem value="french">French</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Pitch */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label>Pitch</Label>
                  <span className="text-sm text-muted-foreground">{pitch[0] > 0 ? '+' : ''}{pitch[0]}</span>
                </div>
                <Slider
                  value={pitch}
                  onValueChange={setPitch}
                  min={-10}
                  max={10}
                  step={1}
                  className="w-full"
                />
              </div>

              {/* Loudness */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label>Loudness</Label>
                  <span className="text-sm text-muted-foreground">{loudness[0]}%</span>
                </div>
                <Slider
                  value={loudness}
                  onValueChange={setLoudness}
                  min={0}
                  max={200}
                  step={10}
                  className="w-full"
                />
              </div>

              {/* Speed */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label>Speed</Label>
                  <span className="text-sm text-muted-foreground">{speed[0]}x</span>
                </div>
                <Slider
                  value={speed}
                  onValueChange={setSpeed}
                  min={0.5}
                  max={2}
                  step={0.1}
                  className="w-full"
                />
              </div>
              
              <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900">
                <p className="text-sm text-muted-foreground">
                  <strong>💡 Tip:</strong> Adjust pitch, loudness, and speed to fine-tune the transformed voice.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/50 rounded-md">
            {error}
          </div>
        )}

        {/* Transform Button */}
        {sourceFile && (
          <div className="flex justify-end">
            <Button
              onClick={handleTransform}
              disabled={isLoading}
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
                  Process Voice Conversion
                </>
              )}
            </Button>
          </div>
        )}

        {/* Source Audio Player */}
        {sourceFile && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">📤 Source Audio</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={toggleSourcePlayPause}
                >
                  {isSourcePlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </Button>
                <div className="flex-1">
                  <p className="text-sm font-medium mb-2">{sourceFile.name}</p>
                  <div className="h-2 bg-secondary rounded-full">
                    <div 
                      className="h-full bg-primary rounded-full transition-all duration-100" 
                      style={{ width: `${sourceDuration > 0 ? (sourceCurrentTime / sourceDuration) * 100 : 0}%` }}
                    />
                  </div>
                </div>
                <span className="text-sm text-muted-foreground">
                  {formatTime(sourceCurrentTime)} / {formatTime(sourceDuration)}
                </span>
              </div>
              <audio ref={sourceAudioRef} src={sourceAudioUrl} className="hidden" />
            </CardContent>
          </Card>
        )}

        {/* Transformed Audio */}
        {transformedAudioUrl && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Transformed Audio</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={togglePlayPause}
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </Button>
                  <div className="flex-1">
                    <p className="text-sm font-medium mb-2">
                      {sourceFile?.name.replace(/\.[^/.]+$/, "")}_transformed.mp3
                    </p>
                    <div className="h-2 bg-secondary rounded-full">
                      <div 
                        className="h-full bg-primary rounded-full transition-all duration-100" 
                        style={{ width: `${transformedDuration > 0 ? (transformedCurrentTime / transformedDuration) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {formatTime(transformedCurrentTime)} / {formatTime(transformedDuration)}
                  </span>
                </div>
                <audio ref={audioRef} src={transformedAudioUrl} className="hidden" />
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleDownload} className="gap-2">
                    <Download className="h-4 w-4" />
                    Download
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Custom Voice Upload */}
        {showVoiceUpload && (
          <Card className="border-purple-200 dark:border-purple-900 bg-purple-50 dark:bg-purple-950/20">
            <CardHeader>
              <CardTitle className="text-lg">Upload Custom Voice Sample</CardTitle>
              <CardDescription>
                Upload a 30-60 second audio sample to clone a voice for transformation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="voiceName">Voice Name</Label>
                <Input
                  id="voiceName"
                  placeholder="e.g., My Voice, Client's Voice"
                  value={customVoiceName}
                  onChange={(e) => setCustomVoiceName(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="voiceFile">Audio Sample (30-60 seconds)</Label>
                <Input
                  id="voiceFile"
                  type="file"
                  accept="audio/*"
                  onChange={handleCustomVoiceUpload}
                />
                {customVoiceFile && (
                  <p className="text-sm text-muted-foreground">
                    Selected: {customVoiceFile.name} ({(customVoiceFile.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                )}
              </div>

              <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900">
                <p className="text-sm">
                  <strong>Tips for best results:</strong>
                </p>
                <ul className="text-xs mt-2 space-y-1 ml-4">
                  <li>• Use clear, high-quality audio</li>
                  <li>• 30-60 seconds of speech works best</li>
                  <li>• Avoid background noise</li>
                  <li>• Natural speaking pace is ideal</li>
                </ul>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleSaveCustomVoice} className="flex-1">
                  Save Custom Voice
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowVoiceUpload(false);
                    setCustomVoiceName("");
                    setCustomVoiceFile(null);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Saved Custom Voices */}
        {savedCustomVoices.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">🎨 Your Custom Voices</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-2">
                {savedCustomVoices.map((voice) => (
                  <div
                    key={voice.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                        <Mic className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium">{voice.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Created {new Date(voice.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setTargetVoice(voice.id)}
                      >
                        Use
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => {
                          if (confirm(`Delete "${voice.name}"?`)) {
                            handleDeleteCustomVoice(voice.id);
                          }
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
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

