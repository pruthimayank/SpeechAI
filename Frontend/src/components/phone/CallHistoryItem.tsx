"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Phone, PhoneIncoming, PhoneOutgoing, Clock, Play } from "lucide-react";

interface CallHistoryItemProps {
  call: {
    id: string;
    phoneNumber: string;
    direction: "inbound" | "outbound";
    status: "completed" | "failed" | "voicemail" | "no-answer";
    duration: number; // in seconds
    timestamp: string;
    agentName: string;
    recording?: string;
  };
  onPlayRecording?: (callId: string) => void;
}

export function CallHistoryItem({ call, onPlayRecording }: CallHistoryItemProps) {
  const statusColors = {
    completed: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900",
    failed: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-900",
    voicemail: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-900",
    "no-answer": "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-200 dark:border-gray-900",
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hr ago`;
    return date.toLocaleDateString();
  };

  return (
    <Card className={`p-4 hover:shadow-md transition-shadow border ${statusColors[call.status]}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 flex-1">
          {/* Direction Icon */}
          <div className={`flex h-10 w-10 items-center justify-center rounded-full ${
            call.direction === "inbound" 
              ? "bg-blue-500/10" 
              : "bg-purple-500/10"
          }`}>
            {call.direction === "inbound" ? (
              <PhoneIncoming className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            ) : (
              <PhoneOutgoing className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            )}
          </div>
          
          {/* Call Details */}
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">{call.phoneNumber}</span>
              <Badge variant="outline" className="text-xs">
                {call.direction}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Agent: {call.agentName}
            </p>
          </div>
          
          {/* Duration & Time */}
          <div className="text-right">
            <div className="flex items-center gap-1 text-sm font-medium">
              <Clock className="h-4 w-4" />
              {formatDuration(call.duration)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {formatTime(call.timestamp)}
            </p>
          </div>
          
          {/* Status Badge */}
          <Badge className={statusColors[call.status]}>
            {call.status.replace("-", " ")}
          </Badge>
          
          {/* Play Recording Button */}
          {call.recording && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onPlayRecording?.(call.id)}
            >
              <Play className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

