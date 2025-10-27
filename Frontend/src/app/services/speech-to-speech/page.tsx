"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Play, Pause, Download, FileAudio, Sparkles, RefreshCw, Mic, Loader2 } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { speechToGenSpeech } from "@/lib/aiModulesApi";
import { useClientAuth } from "@/hooks/useClientAuth";

export default function SpeechToSpeechPage() {
  // Authentication
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [transformedAudioUrl, setTransformedAudioUrl] = useState("");
  const [targetVoice, setTargetVoice] = useState("sarah");
  const [language, setLanguage] = useState("auto");
  const [role, setRole] = useState("general");
  const [preserveEmotion, setPreserveEmotion] = useState(false);
  const [adjustSpeed, setAdjustSpeed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showVoiceUpload, setShowVoiceUpload] = useState(false);
  const [customVoiceName, setCustomVoiceName] = useState("");
  const [customVoiceFile, setCustomVoiceFile] = useState<File | null>(null);
  const [savedCustomVoices, setSavedCustomVoices] = useState<any[]>([]);
  const [error, setError] = useState("");
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    // Load saved custom voices from localStorage
    const savedVoices = localStorage.getItem("customVoices");
    if (savedVoices) {
      setSavedCustomVoices(JSON.parse(savedVoices));
    }
  }, []);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setSourceFile(acceptedFiles[0]);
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
    
    try {
      const response = await speechToGenSpeech(sourceFile, role);
      setTransformedAudioUrl(response.audio);
    } catch (error: any) {
      console.error("Transformation error:", error);
      setError(error.message || "Unable to transform speech. Please try again.");
      setTransformedAudioUrl("");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (transformedAudioUrl) {
      const a = document.createElement("a");
      a.href = transformedAudioUrl;
      a.download = "transformed-audio.mp3";
      a.click();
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
      setTargetVoice("sarah");
    }
  };

  const defaultVoices = [
    { id: "sarah", name: "Sarah (Female, US)" },
    { id: "john", name: "John (Male, US)" },
    { id: "emma", name: "Emma (Female, UK)" },
    { id: "james", name: "James (Male, UK)" },
    { id: "maria", name: "Maria (Female, ES)" },
  ];

  const allVoices = [
    ...defaultVoices,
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

        {/* Voice Transformation Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Voice Transformation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              {/* Source Audio */}
              <div className="space-y-2">
                <Label>Source Audio</Label>
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                    isDragActive
                      ? "border-primary bg-primary/5"
                      : "border-muted-foreground/25 hover:border-primary/50"
                  }`}
                >
                  <input {...getInputProps()} />
                  <FileAudio className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  {sourceFile ? (
                    <>
                      <p className="text-sm font-medium">{sourceFile.name}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {(sourceFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm">Upload File</p>
                      <p className="text-xs text-muted-foreground mt-1">or Record</p>
                    </>
                  )}
                </div>
              </div>

              {/* Target Voice */}
              <div className="space-y-2">
                <Label>Target Voice</Label>
                <Select value={targetVoice} onValueChange={setTargetVoice}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {allVoices.map((voice) => (
                      <SelectItem key={voice.id} value={voice.id}>
                        {voice.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowVoiceUpload(!showVoiceUpload)}
                  className="w-full"
                >
                  {showVoiceUpload ? "Hide" : "Upload"} Custom Voice
                </Button>

                <div className="mt-4 p-4 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-2">Preview</p>
                  <Button variant="outline" size="sm" className="w-full gap-2">
                    <Play className="h-3 w-3" />
                    Listen to {allVoices.find((v) => v.id === targetVoice)?.name.split(" ")[0]}
                  </Button>
                </div>
              </div>
            </div>

            {/* Settings */}
            <div className="mt-6 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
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

                <div className="space-y-2">
                  <Label>AI Role/Character</Label>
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
              </div>

              <div className="flex flex-wrap gap-4">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preserveEmotion}
                    onChange={(e) => setPreserveEmotion(e.target.checked)}
                    className="h-4 w-4 rounded"
                  />
                  <span className="text-sm">Preserve original emotion</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={adjustSpeed}
                    onChange={(e) => setAdjustSpeed(e.target.checked)}
                    className="h-4 w-4 rounded"
                  />
                  <span className="text-sm">Adjust speed to match target voice</span>
                </label>
              </div>
              
              <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900">
                <p className="text-sm text-muted-foreground">
                  <strong>Character-based Transformation:</strong> The role influences the speaking mannerisms and delivery style. A "Teacher" will sound instructional, while a "Comedian" will have a more playful tone.
                </p>
              </div>
            </div>

            {error && (
              <div className="mt-4 p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/50 rounded-md">
                {error}
              </div>
            )}

            {sourceFile && (
              <div className="mt-6 flex justify-end">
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
          </CardContent>
        </Card>

        {/* Source Audio Player */}
        {sourceFile && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">📤 Source Audio</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <Button variant="outline" size="icon">
                  <Play className="h-4 w-4" />
                </Button>
                <div className="flex-1">
                  <p className="text-sm font-medium mb-2">{sourceFile.name}</p>
                  <div className="h-2 bg-secondary rounded-full">
                    <div className="h-full w-0 bg-primary rounded-full" />
                  </div>
                </div>
                <span className="text-sm text-muted-foreground">0:00 / 2:45</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Transformed Audio */}
        {transformedAudioUrl && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">🔊 Transformed Audio</CardTitle>
                <Button variant="outline" size="sm" onClick={handleTransform} className="gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Use Different Voice
                </Button>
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
                      {sourceFile?.name.replace(/\.[^/.]+$/, "")}_
                      {allVoices.find((v) => v.id === targetVoice)?.name.split(" ")[0].toLowerCase()}.mp3
                    </p>
                    <div className="h-2 bg-secondary rounded-full">
                      <div className="h-full w-1/3 bg-primary rounded-full" />
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground">0:00 / 2:45</span>
                </div>
                <audio ref={audioRef} src={transformedAudioUrl} className="hidden" />
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleDownload} className="gap-2">
                    <Download className="h-4 w-4" />
                    Download
                  </Button>
                  <Button variant="outline" className="gap-2">
                    <Upload className="h-4 w-4" />
                    Share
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

        {/* Pro Tip */}
        <Card className="bg-purple-50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-900">
          <CardContent className="pt-6">
            <p className="text-sm">
              <strong>Pro Tip:</strong> Clone your own voice for consistent branding across
              all content! Upload a sample above to get started.
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

