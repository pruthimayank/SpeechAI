"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Lock, Mail, AlertCircle, Eye, EyeOff, Sparkles, BarChart, Users } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Clear localStorage, sessionStorage, and cookies when visiting login page (preserve theme)
    if (typeof window !== "undefined") {
      const themeKeys = ["speechai-theme", "vite-ui-theme", "theme", "next-theme"];
      let savedTheme: { key: string; value: string } | null = null;
      
      // Store theme preference before clearing
      for (const key of themeKeys) {
        const value = localStorage.getItem(key);
        if (value) {
          savedTheme = { key, value };
          break;
        }
      }
      
      // Clear all localStorage
      localStorage.clear();
      
      // Clear all sessionStorage
      sessionStorage.clear();
      
      // Clear all cookies
      document.cookie.split(";").forEach((cookie) => {
        const eqPos = cookie.indexOf("=");
        const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
        // Delete cookie by setting it with empty value
        document.cookie = `${name}=;path=/`;
        // Also try with different paths
        document.cookie = `${name}=;path=/;domain=${window.location.hostname}`;
        document.cookie = `${name}=;path=/;domain=.${window.location.hostname}`;
      });
      
      // Restore theme preference if found
      if (savedTheme) {
        localStorage.setItem(savedTheme.key, savedTheme.value);
      }
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Call real backend API
      const { adminLogin, storeAdminSession } = await import("@/lib/adminAuth");
      const response = await adminLogin(email, password);

      // Store token and user data
      storeAdminSession(response.token, {
        name: response.admin.username,
        email: response.admin.email,
      });

      // Redirect to dashboard
      setTimeout(() => {
        router.push("/dashboard");
      }, 500);
    } catch (error: any) {
      setError(error.message || "Login failed. Please check your credentials.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Left Section - Branding and Features */}
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center p-8 bg-muted relative overflow-hidden">
        <div className="relative z-10 text-center max-w-md space-y-6">
          <div className="flex flex-col items-center">
            <div className="h-16 w-16 rounded-2xl bg-primary flex items-center justify-center mb-4">
              <Shield className="h-9 w-9 text-primary-foreground" />
            </div>
            <h1 className="text-4xl font-bold text-foreground">SpeechAI Admin</h1>
            <p className="text-lg mt-2 text-muted-foreground">
              Your central hub for managing the SpeechAI platform.
            </p>
          </div>

          <div className="mt-8 space-y-4 text-left">
            <div className="flex items-center gap-3">
              <Shield className="h-6 w-6 text-foreground" />
              <p className="text-md text-foreground">Powerful client & plan management</p>
            </div>
            <div className="flex items-center gap-3">
              <BarChart className="h-6 w-6 text-foreground" />
              <p className="text-md text-foreground">Comprehensive analytics & insights</p>
            </div>
            <div className="flex items-center gap-3">
              <Users className="h-6 w-6 text-foreground" />
              <p className="text-md text-foreground">Seamless service control</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Section - Login Form */}
      <div className="flex flex-1 items-center justify-center p-8 lg:w-1/2">
        <Card className="w-full max-w-md shadow-xl">
          <CardHeader className="text-center space-y-2">
            <div className="lg:hidden flex flex-col items-center mb-4">
              <div className="h-12 w-12 rounded-lg bg-primary flex items-center justify-center mb-2">
                <Shield className="h-6 w-6 text-primary-foreground" />
              </div>
              <CardTitle className="text-2xl font-bold">SpeechAI Admin</CardTitle>
            </div>
            <CardTitle className="text-3xl font-bold">Swagat hai!</CardTitle>
            <CardDescription>
              Sign in to access the Admin Portal
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-5">
              {error && (
                <div className="flex items-center gap-3 p-3 text-sm text-red-700 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/50 rounded-lg">
                  <AlertCircle className="h-5 w-5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@speechai.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full font-semibold shadow-md hover:shadow-lg transition-all duration-200"
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    <span>Signing in...</span>
                  </div>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

