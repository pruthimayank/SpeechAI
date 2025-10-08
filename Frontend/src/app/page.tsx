"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LandingNav } from "@/components/layout/LandingNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { HeroSection } from "@/components/landing/HeroSection";
import { FreeTrialBanner } from "@/components/landing/FreeTrialBanner";
import { ServiceCard } from "@/components/landing/ServiceCard";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { MessageSquare, Mic, Radio, FileText } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem("token");
    if (token) {
      router.push("/dashboard");
    } else {
      setIsLoading(false);
    }
  }, [router]);

  // Show loading or nothing while checking auth
  if (isLoading) {
    return null;
  }

  // Show landing page for non-authenticated users
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <div className="flex flex-1 flex-col overflow-hidden lg:ml-64">
        <LandingNav />
        
        <main className="flex-1 overflow-y-auto">
          <div className="container max-w-7xl mx-auto p-6 space-y-8">
            {/* Hero Section */}
            <HeroSection />
            
            {/* Free Trial Banner */}
            <FreeTrialBanner />
            
            {/* Quick Start - Services */}
            <div id="services">
              <div className="mb-6 text-center">
                <h2 className="mb-2 text-3xl font-bold">Quick Start - Try Our Services</h2>
                <p className="text-muted-foreground">
                  Click any service to start converting instantly - No signup required!
                </p>
              </div>
              
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <ServiceCard
                  title="Text to Speech"
                  description="Convert text to natural sounding speech with AI voices"
                  icon={Mic}
                  link="/services/text-to-speech"
                  gradient="from-purple-500 to-purple-600"
                />
                <ServiceCard
                  title="Speech to Text"
                  description="Transcribe audio to accurate text in multiple languages"
                  icon={MessageSquare}
                  link="/services/speech-to-text"
                  gradient="from-blue-500 to-blue-600"
                />
                <ServiceCard
                  title="Speech to Speech"
                  description="Transform voice to another voice with AI"
                  icon={Radio}
                  link="/services/speech-to-speech"
                  gradient="from-pink-500 to-pink-600"
                />
                <ServiceCard
                  title="Text to Text"
                  description="AI-powered text transformation and enhancement"
                  icon={FileText}
                  link="/services/text-to-text"
                  gradient="from-green-500 to-green-600"
                />
              </div>
            </div>
            
            {/* Features Section */}
            <FeaturesSection />
            
            {/* Pricing Section */}
            <PricingSection />
            
            {/* Footer */}
            <footer className="border-t pt-8 pb-4 text-center text-sm text-muted-foreground">
              <p>© 2025 SpeechAI. All rights reserved.</p>
              <div className="mt-2 flex justify-center gap-4">
                <a href="#" className="hover:text-foreground">Privacy Policy</a>
                <a href="#" className="hover:text-foreground">Terms of Service</a>
                <a href="/support" className="hover:text-foreground">Contact</a>
              </div>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

