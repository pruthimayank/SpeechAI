"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { Mic2 } from "lucide-react";

export function LandingNav() {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center justify-between px-4 lg:px-6">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Mic2 className="h-6 w-6 text-primary" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-500 bg-clip-text text-transparent">
            SpeechAI
          </span>
        </div>

        {/* Right side - Theme + Auth buttons */}
        <div className="flex items-center gap-3">
          <ThemeToggle />
          
          <Button
            variant="ghost"
            onClick={() => router.push("/login")}
          >
            Login
          </Button>
          
          <Button
            onClick={() => router.push("/signup")}
            className="gap-2"
          >
            Sign Up
            <span>→</span>
          </Button>
        </div>
      </div>
    </header>
  );
}

