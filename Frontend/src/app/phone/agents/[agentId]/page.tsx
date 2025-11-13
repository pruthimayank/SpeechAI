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
  ArrowLeft, Loader2, RefreshCw, Settings, Mic, Brain, 
  AlertCircle, Clock, BarChart3, Phone
} from "lucide-react";
import { useClientAuth } from "@/hooks/useClientAuth";
import { useBolnaAgents } from "@/hooks/useBolnaAgents";
import { 
  getAgentExecutions,
  type BolnaExecution
} from "@/lib/bolnaApi";
import { Toast, useToast } from "@/components/ui/toast";

export default function AgentDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const agentId = params.agentId as string;
  
  const { user: authUser, loading: authLoading } = useClientAuth(true);
  const { agents, loading: agentsLoading, refresh } = useBolnaAgents();
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();
  
  const [executions, setExecutions] = useState<BolnaExecution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Find agent from the list
  const agent = agents.find(a => a.id === agentId);
  
  // Get first task for configuration display
  const firstTask = agent?.tasks?.[0];
  const llmConfig = firstTask?.tools_config?.llm_agent;
  const synthesizerConfig = firstTask?.tools_config?.synthesizer;
  const transcriberConfig = firstTask?.tools_config?.transcriber;
  const taskConfig = firstTask?.task_config;

  const fetchExecutions = async () => {
    if (!agent) return;
    
    try {
      setLoading(true);
      setError('');
      
      // TODO: Uncomment when backend is ready
      // const executionsData = await getAgentExecutions(agent.id, { limit: 10 });
      // setExecutions(executionsData.executions);
      
      // Dummy data for now
      await new Promise(resolve => setTimeout(resolve, 500));
      setExecutions([]);
    } catch (err: any) {
      console.error('Error fetching agent data:', err);
      setError(err.message || 'Failed to fetch agent data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !agentsLoading && agent) {
      fetchExecutions();
    }
  }, [agentId, authLoading, agentsLoading, agent]);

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
                <h1 className="text-3xl font-bold">{agent.agent_name}</h1>
                <Badge variant={agent.agent_status === 'processed' ? 'default' : 'secondary'}>
                  {agent.agent_status}
                </Badge>
              </div>
              <p className="text-muted-foreground mt-1 capitalize">
                {agent.agent_type.replace(/-/g, ' ')} • {agent.id}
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
              <CardTitle className="text-sm font-medium">Total Executions</CardTitle>
              <Phone className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{agent.stats?.total_executions || 0}</div>
              <p className="text-xs text-muted-foreground">
                {agent.stats?.executions_today || 0} today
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
                {agent.stats?.avg_duration ? `${Math.floor(agent.stats.avg_duration / 60)}m` : '0m'}
              </div>
              <p className="text-xs text-muted-foreground">Per execution</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {agent.stats?.success_rate?.toFixed(1) || 0}%
              </div>
              <p className="text-xs text-muted-foreground">Completion rate</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold capitalize">{agent.agent_status}</div>
              <p className="text-xs text-muted-foreground">Agent status</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs: Agent Config, LLM, Synthesizer, Transcriber, Task Config */}
        <Tabs defaultValue="agent" className="space-y-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="agent">Agent</TabsTrigger>
            <TabsTrigger value="llm">LLM</TabsTrigger>
            <TabsTrigger value="synthesizer">Voice</TabsTrigger>
            <TabsTrigger value="transcriber">STT</TabsTrigger>
            <TabsTrigger value="task">Task Config</TabsTrigger>
          </TabsList>

          {/* Agent Tab */}
          <TabsContent value="agent" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  <CardTitle>Agent Configuration</CardTitle>
                </div>
                <CardDescription>
                  Basic agent information and settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Basic Info */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Basic Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground">Agent ID</Label>
                      <p className="font-mono text-sm">{agent.id}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Agent Name</Label>
                      <p>{agent.agent_name}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Type</Label>
                      <p className="capitalize">{agent.agent_type.replace('-', ' ')}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Status</Label>
                      <Badge variant={agent.agent_status === 'processed' ? 'default' : 'secondary'}>
                        {agent.agent_status}
                      </Badge>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Created At</Label>
                      <p className="text-sm">{formatTimestamp(agent.created_at)}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Last Updated</Label>
                      <p className="text-sm">{formatTimestamp(agent.updated_at)}</p>
                    </div>
                  </div>
                </div>

                {/* System Prompt */}
                {agent.agent_prompts && Object.keys(agent.agent_prompts).length > 0 && (
                  <div className="space-y-2 pt-4 border-t">
                    <Label className="text-muted-foreground">System Prompt</Label>
                    <div className="bg-muted p-4 rounded-md">
                      <p className="text-sm whitespace-pre-wrap">
                        {agent.agent_prompts[Object.keys(agent.agent_prompts)[0]]?.system_prompt || 'No prompt configured'}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* LLM Tab */}
          <TabsContent value="llm" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  <CardTitle>LLM Configuration</CardTitle>
                </div>
                <CardDescription>
                  Language model settings and configuration
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {llmConfig ? (
                  <>
                    {/* Model Settings */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Model Settings</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-muted-foreground">Agent Type</Label>
                          <p className="capitalize">{llmConfig.agent_type}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Flow Type</Label>
                          <p className="capitalize">{llmConfig.agent_flow_type}</p>
                        </div>
                        {llmConfig.llm_config && (
                          <>
                            <div>
                              <Label className="text-muted-foreground">Provider</Label>
                              <p className="capitalize">{llmConfig.llm_config.provider}</p>
                            </div>
                            <div>
                              <Label className="text-muted-foreground">Model</Label>
                              <p>{llmConfig.llm_config.model}</p>
                            </div>
                            <div>
                              <Label className="text-muted-foreground">Temperature</Label>
                              <p>{llmConfig.llm_config.temperature}</p>
                            </div>
                            <div>
                              <Label className="text-muted-foreground">Max Tokens</Label>
                              <p>{llmConfig.llm_config.max_tokens}</p>
                            </div>
                            <div>
                              <Label className="text-muted-foreground">Top P</Label>
                              <p>{llmConfig.llm_config.top_p}</p>
                            </div>
                            <div>
                              <Label className="text-muted-foreground">Frequency Penalty</Label>
                              <p>{llmConfig.llm_config.frequency_penalty}</p>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Routes */}
                    {llmConfig.routes && llmConfig.routes.routes && llmConfig.routes.routes.length > 0 && (
                      <div className="space-y-3 pt-4 border-t">
                        <h3 className="text-lg font-semibold">Routes ({llmConfig.routes.routes.length})</h3>
                        {llmConfig.routes.routes.map((route, idx) => (
                          <Card key={idx} className="border-l-4 border-l-primary">
                            <CardHeader className="pb-3">
                              <CardTitle className="text-base capitalize">{route.route_name}</CardTitle>
                              <CardDescription>Threshold: {route.score_threshold}</CardDescription>
                            </CardHeader>
                            <CardContent>
                              <div className="space-y-2">
                                <div>
                                  <Label className="text-muted-foreground text-xs">Response</Label>
                                  <p className="text-sm">{route.response}</p>
                                </div>
                                <div>
                                  <Label className="text-muted-foreground text-xs">Utterances</Label>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {route.utterances.map((utterance, i) => (
                                      <Badge key={i} variant="secondary" className="text-xs">
                                        "{utterance}"
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No LLM configuration available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Synthesizer Tab */}
          <TabsContent value="synthesizer" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Mic className="h-5 w-5" />
                  <CardTitle>Voice Synthesizer</CardTitle>
                </div>
                <CardDescription>
                  Text-to-speech configuration
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {synthesizerConfig ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground">Provider</Label>
                      <p className="capitalize">{synthesizerConfig.provider}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Voice</Label>
                      <p>{synthesizerConfig.provider_config.voice}</p>
                    </div>
                    {synthesizerConfig.provider_config.engine && (
                      <div>
                        <Label className="text-muted-foreground">Engine</Label>
                        <p className="capitalize">{synthesizerConfig.provider_config.engine}</p>
                      </div>
                    )}
                    <div>
                      <Label className="text-muted-foreground">Language</Label>
                      <p>{synthesizerConfig.provider_config.language}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Sampling Rate</Label>
                      <p>{synthesizerConfig.provider_config.sampling_rate} Hz</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Audio Format</Label>
                      <p className="uppercase">{synthesizerConfig.audio_format}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Streaming</Label>
                      <p>{synthesizerConfig.stream ? '✅ Enabled' : '❌ Disabled'}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Buffer Size</Label>
                      <p>{synthesizerConfig.buffer_size} ms</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No synthesizer configuration available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Transcriber Tab */}
          <TabsContent value="transcriber" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Mic className="h-5 w-5" />
                  <CardTitle>Speech Transcriber</CardTitle>
                </div>
                <CardDescription>
                  Speech-to-text configuration
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {transcriberConfig ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground">Provider</Label>
                      <p className="capitalize">{transcriberConfig.provider}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Model</Label>
                      <p>{transcriberConfig.model}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Language</Label>
                      <p>{transcriberConfig.language}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Streaming</Label>
                      <p>{transcriberConfig.stream ? '✅ Enabled' : '❌ Disabled'}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Sampling Rate</Label>
                      <p>{transcriberConfig.sampling_rate} Hz</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Encoding</Label>
                      <p className="uppercase">{transcriberConfig.encoding}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Endpointing</Label>
                      <p>{transcriberConfig.endpointing} ms</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No transcriber configuration available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Task Config Tab */}
          <TabsContent value="task" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  <CardTitle>Task Configuration</CardTitle>
                </div>
                <CardDescription>
                  Call behavior and control settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {taskConfig ? (
                  <>
                    {/* Call Control */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Call Control</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-muted-foreground">Hangup After Silence</Label>
                          <p>{taskConfig.hangup_after_silence}s</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Call Terminate</Label>
                          <p>{taskConfig.call_terminate}s</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Incremental Delay</Label>
                          <p>{taskConfig.incremental_delay} ms</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Words for Interruption</Label>
                          <p>{taskConfig.number_of_words_for_interruption}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Hangup After LLM Call</Label>
                          <p>{taskConfig.hangup_after_LLMCall ? '✅ Yes' : '❌ No'}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Voicemail</Label>
                          <p>{taskConfig.voicemail ? '✅ Enabled' : '❌ Disabled'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Backchanneling */}
                    <div className="space-y-4 pt-4 border-t">
                      <h3 className="text-lg font-semibold">Backchanneling</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-muted-foreground">Enabled</Label>
                          <p>{taskConfig.backchanneling ? '✅ Yes' : '❌ No'}</p>
                        </div>
                        {taskConfig.backchanneling && (
                          <>
                            <div>
                              <Label className="text-muted-foreground">Message Gap</Label>
                              <p>{taskConfig.backchanneling_message_gap}s</p>
                            </div>
                            <div>
                              <Label className="text-muted-foreground">Start Delay</Label>
                              <p>{taskConfig.backchanneling_start_delay}s</p>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Ambient Noise */}
                    <div className="space-y-4 pt-4 border-t">
                      <h3 className="text-lg font-semibold">Ambient Settings</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-muted-foreground">Ambient Noise</Label>
                          <p>{taskConfig.ambient_noise ? '✅ Enabled' : '❌ Disabled'}</p>
                        </div>
                        {taskConfig.ambient_noise && taskConfig.ambient_noise_track && (
                          <div>
                            <Label className="text-muted-foreground">Track</Label>
                            <p className="capitalize">{taskConfig.ambient_noise_track.replace('-', ' ')}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Inbound Settings */}
                    <div className="space-y-4 pt-4 border-t">
                      <h3 className="text-lg font-semibold">Inbound Settings</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-muted-foreground">Inbound Limit</Label>
                          <p>{taskConfig.inbound_limit === -1 ? 'Unlimited' : taskConfig.inbound_limit}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Disallow Unknown Numbers</Label>
                          <p>{taskConfig.disallow_unknown_numbers ? '✅ Yes' : '❌ No'}</p>
                        </div>
                      </div>
                      {taskConfig.whitelist_phone_numbers && taskConfig.whitelist_phone_numbers.length > 0 && (
                        <div>
                          <Label className="text-muted-foreground">Whitelist Numbers</Label>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {taskConfig.whitelist_phone_numbers.map((number, idx) => (
                              <Badge key={idx} variant="secondary">
                                {number}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No task configuration available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Recent Executions */}
        {executions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Executions</CardTitle>
              <CardDescription>Latest agent executions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {executions.map((execution) => (
                  <Card key={execution.execution_id}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{execution.execution_id}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatTimestamp(execution.created_at)}
                          </p>
                        </div>
                        <Badge variant={execution.status === 'completed' ? 'default' : 'secondary'}>
                          {execution.status}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      <Toast show={showToast} message={toastMessage} onClose={hideToast} />
    </DashboardLayout>
  );
}
