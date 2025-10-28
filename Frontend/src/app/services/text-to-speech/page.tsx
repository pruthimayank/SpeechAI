"use client";

import { useState, useEffect, useRef } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Download, Play, Pause, Volume2, Sparkles, Mic, Loader2 } from "lucide-react";
import { textToSpeech } from "@/lib/aiModulesApi";
import { useClientAuth } from "@/hooks/useClientAuth";
import { Toast, useToast } from "@/components/ui/toast";

export default function TextToSpeechPage() {
  // Authentication
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const [inputText, setInputText] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [language, setLanguage] = useState("english");
  const [voice, setVoice] = useState("sarah");
  const [model, setModel] = useState("neural");
  const [role, setRole] = useState("general");
  const [speed, setSpeed] = useState([1.0]);
  const [pitch, setPitch] = useState([0]);
  const [emotion, setEmotion] = useState("friendly");
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showVoiceUpload, setShowVoiceUpload] = useState(false);
  const [customVoiceName, setCustomVoiceName] = useState("");
  const [customVoiceFile, setCustomVoiceFile] = useState<File | null>(null);
  const [savedCustomVoices, setSavedCustomVoices] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  // Toast notifications
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();

  useEffect(() => {
    // Load saved custom voices from localStorage
    const savedVoices = localStorage.getItem("customVoices");
    if (savedVoices) {
      setSavedCustomVoices(JSON.parse(savedVoices));
    }
  }, []);

  // Audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    const handlePlay = () => {
      setIsPlaying(true);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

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
  }, [audioUrl]);

  const handleGenerate = async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    setError("");
    
    try {
      // Call the secure API (no API key needed - backend adds it!)
      const response = await textToSpeech({
        prompt: inputText,
      });
      
      // Set the audio URL (base64 encoded with data URI)
      setAudioUrl(response.audio);
    } catch (error: any) {
      console.error("Generation error:", error);
      setError(error.message || "Unable to generate speech. Please try again.");
      setAudioUrl("");
    } finally {
      setIsLoading(false);
    }
  };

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

  const handleDownload = () => {
    if (audioUrl) {
      const a = document.createElement("a");
      a.href = audioUrl;
      a.download = "speech.mp3";
      a.click();
      displayToast("Downloaded MP3 successfully!");
    }
  };

  const handleDownloadWAV = () => {
    if (audioUrl) {
      const a = document.createElement("a");
      a.href = audioUrl;
      a.download = "speech.wav";
      a.click();
      displayToast("Downloaded WAV successfully!");
    }
  };

  // Format time in mm:ss
  const formatTime = (seconds: number) => {
    if (!isFinite(seconds) || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Calculate progress percentage
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  // Handle progress bar click to seek
  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const progressBar = e.currentTarget;
    const rect = progressBar.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const newTime = percentage * duration;
    
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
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
      // In production, you'd upload the file to your server and store the URL
      previewUrl: URL.createObjectURL(customVoiceFile),
    };

    const updatedVoices = [...savedCustomVoices, newVoice];
    setSavedCustomVoices(updatedVoices);
    localStorage.setItem("customVoices", JSON.stringify(updatedVoices));

    // Reset form
    setCustomVoiceName("");
    setCustomVoiceFile(null);
    setShowVoiceUpload(false);
    alert("Custom voice saved successfully!");
  };

  const handleDeleteCustomVoice = (voiceId: string) => {
    const updatedVoices = savedCustomVoices.filter((v) => v.id !== voiceId);
    setSavedCustomVoices(updatedVoices);
    localStorage.setItem("customVoices", JSON.stringify(updatedVoices));
    
    // If the deleted voice was selected, reset to default
    if (voice === voiceId) {
      setVoice("sarah");
    }
  };

  const characterCount = inputText.length;
  const maxCharacters = 1000;

  const defaultVoices = [
    { id: "sarah", name: "Sarah (Female, US)", gender: "female" },
    { id: "john", name: "John (Male, US)", gender: "male" },
    { id: "emma", name: "Emma (Female, UK)", gender: "female" },
    { id: "james", name: "James (Male, UK)", gender: "male" },
    { id: "maria", name: "Maria (Female, ES)", gender: "female" },
  ];

  const allVoices = [
    ...defaultVoices,
    ...savedCustomVoices.map((v) => ({
      id: v.id,
      name: `${v.name} (Custom)`,
      gender: "custom",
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
          <h1 className="text-3xl font-bold">Text-to-Speech</h1>
          <p className="text-muted-foreground mt-1">
            Convert text to natural-sounding speech with AI voices
          </p>
        </div>

        {/* Voice Settings & Advanced Controls - Side by Side */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Voice Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Voice Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Language</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="english">English</SelectItem>
                    <SelectItem value="spanish">Spanish</SelectItem>
                    <SelectItem value="french">French</SelectItem>
                    <SelectItem value="german">German</SelectItem>
                    <SelectItem value="hindi">Hindi</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Voice</Label>
                <Select value={voice} onValueChange={setVoice}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {allVoices.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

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

              <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900">
                <p className="text-sm text-muted-foreground">
                  <strong>Role-based Speech:</strong> The selected role influences the speaking style and tone.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Advanced Controls */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Advanced Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>Speed</Label>
                  <span className="text-sm text-muted-foreground">{speed[0]}x</span>
                </div>
                <Slider
                  value={speed}
                  onValueChange={setSpeed}
                  min={0.5}
                  max={2}
                  step={0.1}
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>Pitch</Label>
                  <span className="text-sm text-muted-foreground">{pitch[0]}</span>
                </div>
                <Slider
                  value={pitch}
                  onValueChange={setPitch}
                  min={-10}
                  max={10}
                  step={1}
                />
              </div>

              <div className="space-y-2">
                <Label>Emotion</Label>
                <div className="flex gap-2 flex-wrap">
                  {["neutral", "friendly", "professional"].map((e) => (
                    <Button
                      key={e}
                      variant={emotion === e ? "default" : "outline"}
                      size="sm"
                      onClick={() => setEmotion(e)}
                      className="capitalize flex-1"
                    >
                      {e}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
                <p className="text-sm text-muted-foreground">
                  <strong>Pro Tip:</strong> Adjust speed and pitch to match your preferred speaking style.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Input Text */}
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
                  <Label>Enter your text</Label>
                  <span className="text-sm text-muted-foreground">
                    {characterCount}/{maxCharacters}
                  </span>
                </div>
                <Textarea
                  placeholder="Enter your text here..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="min-h-[150px] resize-none"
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
                    onClick={handleGenerate}
                    disabled={isLoading || !inputText.trim()}
                    className="gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Generate Speech
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Audio Player */}
        {audioUrl && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">🔊 Generated Audio</CardTitle>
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
                    <div 
                      className="h-2 bg-secondary rounded-full cursor-pointer hover:h-3 transition-all"
                      onClick={handleProgressClick}
                    >
                      <div 
                        className="h-full bg-primary rounded-full transition-all duration-100" 
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                  <Volume2 className="h-4 w-4 text-muted-foreground" />
                </div>
                <audio ref={audioRef} src={audioUrl} className="hidden" />
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleDownload} className="gap-2">
                    <Download className="h-4 w-4" />
                    Download MP3
                  </Button>
                  <Button variant="outline" onClick={handleDownloadWAV} className="gap-2">
                    <Download className="h-4 w-4" />
                    Download WAV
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
                Upload a 30-60 second audio sample to clone a voice
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="voiceName">Voice Name</Label>
                <Input
                  id="voiceName"
                  placeholder="e.g., My Voice, John's Voice"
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
                        onClick={() => setVoice(voice.id)}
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

