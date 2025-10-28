"use client";

import { useState, useRef, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Mic, Play, Pause, Volume2 } from "lucide-react";
import { Toast, useToast } from "@/components/ui/toast";
import { useClientAuth } from "@/hooks/useClientAuth";

interface VoiceMessage {
  id: string;
  role: "user" | "assistant";
  audioUrl: string;
  transcript?: string;
  timestamp: Date;
}

export default function LiveVoiceSessionPage() {
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiResponse, setAiResponse] = useState<VoiceMessage | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();

  // Audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(audio.duration);
    const handleEnded = () => setIsPlaying(false);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
    };
  }, []);

  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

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
    setAiResponse(null);

    try {
      // TODO: Replace with actual API call
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Create demo audio response (using a base64 silent audio for demo)
      const demoAudioUrl = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
      
      const aiMessage: VoiceMessage = {
        id: Date.now().toString(),
        role: "assistant",
        audioUrl: demoAudioUrl,
        transcript: "This is a demo AI voice response. The actual API will be integrated later.",
        timestamp: new Date(),
      };

      setAiResponse(aiMessage);
      displayToast("AI response ready!");
    } catch (error: any) {
      console.error("Processing error:", error);
      displayToast(error.message || "Failed to process voice input");
    } finally {
      setIsProcessing(false);
    }
  };

  const togglePlayPause = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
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
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Live Voice Session</h1>
          <p className="text-muted-foreground">
            Click the microphone to speak, release to send. AI will respond with voice.
          </p>
        </div>

        {/* Main Content */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left Column: User Voice Input */}
          <Card className="h-[600px] flex flex-col">
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <Mic className="h-5 w-5" />
                Your Voice
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col items-center justify-center space-y-6">
              {/* Big Microphone Button */}
              <div className="relative">
                <button
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isProcessing}
                  className={`relative h-48 w-48 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isRecording
                      ? "bg-red-500 hover:bg-red-600 scale-110 shadow-2xl"
                      : "bg-primary hover:bg-primary/90 shadow-lg"
                  } ${isProcessing ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                >
                  <Mic className="h-24 w-24 text-white" />
                  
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
                    <p className="text-2xl font-bold text-red-500">Recording...</p>
                    <p className="text-4xl font-mono">{formatTime(recordingTime)}</p>
                    <p className="text-sm text-muted-foreground">Click mic again to stop</p>
                  </>
                ) : isProcessing ? (
                  <>
                    <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                    <p className="text-xl font-semibold">Processing your voice...</p>
                  </>
                ) : (
                  <>
                    <p className="text-xl font-semibold">Ready to listen</p>
                    <p className="text-sm text-muted-foreground">Click the microphone to start speaking</p>
                  </>
                )}
              </div>


            </CardContent>
          </Card>

          {/* Right Column: AI Voice Response */}
          <Card className="h-[600px] flex flex-col">
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <Volume2 className="h-5 w-5" />
                AI Response
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col items-center justify-center space-y-6">
              {!aiResponse ? (
                <div className="text-center space-y-4">
                  <div className="text-6xl opacity-50">🔊</div>
                  <p className="text-xl text-muted-foreground">
                    Waiting for your voice input...
                  </p>
                  <p className="text-sm text-muted-foreground max-w-md">
                    After you speak, AI will generate a voice response that you can play here.
                  </p>
                </div>
              ) : (
                <div className="w-full max-w-md space-y-6">
                  {/* AI Avatar */}
                  <div className="flex justify-center">
                    <div className={`h-32 w-32 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white shadow-xl ${
                      isPlaying ? "animate-pulse" : ""
                    }`}>
                      <span className="text-5xl font-bold">AI</span>
                    </div>
                  </div>

                  {/* Transcript */}
                  {aiResponse.transcript && (
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-sm text-center">{aiResponse.transcript}</p>
                    </div>
                  )}

                  {/* Audio Player */}
                  <div className="space-y-3">
                    <audio ref={audioRef} src={aiResponse.audioUrl} className="hidden" />
                    
                    {/* Play/Pause Button */}
                    <div className="flex justify-center">
                      <Button
                        size="lg"
                        onClick={togglePlayPause}
                        className="h-16 w-16 rounded-full bg-primary hover:bg-primary/90 text-white"
                      >
                        {isPlaying ? (
                          <Pause className="h-8 w-8 text-white" />
                        ) : (
                          <Play className="h-8 w-8 text-white ml-1" />
                        )}
                      </Button>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-primary h-full transition-all duration-100"
                          style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Timestamp */}
                  <p className="text-xs text-muted-foreground text-center">
                    Response received at {aiResponse.timestamp.toLocaleTimeString()}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Toast show={showToast} message={toastMessage} onClose={hideToast} />
    </DashboardLayout>
  );
}

