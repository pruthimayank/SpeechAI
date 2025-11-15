"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { 
  Sparkles, Mic, Phone, MessageSquare, Zap, Shield, Globe, 
  ArrowRight, Play, Users, Building2, TrendingUp, 
  Headphones, Bot, CheckCircle, Star, ChevronRight,
  ShoppingCart, GraduationCap, Heart, Briefcase, Hotel,
  Clock, BarChart3, Languages, Workflow, MicOff, Volume2,
  VolumeX, Wand2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [activeAgent, setActiveAgent] = useState("ecommerce");
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [isTalking, setIsTalking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isPlayingResponse, setIsPlayingResponse] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const responseAudioRef = useRef<HTMLAudioElement | null>(null);
  
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
    const token = localStorage.getItem("token");
    if (token) {
      router.push("/dashboard");
    } else {
      setIsLoading(false);
      }
    }
  }, [router]);

  // Talk to AI functionality
  const startTalking = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: "audio/wav" });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        stream.getTracks().forEach((track) => track.stop());
        setIsRecording(false);
        
        // Send to API
        setIsProcessing(true);
        try {
          const formData = new FormData();
          formData.append('audio', blob, 'recording.wav');
          
          const response = await fetch('http://localhost:3003/services/live-voice-session', {
            method: 'POST',
            body: formData,
          });
          
          if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
          }
          
          const result = await response.json();
          
          // Check if response contains audio URL
          if (result.audio || result.audioUrl) {
            const aiAudioUrl = result.audio || result.audioUrl;
            setAiResponse(aiAudioUrl);
            
            // Auto-play AI response
            if (responseAudioRef.current) {
              responseAudioRef.current.src = aiAudioUrl;
              responseAudioRef.current.play();
              setIsPlayingResponse(true);
            }
          }
        } catch (error) {
          console.error('API Error:', error);
          alert('Failed to get AI response. Please try again.');
        } finally {
          setIsProcessing(false);
          setIsTalking(false);
        }
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsTalking(true);
      setIsRecording(true);
      setRecordingTime(0);

      // Auto-stop after 10 seconds
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => {
          if (prev >= 9) {
            stopTalking();
            return 10;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err) {
      console.error("Microphone error:", err);
      alert("Unable to access microphone. Please check permissions.");
    }
  };

  const stopTalking = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-100">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-full border-4 border-amber-600 border-t-transparent animate-spin" />
          <p className="text-stone-600">Loading...</p>
        </div>
      </div>
    );
  }

  const agentCategories = [
    {
      id: "ecommerce",
      name: "E-Commerce",
      icon: ShoppingCart,
      agent: {
        name: "Shop Assistant AI",
        role: "Sales & Support Agent",
        description: "Handle customer queries, process orders, track shipments, and recover abandoned carts with intelligent conversation.",
        languages: "English + Hindi + Tamil",
        features: ["Order Tracking", "Cart Recovery", "Product Recommendations", "24/7 Support"]
      }
    },
    {
      id: "edtech",
      name: "EdTech",
      icon: GraduationCap,
      agent: {
        name: "Edu Assistant AI",
        role: "Student Support Agent",
        description: "Answer course queries, schedule classes, send reminders, and provide personalized learning assistance.",
        languages: "English + Hindi + Regional",
        features: ["Course Enrollment", "Doubt Solving", "Assignment Tracking", "Parent Updates"]
      }
    },
    {
      id: "healthcare",
      name: "Healthcare",
      icon: Heart,
      agent: {
        name: "Health Care AI",
        role: "Patient Support Agent",
        description: "Book appointments, send medication reminders, answer health queries, and provide emergency assistance.",
        languages: "English + 10+ Languages",
        features: ["Appointment Booking", "Medication Reminders", "Symptom Check", "Report Delivery"]
      }
    },
    {
      id: "bfsi",
      name: "BFSI",
      icon: Briefcase,
      agent: {
        name: "Finance Assistant AI",
        role: "Banking Support Agent",
        description: "Handle account queries, loan applications, payment reminders, and fraud detection with secure conversations.",
        languages: "English + Hindi + Bengali",
        features: ["Balance Inquiry", "Loan Processing", "Payment Reminders", "Fraud Alerts"]
      }
    },
    {
      id: "hospitality",
      name: "Hospitality",
      icon: Hotel,
      agent: {
        name: "Hotel Concierge AI",
        role: "Guest Support Agent",
        description: "Manage bookings, handle check-ins, answer guest queries, and provide local recommendations 24/7.",
        languages: "English + 15+ Languages",
        features: ["Room Booking", "Check-in/out", "Concierge Service", "Feedback Collection"]
      }
    }
  ];

  const currentAgent = agentCategories.find(cat => cat.id === activeAgent)?.agent;

  // Real services built
  const realServices = [
    {
      icon: MessageSquare,
      title: "Live Chat-to-Chat",
      description: "Real-time AI-powered chat that understands context and provides instant, intelligent responses to customer queries.",
      stats: "< 100ms Response",
      features: ["Context Awareness", "Multi-turn Conversations", "Smart Responses"]
    },
    {
      icon: Phone,
      title: "Live Voice-to-Voice",
      description: "Natural voice conversations with AI that speaks and listens in real-time, perfect for phone support and voice assistants.",
      stats: "Natural Speech",
      features: ["Real-time Processing", "Natural Intonation", "Emotion Detection"]
    },
    {
      icon: Mic,
      title: "Speech-to-Text (STT)",
      description: "Convert any audio or speech into accurate text transcriptions with support for 50+ languages and dialects.",
      stats: "98% Accuracy",
      features: ["Multi-language", "Speaker Diarization", "Timestamps"]
    },
    {
      icon: Volume2,
      title: "Text-to-Speech (TTS)",
      description: "Generate natural-sounding speech from text with multiple voices, languages, and customizable voice parameters.",
      stats: "50+ Voices",
      features: ["Multiple Languages", "Custom Voices", "Emotion Control"]
    }
  ];

  const features = [
    { icon: Zap, title: "Sub-300ms Latency", desc: "Real-time responses" },
    { icon: Languages, title: "50+ Languages", desc: "Global reach" },
    { icon: Shield, title: "Enterprise Security", desc: "SOC 2 compliant" },
    { icon: Workflow, title: "Easy Integration", desc: "REST APIs" },
    { icon: BarChart3, title: "Advanced Analytics", desc: "Real-time insights" },
    { icon: Users, title: "Human Handoff", desc: "Seamless transfer" },
  ];

  const stats = [
    { value: "10M+", label: "Conversations", icon: MessageSquare },
    { value: "50K+", label: "Active Agents", icon: Bot },
    { value: "99.9%", label: "Uptime", icon: TrendingUp },
    { value: "4.9/5", label: "Rating", icon: Star },
  ];

  const clients = [
    { name: "TechCorp", logo: "🏢", industry: "SaaS" },
    { name: "EduPro", logo: "🎓", industry: "EdTech" },
    { name: "HealthPlus", logo: "🏥", industry: "Healthcare" },
    { name: "ShopEasy", logo: "🛍️", industry: "E-commerce" },
    { name: "BankPro", logo: "🏦", industry: "Finance" },
    { name: "HotelLux", logo: "🏨", industry: "Hospitality" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/20 to-stone-100 dark:from-gray-950 dark:via-gray-900 dark:to-gray-800 overflow-hidden">
      {/* Subtle Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.1, 0.15, 0.1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-amber-200/30 to-orange-200/30 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.15, 0.1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-gradient-to-br from-amber-300/20 to-stone-300/20 rounded-full blur-3xl"
        />
      </div>

      {/* Navigation */}
      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 border-b border-stone-200 dark:border-gray-800 shadow-sm">
        <div className="container max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <motion.div 
              className="flex items-center gap-3"
              whileHover={{ scale: 1.02 }}
            >
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg">
                <Bot className="h-6 w-6 text-white" />
              </div>
              <div>
                <span className="text-2xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                  SpeechAI
                </span>
                <span className="block text-[10px] text-stone-600 -mt-1">
                  AI Agent Platform
                </span>
              </div>
            </motion.div>

            <div className="hidden md:flex items-center gap-8">
              <a href="#services" className="text-sm font-medium text-stone-700 hover:text-amber-600 transition-colors">
                Services
              </a>
              <a href="#agents" className="text-sm font-medium text-stone-700 hover:text-amber-600 transition-colors">
                AI Agents
              </a>
              <a href="#features" className="text-sm font-medium text-stone-700 hover:text-amber-600 transition-colors">
                Features
              </a>
              <Link href="/docs" className="text-sm font-medium text-stone-700 hover:text-amber-600 transition-colors">
                Docs
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="text-stone-700">
                  Log in
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm" className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-lg">
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

            {/* Hero Section */}
      <motion.section 
        style={{ opacity, scale }}
        className="relative py-16 md:py-24"
      >
        <div className="container max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center max-w-5xl mx-auto space-y-8">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Badge className="px-4 py-2 text-sm bg-amber-100 text-amber-800 border-amber-200">
                <Sparkles className="h-3 w-3 mr-2" />
                Trusted by 500+ Companies
              </Badge>
            </motion.div>

            {/* Main Heading */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-6 text-stone-900">
                Enterprise AI Agents for
                <br />
                <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                  Voice, Chat & Support
                </span>
              </h1>
            </motion.div>

            {/* Subheading */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-xl md:text-2xl text-stone-600 max-w-3xl mx-auto leading-relaxed"
            >
              Deploy intelligent AI agents that handle customer conversations with human-like understanding—powered by advanced STT, TTS, and real-time processing.
            </motion.p>

            {/* Talk to AI Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col items-center gap-4 pt-4"
            >
              <Button
                size="lg"
                onClick={isTalking ? stopTalking : startTalking}
                disabled={isProcessing}
                className={`text-lg px-10 py-7 shadow-2xl transition-all ${
                  isProcessing
                    ? 'bg-blue-500 cursor-wait'
                    : isTalking
                    ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                    : 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700'
                } text-white`}
              >
                {isProcessing ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="mr-3"
                    >
                      <Bot className="h-6 w-6" />
                    </motion.div>
                    AI is thinking...
                  </>
                ) : isTalking ? (
                  <>
                    <MicOff className="mr-3 h-6 w-6 animate-pulse" />
                    Stop Talking ({10 - recordingTime}s)
                  </>
                ) : (
                  <>
                    <Mic className="mr-3 h-6 w-6" />
                    Talk to AI (10 sec demo)
                  </>
                )}
              </Button>

              {isTalking && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2"
                >
                  <div className="flex gap-1">
                    {[...Array(20)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="w-1 bg-gradient-to-t from-amber-500 to-orange-600 rounded-full"
                        animate={{
                          height: [12, 32, 12],
                        }}
                        transition={{
                          duration: 0.6,
                          repeat: Infinity,
                          delay: i * 0.05,
                        }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}

              {isProcessing && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 text-blue-600"
                >
                  <div className="flex gap-1">
                    {[...Array(15)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="w-1 bg-gradient-to-t from-blue-500 to-blue-600 rounded-full"
                        animate={{
                          height: [8, 24, 8],
                        }}
                        transition={{
                          duration: 0.8,
                          repeat: Infinity,
                          delay: i * 0.08,
                        }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}

              {isPlayingResponse && aiResponse && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-4 p-4 bg-green-50 border-2 border-green-200 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <Volume2 className="h-5 w-5 text-green-600" />
                    <div className="flex gap-1">
                      {[...Array(20)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="w-1 bg-gradient-to-t from-green-500 to-green-600 rounded-full"
                          animate={{
                            height: [10, 28, 10],
                          }}
                          transition={{
                            duration: 0.7,
                            repeat: Infinity,
                            delay: i * 0.06,
                          }}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-medium text-green-700">AI Response Playing</span>
                  </div>
                </motion.div>
              )}

              <p className="text-sm text-stone-500">
                {isProcessing 
                  ? 'Processing your voice with AI...' 
                  : 'Try our voice-to-voice AI • No signup required'}
              </p>

              {/* Hidden audio element for AI response */}
              <audio
                ref={responseAudioRef}
                onEnded={() => setIsPlayingResponse(false)}
                className="hidden"
              />
            </motion.div>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
            >
              <Link href="/signup">
                <Button size="lg" variant="outline" className="text-lg px-8 py-6 border-2 border-stone-300 hover:border-amber-500 hover:text-amber-600">
                  <Bot className="mr-2 h-5 w-5" />
                  Deploy Your Agent
                </Button>
              </Link>
              <Button size="lg" variant="ghost" className="text-lg px-8 py-6 text-stone-600 hover:text-amber-600">
                <Play className="mr-2 h-5 w-5" />
                Watch Demo
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Stats Bar */}
      <section className="py-12 bg-gradient-to-r from-amber-500 to-orange-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent)]" />
        <div className="container max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                className="text-center text-white"
              >
                <stat.icon className="h-8 w-8 mx-auto mb-3 opacity-90" />
                <div className="text-4xl font-bold mb-2">{stat.value}</div>
                <div className="text-sm opacity-90">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Real Services Section */}
      <section id="services" className="py-20 md:py-28">
        <div className="container max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 px-4 py-2 bg-amber-100 text-amber-800 border-amber-200">
              <Wand2 className="h-3 w-3 mr-2" />
              Core Technologies
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-stone-900">
              Built with Cutting-Edge{" "}
              <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                AI Services
              </span>
            </h2>
            <p className="text-xl text-stone-600 max-w-2xl mx-auto">
              Our platform is powered by production-grade AI services for real-time conversations
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            {realServices.map((service, idx) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -10, scale: 1.02 }}
                onHoverStart={() => setHoveredCard(idx)}
                onHoverEnd={() => setHoveredCard(null)}
              >
                <Card className="p-8 h-full bg-white/80 backdrop-blur-sm border-2 border-stone-200 hover:border-amber-300 hover:shadow-2xl transition-all relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-50/50 to-orange-50/50 opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  <div className="relative z-10">
                    <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-amber-100 to-orange-100 mb-6 group-hover:scale-110 transition-transform">
                      <service.icon className="h-8 w-8 text-amber-700" />
                    </div>
                    
                    <h3 className="text-2xl font-bold mb-3 text-stone-900">{service.title}</h3>
                    <p className="text-stone-600 mb-4 leading-relaxed">{service.description}</p>
                    
                    <div className="mb-6">
                      <Badge variant="secondary" className="font-mono bg-amber-100 text-amber-800">
                        {service.stats}
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      {service.features.map((feature, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-stone-700">
                          <CheckCircle className="h-4 w-4 text-amber-600" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Link href="/signup">
              <Button size="lg" className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-lg">
                Try All Services Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* AI Agents Section */}
      <section id="agents" className="py-20 bg-stone-100/50">
        <div className="container max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <Badge className="mb-4 px-4 py-2 bg-amber-100 text-amber-800 border-amber-200">
              <Bot className="h-3 w-3 mr-2" />
              Industry Solutions
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-stone-900">
              AI Agents for{" "}
              <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                Every Industry
              </span>
            </h2>
            <p className="text-xl text-stone-600 max-w-2xl mx-auto">
              Pre-configured agents with domain expertise and multilingual capabilities
            </p>
          </motion.div>

          <Tabs value={activeAgent} onValueChange={setActiveAgent} className="space-y-8">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 gap-2 bg-white/50 h-auto p-2 rounded-xl border border-stone-200">
              {agentCategories.map((category) => (
                <TabsTrigger
                  key={category.id}
                  value={category.id}
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-500 data-[state=active]:to-orange-600 data-[state=active]:text-white p-4 rounded-lg transition-all"
                >
                  <category.icon className="h-5 w-5 mr-2" />
                  <span className="hidden sm:inline">{category.name}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            <AnimatePresence mode="wait">
              {agentCategories.map((category) => (
                <TabsContent key={category.id} value={category.id}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card className="overflow-hidden border-2 border-stone-200 bg-white/80 backdrop-blur-sm">
                      <div className="grid md:grid-cols-2 gap-0">
                        <CardHeader className="p-8 md:p-12">
                          <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-amber-100 to-orange-100 mb-6 w-fit">
                            <category.icon className="h-12 w-12 text-amber-700" />
                          </div>
                          
                          <CardTitle className="text-3xl mb-2 text-stone-900">{category.agent.name}</CardTitle>
                          <CardDescription className="text-lg mb-6 text-stone-600">
                            {category.agent.role}
                          </CardDescription>

                          <p className="text-stone-600 mb-6 leading-relaxed">
                            {category.agent.description}
                          </p>

                          <div className="mb-6">
                            <div className="text-sm font-medium mb-2 text-stone-700">Languages:</div>
                            <Badge variant="secondary" className="text-sm bg-amber-100 text-amber-800">
                              <Languages className="h-3 w-3 mr-2" />
                              {category.agent.languages}
                            </Badge>
                          </div>

                          <div className="space-y-3">
                            <div className="text-sm font-medium text-stone-700">Features:</div>
                            {category.agent.features.map((feature, idx) => (
                              <motion.div
                                key={idx}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="flex items-center gap-3"
                              >
                                <div className="h-2 w-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-600" />
                                <span className="text-sm text-stone-700">{feature}</span>
                              </motion.div>
                            ))}
                          </div>

                          <div className="flex gap-3 mt-8">
                            <Button className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white">
                              <Phone className="mr-2 h-4 w-4" />
                              Deploy Agent
                            </Button>
                            <Button variant="outline" className="border-stone-300">
                              Learn More
                              <ChevronRight className="ml-2 h-4 w-4" />
                            </Button>
                          </div>
                        </CardHeader>

                        <div className="relative bg-gradient-to-br from-amber-100 to-orange-100 p-12 flex items-center justify-center">
                          <motion.div
                            animate={{
                              scale: [1, 1.02, 1],
                            }}
                            transition={{
                              duration: 4,
                              repeat: Infinity,
                              ease: "easeInOut"
                            }}
                            className="relative"
                          >
                            <div className="bg-white/40 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-white/50">
                              <div className="text-center text-stone-900">
                                <div className="h-24 w-24 mx-auto mb-4 rounded-full bg-white/50 flex items-center justify-center">
                                  <Bot className="h-12 w-12 text-amber-700" />
                                </div>
                                <div className="text-2xl font-bold mb-2">{category.agent.name}</div>
                                <div className="text-sm opacity-80 mb-6">{category.agent.role}</div>
                                
                                <div className="flex items-center justify-center gap-2 mb-4">
                                  <motion.div
                                    animate={{
                                      scale: [1, 1.2, 1],
                                      opacity: [1, 0.7, 1],
                                    }}
                                    transition={{
                                      duration: 2,
                                      repeat: Infinity,
                                    }}
                                    className="h-3 w-3 rounded-full bg-green-500"
                                  />
                                  <span className="text-sm">Active</span>
                                </div>

                                <div className="flex items-center justify-center gap-1 h-16">
                                  {[...Array(12)].map((_, i) => (
                                    <motion.div
                                      key={i}
                                      className="w-1.5 bg-gradient-to-t from-amber-500 to-orange-600 rounded-full"
                                      animate={{
                                        height: [16, 48, 16],
                                      }}
                                      transition={{
                                        duration: 1,
                                        repeat: Infinity,
                                        delay: i * 0.1,
                                      }}
                                    />
                                  ))}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                </TabsContent>
              ))}
            </AnimatePresence>
          </Tabs>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20">
        <div className="container max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
              <h2 className="text-4xl md:text-5xl font-bold mb-4 text-stone-900">
              Enterprise-Grade{" "}
              <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                Capabilities
              </span>
            </h2>
            <p className="text-xl text-stone-600">
              Built for scale, security, and reliability
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <Card className="p-6 text-center bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all h-full border-stone-200">
                  <div className="inline-flex p-3 rounded-xl bg-amber-100 mb-4">
                    <feature.icon className="h-6 w-6 text-amber-700" />
                  </div>
                  <h3 className="font-semibold mb-2 text-stone-900">{feature.title}</h3>
                  <p className="text-sm text-stone-600">{feature.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Clients */}
      <section className="py-16 bg-white/50">
        <div className="container max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <p className="text-sm font-medium text-stone-500 mb-8 uppercase tracking-wide">
              Trusted by Industry Leaders
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
              {clients.map((client, idx) => (
                <motion.div
                  key={client.name}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  whileHover={{ scale: 1.1, y: -5 }}
                  className="flex flex-col items-center gap-2 cursor-pointer"
                >
                  <div className="text-5xl grayscale hover:grayscale-0 transition-all">{client.logo}</div>
                  <span className="text-sm font-medium text-stone-700">{client.name}</span>
                  <span className="text-xs text-stone-500">{client.industry}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 md:py-28">
        <div className="container max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <Card className="relative overflow-hidden bg-gradient-to-br from-amber-500 to-orange-600 border-0 shadow-2xl">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent)]" />
              
              <div className="relative z-10 p-12 md:p-20 text-center text-white">
                <motion.div
                  animate={{
                    rotate: [0, 360],
                  }}
                  transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                  className="inline-flex p-4 rounded-full bg-white/20 mb-6"
                >
                  <Bot className="h-12 w-12" />
                </motion.div>
                
                <h2 className="text-4xl md:text-5xl font-bold mb-6">
                  Ready to Transform Customer Interactions?
                </h2>
                <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
                  Join 500+ companies using SpeechAI to automate conversations with intelligent AI agents
                </p>
                
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Link href="/signup">
                    <Button size="lg" variant="secondary" className="text-lg px-8 py-6 bg-white text-amber-700 hover:bg-stone-50">
                      <Sparkles className="mr-2 h-5 w-5" />
                      Start Free Trial
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <Link href="/contact">
                    <Button size="lg" variant="outline" className="text-lg px-8 py-6 border-2 border-white text-white hover:bg-white/10">
                      <Building2 className="mr-2 h-5 w-5" />
                      Talk to Sales
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-stone-900 text-white">
        <div className="container max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                  <Bot className="h-5 w-5" />
                </div>
                <span className="text-xl font-bold">SpeechAI</span>
              </div>
              <p className="text-sm text-stone-400">
                Enterprise AI agents for voice, chat, and support automation
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-sm text-stone-400">
                <li><a href="#" className="hover:text-white transition-colors">Services</a></li>
                <li><a href="#" className="hover:text-white transition-colors">AI Agents</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-stone-400">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-sm text-stone-400">
                <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Security</a></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-stone-800 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-stone-400">
              © 2025 SpeechAI. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-stone-400 hover:text-white transition-colors">Twitter</a>
              <a href="#" className="text-stone-400 hover:text-white transition-colors">GitHub</a>
              <a href="#" className="text-stone-400 hover:text-white transition-colors">LinkedIn</a>
              </div>
          </div>
      </div>
      </footer>
    </div>
  );
}
