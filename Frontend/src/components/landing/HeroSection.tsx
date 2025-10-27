"use client";

import { Sparkles } from "lucide-react";

export function HeroSection() {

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
        
        <h1 className="mb-4 text-2xl font-bold tracking-tight sm:text-2xl md:text-3xl">
          Transform Speech & Text{" "}
          <span className="bg-gradient-to-r from-gray-600 to-gray-400 bg-clip-text text-transparent">
            with AI
          </span>
        </h1>
      </div>
    </div>
  );
}

