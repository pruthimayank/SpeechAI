"use client";

import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";
import { ChatBot } from "@/components/ChatBot";
import { ReactNode } from "react";

interface DashboardLayoutProps {
  children: ReactNode;
  user?: {
    name: string;
    email: string;
    plan: string;
  };
}

export function DashboardLayout({ children, user }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:pl-64">
        <Navbar user={user} />
        <main className="py-6 px-4 lg:px-8">{children}</main>
      </div>
      <ChatBot />
    </div>
  );
}

