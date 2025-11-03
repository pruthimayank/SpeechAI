"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { 
  ArrowLeft, Phone, PhoneCall, Clock, DollarSign, Loader2, 
  RefreshCw, BarChart3, Settings, Mic, Brain, BookOpen, ExternalLink,
  AlertCircle, FileText, Link as LinkIcon, File
} from "lucide-react";
import { useClientAuth } from "@/hooks/useClientAuth";
import { useRetellAgents } from "@/hooks/useRetellAgents";
import { 
  getAgentCalls, 
  getAgentAnalytics,
  type RetellCall,
  type RetellAnalytics
} from "@/lib/retellApi";
import { Toast, useToast } from "@/components/ui/toast";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useChartColors } from "@/lib/chartColors";

export default function AgentDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const agentId = params.agentId as string;
  
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const { agents, loading: agentsLoading, refresh } = useRetellAgents();
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();
  const chartColors = useChartColors();
  
  const [calls, setCalls] = useState<RetellCall[]>([]);
  const [analytics, setAnalytics] = useState<RetellAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [analyticsPeriod, setAnalyticsPeriod] = useState<'7d' | '30d' | '90d'>('30d');

  // Find agent from the list
  const agent = agents.find(a => a.id === agentId);

  const fetchCallsAndAnalytics = async () => {
    if (!agent) return;
    
    try {
      setLoading(true);
      setError('');
      
      // TODO: Replace with actual API calls
      // const [callsData, analyticsData] = await Promise.all([
      //   getAgentCalls(agent.retell_agent_id, { limit: 10 }),
      //   getAgentAnalytics(agent.retell_agent_id, analyticsPeriod),
      // ]);
      // setCalls(callsData.calls);
      // setAnalytics(analyticsData);
      
      // Dummy data for now
      await new Promise(resolve => setTimeout(resolve, 500));
      setCalls([]);
      setAnalytics(null);
    } catch (err: any) {
      console.error('Error fetching agent data:', err);
      setError(err.message || 'Failed to fetch agent data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !agentsLoading && agent) {
      fetchCallsAndAnalytics();
    }
  }, [agentId, authLoading, agentsLoading, analyticsPeriod, agent]);

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  if (authLoading || agentsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading agent details...</p>
        </div>
      </div>
    );
  }

  if (error || !agent) {
    return (
      <DashboardLayout user={authUser}>
        <div className="max-w-4xl mx-auto mt-10">
          <Card className="border-red-500 bg-red-50 dark:bg-red-950">
            <CardContent className="pt-6 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-red-600 dark:text-red-400 font-semibold">
                  {error || 'Agent not found'}
                </p>
                <Button
                  variant="link"
                  onClick={() => router.push('/phone/dashboard')}
                  className="text-red-600 hover:text-red-700 p-0 h-auto mt-2"
                >
                  Return to Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={authUser}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => router.push('/phone/dashboard')}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold">{agent.name}</h1>
                <Badge variant={agent.status === 'active' ? 'default' : 'secondary'}>
                  {agent.status}
                </Badge>
              </div>
              <p className="text-muted-foreground mt-1 capitalize">
                {agent.type.replace(/-/g, ' ')} • {agent.retell_agent_id}
              </p>
            </div>
          </div>
          <Button variant="outline" onClick={refresh} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Calls</CardTitle>
              <PhoneCall className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{agent.stats.total_calls}</div>
              <p className="text-xs text-muted-foreground">
                {agent.stats.calls_today} today
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatDuration(agent.stats.avg_duration)}
              </div>
              <p className="text-xs text-muted-foreground">Per call</p>
            </CardContent>
          </Card>

        

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {agent.stats.success_rate.toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground">Call completion</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs: Agent Config, LLM, Voice, Knowledge Base, Analytics */}
        <Tabs defaultValue="agent" className="space-y-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="agent">Agent Config</TabsTrigger>
            <TabsTrigger value="llm">LLM</TabsTrigger>
            <TabsTrigger value="voice">Voice</TabsTrigger>
            <TabsTrigger value="knowledge">Knowledge Base</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Agent Configuration Tab */}
          <TabsContent value="agent" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  <CardTitle>Agent Configuration</CardTitle>
                </div>
                <CardDescription>
                  Settings from Retell agent.retrieve()
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {agent.agent_config ? (
                  <>
                    {/* Basic Info */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Basic Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-muted-foreground">Agent ID</Label>
                          <p className="font-mono text-sm">{agent.agent_config.agent_id}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Language</Label>
                          <p>{agent.agent_config.language}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Voice ID</Label>
                          <p className="font-mono text-sm">{agent.agent_config.voice_id}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Webhook URL</Label>
                          <p className="text-sm truncate">{agent.agent_config.webhook_url || 'Not configured'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Behavior Settings */}
                    <div className="space-y-4 pt-4 border-t">
                      <h3 className="text-lg font-semibold">Behavior Settings</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-muted-foreground">Responsiveness</Label>
                          <p>{(agent.agent_config.responsiveness * 100).toFixed(0)}%</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Interruption Sensitivity</Label>
                          <p>{(agent.agent_config.interruption_sensitivity * 100).toFixed(0)}%</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Backchannel</Label>
                          <p>{agent.agent_config.enable_backchannel ? '✅ Enabled' : '❌ Disabled'}</p>
                        </div>
                        {agent.agent_config.enable_backchannel && (
                          <div>
                            <Label className="text-muted-foreground">Backchannel Words</Label>
                            <p className="text-sm">{agent.agent_config.backchannel_words.join(', ')}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Call Control */}
                    <div className="space-y-4 pt-4 border-t">
                      <h3 className="text-lg font-semibold">Call Control</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-muted-foreground">End Call After Silence</Label>
                          <p>{agent.agent_config.end_call_after_silence_ms ? `${agent.agent_config.end_call_after_silence_ms / 1000}s` : 'Not set'}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Max Call Duration</Label>
                          <p>{agent.agent_config.max_call_duration_ms ? `${agent.agent_config.max_call_duration_ms / 60000}min` : 'Not set'}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Ambient Sound</Label>
                          <p className="capitalize">{agent.agent_config.ambient_sound || 'None'}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Transcription Formatting</Label>
                          <p>{agent.agent_config.enable_transcription_formatting ? '✅ Enabled' : '❌ Disabled'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Boosted Keywords */}
                    {agent.agent_config.boosted_keywords && agent.agent_config.boosted_keywords.length > 0 && (
                      <div className="space-y-2 pt-4 border-t">
                        <Label className="text-muted-foreground">Boosted Keywords</Label>
                        <div className="flex flex-wrap gap-2">
                          {agent.agent_config.boosted_keywords.map((keyword, idx) => (
                            <Badge key={idx} variant="secondary">{keyword}</Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No agent configuration available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* LLM Configuration Tab */}
          <TabsContent value="llm" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  <CardTitle>LLM Configuration</CardTitle>
                </div>
                <CardDescription>
                  Settings from Retell llm.retrieve()
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {agent.llm_config ? (
                  <>
                    {/* Model Settings */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Model Settings</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-muted-foreground">LLM ID</Label>
                          <p className="font-mono text-sm">{agent.llm_config.llm_id}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Type</Label>
                          <p className="capitalize">{agent.llm_config.llm_type}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Model</Label>
                          <p>{agent.llm_config.model}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Temperature</Label>
                          <p>{agent.llm_config.temperature}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Max Tokens</Label>
                          <p>{agent.llm_config.max_tokens}</p>
                        </div>
                      </div>
                    </div>

                    {/* Prompt */}
                    {agent.llm_config.general_prompt && (
                      <div className="space-y-2 pt-4 border-t">
                        <Label className="text-muted-foreground">General Prompt</Label>
                        <div className="bg-muted p-4 rounded-md">
                          <p className="text-sm whitespace-pre-wrap">{agent.llm_config.general_prompt}</p>
                        </div>
                      </div>
                    )}

                    {/* Begin Message */}
                    {agent.llm_config.begin_message && (
                      <div className="space-y-2 pt-4 border-t">
                        <Label className="text-muted-foreground">Begin Message</Label>
                        <div className="bg-muted p-4 rounded-md">
                          <p className="text-sm">{agent.llm_config.begin_message}</p>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No LLM configuration available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Voice Configuration Tab */}
          <TabsContent value="voice" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Mic className="h-5 w-5" />
                  <CardTitle>Voice Configuration</CardTitle>
                </div>
                <CardDescription>
                  Settings from Retell voice.retrieve()
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {agent.voice_config ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-muted-foreground">Voice ID</Label>
                        <p className="font-mono text-sm">{agent.voice_config.voice_id}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Voice Name</Label>
                        <p>{agent.voice_config.voice_name}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Provider</Label>
                        <p className="capitalize">{agent.voice_config.provider}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Type</Label>
                        <p className="capitalize">{agent.voice_config.voice_type}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Language</Label>
                        <p>{agent.voice_config.language}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Gender</Label>
                        <p className="capitalize">{agent.voice_config.gender || 'N/A'}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Accent</Label>
                        <p className="capitalize">{agent.voice_config.accent || 'N/A'}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Age</Label>
                        <p className="capitalize">{agent.voice_config.age?.replace('-', ' ') || 'N/A'}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Speed</Label>
                        <p>{agent.voice_config.speed ? `${agent.voice_config.speed}x` : 'Default'}</p>
                      </div>
                    </div>

                    {/* Sample Audio */}
                    {agent.voice_config.sample_audio_url && (
                      <div className="space-y-2 pt-4 border-t">
                        <Label className="text-muted-foreground">Sample Audio</Label>
                        <audio controls className="w-full">
                          <source src={agent.voice_config.sample_audio_url} type="audio/mpeg" />
                          Your browser does not support the audio element.
                        </audio>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No voice configuration available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Knowledge Base Tab */}
          <TabsContent value="knowledge" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  <CardTitle>Knowledge Base</CardTitle>
                </div>
                <CardDescription>
                  Data from Retell knowledge_base.retrieve()
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {agent.knowledge_base ? (
                  <>
                    {/* KB Info */}
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold">{agent.knowledge_base.knowledge_base_name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {agent.knowledge_base.total_items} items • Created {formatTimestamp(agent.knowledge_base.created_at)}
                        </p>
                      </div>
                    </div>

                    {/* Text Items */}
                    {agent.knowledge_base.texts && agent.knowledge_base.texts.length > 0 && (
                      <div className="space-y-3 pt-4 border-t">
                        <h4 className="font-semibold flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          Text Documents ({agent.knowledge_base.texts.length})
                        </h4>
                        {agent.knowledge_base.texts.map((text) => (
                          <Card key={text.id} className="border-l-4 border-l-primary">
                            <CardHeader className="pb-3">
                              <CardTitle className="text-base">{text.title}</CardTitle>
                              <CardDescription>Added {formatTimestamp(text.created_at)}</CardDescription>
                            </CardHeader>
                            <CardContent>
                              <p className="text-sm text-muted-foreground line-clamp-2">{text.text}</p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}

                    {/* URL Items */}
                    {agent.knowledge_base.urls && agent.knowledge_base.urls.length > 0 && (
                      <div className="space-y-3 pt-4 border-t">
                        <h4 className="font-semibold flex items-center gap-2">
                          <LinkIcon className="h-4 w-4" />
                          URLs ({agent.knowledge_base.urls.length})
                        </h4>
                        {agent.knowledge_base.urls.map((url) => (
                          <Card key={url.id} className="border-l-4 border-l-blue-500">
                            <CardHeader className="pb-3">
                              <div className="flex items-center justify-between">
                                <div>
                                  <CardTitle className="text-base">{url.title || 'URL'}</CardTitle>
                                  <CardDescription>Added {formatTimestamp(url.created_at)}</CardDescription>
                                </div>
                                <Button variant="ghost" size="icon" asChild>
                                  <a href={url.url} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="h-4 w-4" />
                                  </a>
                                </Button>
                              </div>
                            </CardHeader>
                            <CardContent>
                              <p className="text-sm text-muted-foreground truncate">{url.url}</p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}

                    {/* File Items */}
                    {agent.knowledge_base.files && agent.knowledge_base.files.length > 0 && (
                      <div className="space-y-3 pt-4 border-t">
                        <h4 className="font-semibold flex items-center gap-2">
                          <File className="h-4 w-4" />
                          Files ({agent.knowledge_base.files.length})
                        </h4>
                        {agent.knowledge_base.files.map((file) => (
                          <Card key={file.id} className="border-l-4 border-l-green-500">
                            <CardHeader className="pb-3">
                              <div className="flex items-center justify-between">
                                <div>
                                  <CardTitle className="text-base">{file.file_name}</CardTitle>
                                  <CardDescription>
                                    {file.file_type} • Added {formatTimestamp(file.created_at)}
                                  </CardDescription>
                                </div>
                                <Button variant="ghost" size="icon" asChild>
                                  <a href={file.file_url} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="h-4 w-4" />
                                  </a>
                                </Button>
                              </div>
                            </CardHeader>
                          </Card>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No knowledge base configured</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  <CardTitle>Call Analytics</CardTitle>
                </div>
                <CardDescription>
                  Performance metrics and trends
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-center py-8">
                  Analytics charts will be displayed here when backend is connected
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      <Toast show={showToast} message={toastMessage} onClose={hideToast} />
    </DashboardLayout>
  );
}
