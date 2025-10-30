"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Radio } from "lucide-react";
import { clientLogin, storeClientSession } from "@/lib/clientAuth";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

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
    
    // Check if user just signed up
    if (searchParams.get("signup") === "success") {
      setSuccessMessage("Account created successfully! Please sign in.");
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      // Call real backend API
      const response = await clientLogin(email, password);

      // Store token, API key, and user data
      storeClientSession(response.token, response.api_key, response.client);

      // Show success and redirect
      setSuccessMessage("Login successful! Redirecting...");
      setTimeout(() => {
        router.push("/dashboard");
      }, 500);
    } catch (err: any) {
      setError(err.message || "Invalid credentials. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-secondary/10 to-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 flex flex-col items-center">
          <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center mb-2">
            <Radio className="h-7 w-7 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold">Welcome to SpeechAI</CardTitle>
          <CardDescription>
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {successMessage && (
              <div className="p-3 text-sm text-green-600 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-900/50 rounded-md">
                {successMessage}
              </div>
            )}
            {error && (
              <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/50 rounded-md">
                {error}
              </div>
            )}


            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
            <p className="text-sm text-center text-muted-foreground">
              Don't have an account?{" "}
              <Link href="/signup" className="text-primary hover:underline font-medium">
                Sign up for free
              </Link>
            </p>
            <p className="text-sm text-center text-muted-foreground">
              Need enterprise features?{" "}
              <a 
                href="https://mail.google.com/mail/?view=cm&to=lightanime25@gmail.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Contact Sales
              </a>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

