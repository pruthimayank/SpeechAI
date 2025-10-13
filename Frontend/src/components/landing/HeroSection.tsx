"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";

export function HeroSection() {
  const router = useRouter();

  return (
    <div className="relative overflow-hidden rounded-xl border bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-pink-500/10 p-8 md:p-12">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-purple-500/20 blur-3xl" />
      <div className="absolute bottom-0 left-0 -mb-4 -ml-4 h-32 w-32 rounded-full bg-blue-500/20 blur-3xl" />
      
      <div className="relative z-10 max-w-3xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">AI-Powered Speech & Text</span>
        </div>
        
        <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
          Transform Speech & Text{" "}
          <span className="bg-gradient-to-r from-purple-600 to-blue-500 bg-clip-text text-transparent">
            with AI
          </span>
        </h1>
        
        <p className="mb-6 text-lg text-muted-foreground md:text-xl">
          Start using our services instantly • No login required • 10 free conversions daily
        </p>
        
        <div className="flex flex-wrap gap-3">
          <Button
            size="lg"
            onClick={() => router.push("/services/text-to-speech")}
            className="gap-2"
          >
            Try Text-to-Speech
            <ArrowRight className="h-4 w-4" />
          </Button>
          
          <Button
            size="lg"
            variant="outline"
            onClick={() => {
              document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            View All Tools
          </Button>
        </div>
        
        <div className="mt-6 flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <span className="text-green-600 dark:text-green-400">✓</span>
            <span>No credit card required</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-green-600 dark:text-green-400">✓</span>
            <span>Instant access</span>
          </div>
        </div>
      </div>
    </div>
  );
}

