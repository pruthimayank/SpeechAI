"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Home,
  LayoutDashboard,
  FileText,
  Mic,
  MessageSquare,
  Radio,
  CreditCard,
  Menu,
  X,
  Lock,
  Phone,
  PhoneCall,
  Calendar,
  History,
  Key,
  ShoppingCart,
  Clock,
} from "lucide-react";
import { useState, useEffect } from "react";
import { isLoggedIn } from "@/lib/rateLimiter";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, requiresAuth: true },
  // { name: "Home", href: "/", icon: Home, requiresAuth: false },
  {
    name: "Prompt Services",
    icon: MessageSquare,
    requiresAuth: true,
    children: [
      { name: "Text to Text", href: "/services/text-to-text", icon: FileText, requiresAuth: true },
      { name: "Text to Speech", href: "/services/text-to-speech", icon: Mic, requiresAuth: true },
      {
        name: "Speech to Text",
        href: "/services/speech-to-text",
        icon: MessageSquare,
        requiresAuth: true,
      },
      {
        name: "Speech to Speech",
        href: "/services/speech-to-speech",
        icon: Radio,
        requiresAuth: true,
      },
    ],
  },
  {
    name: "Gen Services",
    icon: MessageSquare,
    requiresAuth: true,
    children: [
      { name: "Text to GenSpeech", href: "/services/text-to-gen-speech", icon: Mic, requiresAuth: true },
      {
        name: "Speech to GenText",
        href: "/services/speech-to-gen-text",
        icon: MessageSquare,
        requiresAuth: true,
      },
      {
        name: "Speech to GenSpeech",
        href: "/services/speech-to-gen-speech",
        icon: Radio,
        requiresAuth: true,
      },
    ],
  },
  {
    name: "Live Services",
    icon: Radio,
    requiresAuth: true,
    children: [
      { name: "Live Text Session", href: "/services/live-text-session", icon: MessageSquare, requiresAuth: true },
      { name: "Live Voice Session", href: "/services/live-voice-session", icon: Mic, requiresAuth: true },
    ],
  },
  {
    name: "Phone Services",
    icon: Phone,
    requiresAuth: true,
    children: [
      { name: "Create Agent", href: "/phone/create-agent", icon: PhoneCall, requiresAuth: true },
      { name: "Call History", href: "/phone/call-history", icon: History, requiresAuth: true },
      { name: "Appointments", href: "/phone/appointments", icon: Calendar, requiresAuth: true },
    ],
  },
  { name: "API Key", href: "/api-key", icon: Key, requiresAuth: true },
  { name: "Billing", href: "/billing", icon: CreditCard, requiresAuth: true },
  { name: "Purchase Requests", href: "/purchase-requests", icon: ShoppingCart, requiresAuth: true },
  { name: "Subscription History", href: "/subscription-history", icon: Clock, requiresAuth: true },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    setLoggedIn(isLoggedIn());
  }, []);

  // Auto-expand parent menu if current path matches a child route
  useEffect(() => {
    const itemsToExpand: string[] = [];
    
    navigation.forEach((item) => {
      if (item.children) {
        const hasActiveChild = item.children.some((child) => pathname === child.href);
        if (hasActiveChild) {
          itemsToExpand.push(item.name);
        }
      }
    });

    if (itemsToExpand.length > 0) {
      setExpandedItems((prev) => {
        // Merge new items with existing, avoiding duplicates
        const combined = [...new Set([...prev, ...itemsToExpand])];
        return combined;
      });
    }
  }, [pathname]);

  const toggleExpanded = (name: string) => {
    setExpandedItems((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-card border-r">
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-6 border-b">
        <Link href={loggedIn ? "/dashboard" : "/"} className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
            <Radio className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            SpeechAI
          </span>
        </Link>
        <button
          onClick={() => setIsOpen(false)}
          className="lg:hidden text-muted-foreground hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const isExpanded = expandedItems.includes(item.name);
          const Icon = item.icon;

          if (item.children) {
            return (
              <div key={item.name}>
                <button
                  onClick={() => toggleExpanded(item.name)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                    "text-muted-foreground hover:text-foreground hover:bg-accent"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-5 w-5" />
                    <span>{item.name}</span>
                    {(item as any).badge && (
                      <span className="px-1.5 py-0.5 text-xs font-semibold rounded bg-primary text-primary-foreground">
                        {(item as any).badge}
                      </span>
                    )}
                  </div>
                  <svg
                    className={cn(
                      "h-4 w-4 transition-transform",
                      isExpanded && "rotate-180"
                    )}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>
                {isExpanded && (
                  <div className="mt-1 ml-3 space-y-1">
                    {item.children.map((child) => {
                      const ChildIcon = child.icon;
                      const isChildActive = pathname === child.href;
                      const isLocked = child.requiresAuth && !loggedIn;
                      
                      const handleChildClick = (e: React.MouseEvent) => {
                        if (isLocked) {
                          e.preventDefault();
                          setIsOpen(false);
                          router.push("/login");
                        } else {
                          // Don't collapse on desktop, only on mobile
                          if (window.innerWidth < 1024) {
                            setIsOpen(false);
                          }
                          // Keep parent expanded
                        }
                      };
                      
                      return (
                        <Link
                          key={child.name}
                          href={child.href}
                          className={cn(
                            "flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                            isChildActive
                              ? "bg-primary text-primary-foreground"
                              : "text-muted-foreground hover:text-foreground hover:bg-accent"
                          )}
                          onClick={handleChildClick}
                        >
                          <div className="flex items-center gap-3">
                            <ChildIcon className="h-4 w-4" />
                            <span>{child.name}</span>
                          </div>
                          {isLocked && <Lock className="h-3 w-3" />}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          const isLocked = item.requiresAuth && !loggedIn;
          
          const handleClick = (e: React.MouseEvent) => {
            if (isLocked) {
              e.preventDefault();
              setIsOpen(false);
              router.push("/login");
            } else {
              // Don't collapse on desktop, only on mobile
              if (window.innerWidth < 1024) {
                setIsOpen(false);
              }
            }
          };

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent",
                isLocked && "cursor-pointer"
              )}
              onClick={handleClick}
            >
              <div className="flex items-center gap-3">
                <Icon className="h-5 w-5" />
                <span>{item.name}</span>
              </div>
              {isLocked && <Lock className="h-4 w-4" />}
            </Link>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-40 p-2 rounded-lg bg-card border shadow-sm"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Mobile sidebar */}
      {isOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 z-40 bg-background/80 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
          <div className="lg:hidden fixed inset-y-0 left-0 z-50 w-72">
            <SidebarContent />
          </div>
        </>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <SidebarContent />
      </div>
    </>
  );
}

