"use client";

import { useState, useRef, useCallback } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Sparkles, FileAudio, Mic, Copy, Download } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { Toast, useToast } from "@/components/ui/toast";
import { speechToGenText } from "@/lib/aiModulesApi";
import { useClientAuth } from "@/hooks/useClientAuth";

export default function SpeechToGenTextPage() {
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [role, setRole] = useState("general");
  const [language, setLanguage] = useState("english");
  const [generatedText, setGeneratedText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [error, setError] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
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

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setUploadedFile(acceptedFiles[0]);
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
        setUploadedFile(file);
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setRecordingTime(0);
      setError("");

      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err: any) {
      console.error("Recording error:", err);
      setError("Unable to access microphone. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
    }
  };

  const handleGenerate = async () => {
    if (!uploadedFile) {
      setError("Please upload or record audio first");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await speechToGenText(
        uploadedFile,
        getSystemRole(role, language)
      );

      setGeneratedText(response.response);
    } catch (error: any) {
      console.error("Generation error:", error);
      setError(error.message || "Unable to generate text. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedText);
      displayToast("Copied to clipboard!");
    } catch (err) {
      console.error("Failed to copy:", err);
      displayToast("Failed to copy text");
    }
  };

  const handleDownload = () => {
    const blob = new Blob([generatedText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ai-response.txt";
    a.click();
    URL.revokeObjectURL(url);
    displayToast("Downloaded successfully!");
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
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Speech to GenText</h1>
          <p className="text-muted-foreground mt-1">
            Speak to AI and get intelligent text responses
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Upload Audio */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Upload Audio</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/50 rounded-md">
                  {error}
                </div>
              )}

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
                    <p className="text-sm text-muted-foreground mt-1">or click to browse</p>
                  </>
                )}
              </div>

              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">OR</p>
                <Button
                  variant={isRecording ? "destructive" : "outline"}
                  className="gap-2 w-full"
                  onClick={isRecording ? stopRecording : startRecording}
                >
                  <Mic className={`h-4 w-4 ${isRecording ? "animate-pulse" : ""}`} />
                  {isRecording
                    ? `Stop Recording (${Math.floor(recordingTime / 60)}:${(recordingTime % 60)
                        .toString()
                        .padStart(2, "0")})`
                    : "Record Audio"}
                </Button>
              </div>

              <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
                <p className="text-sm text-muted-foreground">
                  <strong>💡 Tip:</strong> Speak clearly for best AI understanding.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* AI Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">AI Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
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

              <div className="space-y-2">
                <Label>Response Language</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger>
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

              <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900">
                <p className="text-sm text-muted-foreground">
                  <strong>💡 How it works:</strong> AI listens to your voice, understands it, and writes an intelligent response!
                </p>
              </div>

              {uploadedFile && (
                <Button onClick={handleGenerate} disabled={isLoading} className="gap-2 w-full">
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate AI Response
                    </>
                  )}
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Generated Text */}
        {generatedText && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">🤖 AI Response</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg min-h-[200px]">
                  <p className="text-sm whitespace-pre-wrap">{generatedText}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleCopy} className="gap-2">
                    <Copy className="h-4 w-4" />
                    Copy
                  </Button>
                  <Button variant="outline" onClick={handleDownload} className="gap-2">
                    <Download className="h-4 w-4" />
                    Download
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Toast show={showToast} message={toastMessage} onClose={hideToast} />
    </DashboardLayout>
  );
}

