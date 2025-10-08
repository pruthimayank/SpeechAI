"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Download, Share2, Sparkles } from "lucide-react";
import api from "@/lib/api";

export default function TextToTextPage() {
  const [user, setUser] = useState<any>(null);
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [sourceLanguage, setSourceLanguage] = useState("english");
  const [targetLanguage, setTargetLanguage] = useState("spanish");
  const [formality, setFormality] = useState("professional");
  const [role, setRole] = useState("general");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleConvert = async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    try {
      const response = await api.post("/api/text-to-text/", {
        text: inputText,
        sourceLanguage,
        targetLanguage,
        formality,
        role,
      });
      setOutputText(response.data.result);
    } catch (error) {
      console.error("Conversion error:", error);
      setOutputText("Error: Unable to convert text. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(outputText);
  };

  const handleDownload = () => {
    const blob = new Blob([outputText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "converted-text.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const characterCount = inputText.length;
  const maxCharacters = 5000;

  return (
    <DashboardLayout user={user}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Text-to-Text Conversion</h1>
          <p className="text-muted-foreground mt-1">
            Translate and transform text with AI-powered processing
          </p>
        </div>

        {/* Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">⚙️ Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <Label>Source Language</Label>
                <Select value={sourceLanguage} onValueChange={setSourceLanguage}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="english">English</SelectItem>
                    <SelectItem value="spanish">Spanish</SelectItem>
                    <SelectItem value="french">French</SelectItem>
                    <SelectItem value="german">German</SelectItem>
                    <SelectItem value="chinese">Chinese</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Target Language</Label>
                <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="english">English</SelectItem>
                    <SelectItem value="spanish">Spanish</SelectItem>
                    <SelectItem value="french">French</SelectItem>
                    <SelectItem value="german">German</SelectItem>
                    <SelectItem value="chinese">Chinese</SelectItem>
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

              <div className="space-y-2">
                <Label>Formality</Label>
                <Select value={formality} onValueChange={setFormality}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="casual">Casual</SelectItem>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="technical">Technical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900">
              <p className="text-sm text-muted-foreground">
                💡 <strong>Role-based Output:</strong> The AI will adapt its response style based on your selected role. For example, a "Teacher" will explain concepts clearly, while a "Doctor" will use medical terminology.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Input Area */}
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Input Text</Label>
                <span className="text-sm text-muted-foreground">
                  {characterCount}/{maxCharacters}
                </span>
              </div>
              <Textarea
                placeholder="Type or paste your text here..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="min-h-[200px] resize-none"
                maxLength={maxCharacters}
              />
              <div className="flex justify-between items-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setInputText("")}
                >
                  Clear
                </Button>
                <Button
                  onClick={handleConvert}
                  disabled={isLoading || !inputText.trim()}
                  className="gap-2"
                >
                  <Sparkles className="h-4 w-4" />
                  {isLoading ? "Converting..." : "Convert"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Output Area */}
        {outputText && (
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <Label>Converted Text</Label>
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
                  <Button variant="outline" size="sm" className="gap-2">
                    <Share2 className="h-4 w-4" />
                    Share
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tip */}
        <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
          <CardContent className="pt-6">
            <p className="text-sm">
              💡 <strong>Tip:</strong> Use our API for batch processing! Check out the{" "}
              <a href="/docs" className="text-primary hover:underline">
                documentation
              </a>{" "}
              for more details.
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

