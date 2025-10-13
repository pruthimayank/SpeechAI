"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Phone, Play, Pause, Settings, Trash2, MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AgentCardProps {
  agent: {
    id: string;
    name: string;
    type: string;
    status: "active" | "paused" | "inactive";
    callsToday: number;
    totalCalls: number;
    phoneNumber?: string;
    language: string;
  };
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onToggleStatus?: (id: string) => void;
}

export function AgentCard({ agent, onEdit, onDelete, onToggleStatus }: AgentCardProps) {
  const statusColors = {
    active: "bg-green-500/10 text-green-700 dark:text-green-400",
    paused: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
    inactive: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
  };

  const typeIcons: Record<string, string> = {
    receptionist: "🏢",
    "appointment-setter": "📅",
    "lead-qualifier": "🎯",
    "customer-service": "💬",
    custom: "⚡",
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-2xl">
              {typeIcons[agent.type] || "🤖"}
            </div>
            <div>
              <CardTitle className="text-lg">{agent.name}</CardTitle>
              <CardDescription className="capitalize">{agent.type.replace("-", " ")}</CardDescription>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit?.(agent.id)}>
                <Settings className="mr-2 h-4 w-4" />
                Edit Agent
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onToggleStatus?.(agent.id)}>
                {agent.status === "active" ? (
                  <>
                    <Pause className="mr-2 h-4 w-4" />
                    Pause Agent
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Activate Agent
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onDelete?.(agent.id)}
                className="text-red-600 dark:text-red-400"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Agent
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {/* Status */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Status</span>
            <Badge className={statusColors[agent.status]}>
              {agent.status.charAt(0).toUpperCase() + agent.status.slice(1)}
            </Badge>
          </div>
          
          {/* Phone Number */}
          {agent.phoneNumber && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Phone Number</span>
              <span className="text-sm font-medium flex items-center gap-1">
                <Phone className="h-3 w-3" />
                {agent.phoneNumber}
              </span>
            </div>
          )}
          
          {/* Language */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Language</span>
            <span className="text-sm font-medium">{agent.language}</span>
          </div>
          
          {/* Call Stats */}
          <div className="pt-3 border-t">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-primary">{agent.callsToday}</p>
                <p className="text-xs text-muted-foreground">Calls Today</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{agent.totalCalls}</p>
                <p className="text-xs text-muted-foreground">Total Calls</p>
              </div>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1"
              onClick={() => onEdit?.(agent.id)}
            >
              <Settings className="mr-2 h-4 w-4" />
              Configure
            </Button>
            <Button 
              size="sm" 
              className="flex-1"
              onClick={() => onToggleStatus?.(agent.id)}
            >
              {agent.status === "active" ? (
                <>
                  <Pause className="mr-2 h-4 w-4" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Activate
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

