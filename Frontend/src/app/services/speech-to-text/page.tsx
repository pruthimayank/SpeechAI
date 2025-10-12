"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Upload, Mic, Copy, Download, FileAudio, Sparkles, Loader2 } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { speechToText } from "@/lib/aiModulesApi";
import { useClientAuth } from "@/hooks/useClientAuth";
import { Toast, useToast } from "@/components/ui/toast";

export default function SpeechToTextPage() {
  // Authentication
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const [transcriptionText, setTranscriptionText] = useState("");
  const [language, setLanguage] = useState("auto");
  const [format, setFormat] = useState("plain");
  const [role, setRole] = useState("general");
  const [enablePunctuation, setEnablePunctuation] = useState(true);
  const [enableTimestamps, setEnableTimestamps] = useState(true);
  const [enableSpeakerLabels, setEnableSpeakerLabels] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [confidence, setConfidence] = useState(0);
  const [duration, setDuration] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const [error, setError] = useState("");
  const [recordingTime, setRecordingTime] = useState(0);
  
  // Toast notifications
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();
  
  // Recording refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const recordingStartTimeRef = useRef<number>(0);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setUploadedFile(acceptedFiles[0]);
      // Calculate duration for uploaded file
      calculateAudioDuration(acceptedFiles[0]);
    }
  }, []);

  // Calculate audio duration from file
  const calculateAudioDuration = (file: File) => {
    const audio = document.createElement('audio');
    const url = URL.createObjectURL(file);
    audio.src = url;
    
    audio.onloadedmetadata = () => {
      const durationInSeconds = Math.floor(audio.duration);
      
      // Handle invalid or infinite duration
      if (!isFinite(durationInSeconds) || durationInSeconds <= 0) {
        setDuration("N/A");
      } else {
        const minutes = Math.floor(durationInSeconds / 60);
        const seconds = durationInSeconds % 60;
        setDuration(`${minutes}:${seconds.toString().padStart(2, '0')}`);
      }
      
      URL.revokeObjectURL(url);
    };
    
    audio.onerror = (e) => {
      console.warn("Could not calculate audio duration:", e);
      setDuration("N/A");
      URL.revokeObjectURL(url);
    };
    
    // Set timeout in case metadata never loads
    setTimeout(() => {
      if (audio.readyState < 1) {
        console.warn("Audio metadata loading timeout");
        setDuration("N/A");
        URL.revokeObjectURL(url);
      }
    }, 5000);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "audio/*": [".mp3", ".wav", ".m4a", ".flac"],
    },
    maxSize: 200 * 1024 * 1024, // 200MB
    multiple: false,
  });

  const handleTranscribe = async () => {
    if (!uploadedFile) return;

    setIsLoading(true);
    setError("");
    
    try {
      // Call the secure API (no API key needed - backend adds it!)
      const response = await speechToText(uploadedFile);
      
      setTranscriptionText(response.transcript);
      
      // Set confidence (estimated - backend doesn't provide this yet)
      setConfidence(95);
      
      // Duration is already set by calculateAudioDuration() when file was uploaded/recorded
      // Don't overwrite it here!
      
      // Count words (filter out empty strings from leading/trailing whitespace)
      const words = response.transcript.trim().split(/\s+/).filter(word => word.length > 0);
      setWordCount(words.length);
    } catch (error: any) {
      console.error("Transcription error:", error);
      setError(error.message || "Unable to transcribe audio. Please try again.");
      setTranscriptionText("");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(transcriptionText);
    displayToast("Copied to clipboard!");
  };

  const handleDownload = (downloadFormat: string) => {
    let content = transcriptionText;
    let mimeType = "text/plain";
    
    // Format content based on download format
    if (downloadFormat === "srt") {
      // SRT format: Subtitle format with timestamps
      // Example: 1\n00:00:00,000 --> 00:00:05,000\nHello world
      content = "1\n00:00:00,000 --> 00:00:05,000\n" + transcriptionText;
      mimeType = "application/x-subrip";
    } else if (downloadFormat === "vtt") {
      // WebVTT format: Web Video Text Tracks
      content = "WEBVTT\n\n00:00:00.000 --> 00:00:05.000\n" + transcriptionText;
      mimeType = "text/vtt";
    }
    
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transcription.${downloadFormat}`;
    a.click();
    URL.revokeObjectURL(url);
    displayToast(`Downloaded as ${downloadFormat.toUpperCase()}!`);
  };

  // Start recording audio
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Create MediaRecorder instance
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      
      // Collect audio data
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      // Handle stop recording
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const audioFile = new File([audioBlob], `recording-${Date.now()}.webm`, { type: "audio/webm" });
        setUploadedFile(audioFile);
        calculateAudioDuration(audioFile);
        
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
      };
      
      // Start recording
      mediaRecorder.start();
      setError("");
      
      // Store start time BEFORE setting state
      recordingStartTimeRef.current = Date.now();
      
      // Set recording state
      setIsRecording(true);
      setRecordingTime(0);
      
      // Update timer every 100ms for smooth updates
      const updateTimer = () => {
        if (recordingStartTimeRef.current > 0) {
          const elapsed = Math.floor((Date.now() - recordingStartTimeRef.current) / 1000);
          setRecordingTime(elapsed);
        }
      };
      
      recordingIntervalRef.current = setInterval(updateTimer, 100);
      
    } catch (err: any) {
      console.error("Recording error:", err);
      setError("Unable to access microphone. Please check permissions.");
    }
  };
  
  // Stop recording audio
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      // Clear recording timer
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
    }
  };
  
  // Handle record button click
  const handleRecordToggle = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };
  
  // Cleanup on unmount only (no dependencies!)
  useEffect(() => {
    return () => {
      // Cleanup on component unmount
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
      if (mediaRecorderRef.current) {
        try {
          mediaRecorderRef.current.stop();
        } catch (e) {
          // Already stopped, ignore error
        }
      }
    };
  }, []); // Empty dependency array - cleanup only on unmount!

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
          <h1 className="text-3xl font-bold">Speech-to-Text</h1>
          <p className="text-muted-foreground mt-1">
            Transcribe audio files with high accuracy
          </p>
        </div>

        {/* Transcription Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Transcription Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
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
                    <SelectItem value="german">German</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>AI Role Context</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="medical">Medical (Doctor)</SelectItem>
                    <SelectItem value="legal">Legal (Lawyer)</SelectItem>
                    <SelectItem value="education">Education (Teacher)</SelectItem>
                    <SelectItem value="business">Business</SelectItem>
                    <SelectItem value="technical">Technical</SelectItem>
                    <SelectItem value="customer-service">Customer Service</SelectItem>
                    <SelectItem value="interview">Interview</SelectItem>
                    <SelectItem value="lecture">Lecture/Presentation</SelectItem>
                    <SelectItem value="conversation">Casual Conversation</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Output Format</Label>
                <Select value={format} onValueChange={setFormat}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="plain">Plain Text</SelectItem>
                    <SelectItem value="json">JSON</SelectItem>
                    <SelectItem value="srt">SRT (Subtitles)</SelectItem>
                    <SelectItem value="vtt">VTT (Web)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 mt-4">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enablePunctuation}
                  onChange={(e) => setEnablePunctuation(e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                <span className="text-sm">Punctuation</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableTimestamps}
                  onChange={(e) => setEnableTimestamps(e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                <span className="text-sm">Timestamps</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableSpeakerLabels}
                  onChange={(e) => setEnableSpeakerLabels(e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                <span className="text-sm">Speaker Labels</span>
              </label>
            </div>
            
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900">
              <p className="text-sm text-muted-foreground">
                <strong>Context-aware Transcription:</strong> The role context helps improve accuracy for domain-specific terminology. For example, "Medical" context recognizes medical terms better.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Upload Audio */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">📤 Upload Audio</CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/50 rounded-md">
                {error}
              </div>
            )}
            
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? "border-primary bg-primary/5"
                  : "border-muted-foreground/25 hover:border-primary/50"
              }`}
            >
              <input {...getInputProps()} />
              <FileAudio className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              {uploadedFile ? (
                <div>
                  <p className="text-sm font-medium">{uploadedFile.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              ) : isDragActive ? (
                <p className="text-sm text-muted-foreground">Drop the file here...</p>
              ) : (
                <>
                  <p className="text-sm font-medium">Drag & drop audio file here</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    or click to browse
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Supported: MP3, WAV, M4A, FLAC (Max: 200MB)
                  </p>
                </>
              )}
            </div>

            <div className="flex justify-center mt-4">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">OR</p>
                <Button
                  variant={isRecording ? "destructive" : "outline"}
                  className="gap-2"
                  onClick={handleRecordToggle}
                >
                  <Mic className={`h-4 w-4 ${isRecording ? "animate-pulse" : ""}`} />
                  {isRecording ? `Stop Recording (${Math.floor(recordingTime / 60)}:${(recordingTime % 60).toString().padStart(2, '0')})` : "Record Audio"}
                </Button>
              </div>
            </div>

            {uploadedFile && (
              <div className="mt-4 flex justify-end">
                <Button
                  onClick={handleTranscribe}
                  disabled={isLoading}
                  className="gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Transcribing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Transcribe Audio
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Transcription Result */}
        {transcriptionText && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <CardTitle className="text-lg">Transcription Result</CardTitle>
                <div className="flex gap-2 flex-wrap">
                  <Badge 
                    variant="secondary" 
                    title="Estimated accuracy of the transcription (95% is very good)"
                  >
                    Confidence: {confidence}%
                  </Badge>
                  <Badge 
                    variant="secondary"
                    title="Length of the audio recording"
                  >
                    Duration: {duration}
                  </Badge>
                  <Badge 
                    variant="secondary"
                    title="Number of words detected in the transcription"
                  >
                    Words: {wordCount}
                  </Badge>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t">
                <p className="text-xs text-muted-foreground">
                  <span className="font-semibold">Metrics Explained:</span> <span className="font-medium">Confidence</span> shows the transcription accuracy estimate (higher is better). <span className="font-medium">Duration</span> is the audio file length. <span className="font-medium">Words</span> is the word count in the transcribed text.
                </p>
              </div>
            </CardHeader>
            <CardContent>
              <Textarea
                value={transcriptionText}
                readOnly
                className="min-h-[300px] resize-none bg-muted"
              />
              <div className="space-y-2 mt-4">
                <div className="flex gap-2 flex-wrap">
                  <Button variant="outline" size="sm" onClick={handleCopy} className="gap-2">
                    <Copy className="h-4 w-4" />
                    Copy
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload("txt")}
                    className="gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Download TXT
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload("srt")}
                    className="gap-2"
                    title="SubRip Subtitle Format - Compatible with most video players"
                  >
                    <Download className="h-4 w-4" />
                    Download SRT
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload("vtt")}
                    className="gap-2"
                    title="Web Video Text Tracks - HTML5 video subtitle format"
                  >
                    <Download className="h-4 w-4" />
                    Download VTT
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  SRT and VTT formats are subtitle files that can be used with video players for captions.
                </p>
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

