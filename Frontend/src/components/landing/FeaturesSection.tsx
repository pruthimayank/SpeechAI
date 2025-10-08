"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Rocket, DollarSign, Globe, Palette, Shield } from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "Instant Access",
    description: "No signup required - Start using immediately",
  },
  {
    icon: Rocket,
    title: "High Quality",
    description: "Powered by state-of-the-art neural AI models",
  },
  {
    icon: DollarSign,
    title: "Flexible Pricing",
    description: "Free tier available - Upgrade when you need",
  },
  {
    icon: Globe,
    title: "Multi-language",
    description: "Support for 50+ languages worldwide",
  },
  {
    icon: Palette,
    title: "Custom Voices",
    description: "Clone and use your own voice (Pro)",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    description: "Your data is encrypted and never shared",
  },
];

export function FeaturesSection() {
  return (
    <div>
      <div className="mb-8 text-center">
        <h2 className="mb-2 text-3xl font-bold">Why SpeechAI?</h2>
        <p className="text-muted-foreground">
          Everything you need for AI-powered speech and text conversion
        </p>
      </div>
      
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, index) => (
          <Card key={index} className="border-muted hover:border-primary/50 transition-colors">
            <CardContent className="pt-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

