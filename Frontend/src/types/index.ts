export interface User {
  id: string;
  email: string;
  name: string;
  role: "admin" | "client";
  plan: "free" | "pro" | "enterprise";
  createdAt: string;
}

export interface UsageStats {
  totalRequests: number;
  requestsLimit: number;
  minutesProcessed: number;
  minutesLimit: number;
  successRate: number;
  requestsToday: number;
}

export interface ApiKey {
  id: string;
  key: string;
  name: string;
  createdAt: string;
  lastUsed: string;
  isActive: boolean;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  icon: string;
  endpoint: string;
}

export interface Voice {
  id: string;
  name: string;
  language: string;
  gender: "male" | "female" | "neutral";
  previewUrl?: string;
}

export interface ConversionJob {
  id: string;
  type: "text-to-text" | "text-to-speech" | "speech-to-text" | "speech-to-speech";
  status: "pending" | "processing" | "completed" | "failed";
  createdAt: string;
  result?: string;
  error?: string;
}

export interface BillingPlan {
  id: string;
  name: string;
  price: number;
  features: string[];
  requestsLimit: number;
  minutesLimit: number;
  rateLimit: number;
}

export interface Invoice {
  id: string;
  date: string;
  amount: number;
  status: "paid" | "pending" | "failed";
  downloadUrl: string;
}

