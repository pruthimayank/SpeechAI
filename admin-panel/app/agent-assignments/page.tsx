"use client";

import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Users, Search, Plus, Trash2, Loader2, Link as LinkIcon, CheckCircle, XCircle } from "lucide-react";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import {
  getAllAssignments,
  getAvailableBolnaAgents,
  assignAgentToClient,
  deleteAssignment,
  updateAssignment,
  type AgentAssignment,
  type BolnaAgent,
} from "@/lib/bolnaAssignmentsApi";
import { getAllClients, type Client } from "@/lib/clientsApi";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";

export default function AgentAssignmentsPage() {
  const { admin, loading: authLoading } = useAdminAuth(true);
  const [assignments, setAssignments] = useState<AgentAssignment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [availableAgents, setAvailableAgents] = useState<BolnaAgent[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal states
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<AgentAssignment | null>(null);

  // Form states
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [selectedAgentId, setSelectedAgentId] = useState<string>("");
  const [assignmentNotes, setAssignmentNotes] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && admin) {
      loadData();
    }
  }, [authLoading, admin]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [assignmentsData, clientsData, agentsData] = await Promise.all([
        getAllAssignments(),
        getAllClients(),
        getAvailableBolnaAgents(),
      ]);

      setAssignments(assignmentsData.assignments);
      setClients(clientsData);
      setAvailableAgents(agentsData.agents);
    } catch (err: any) {
      console.error("Error loading data:", err);
      setError(err.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleAssignAgent = async () => {
    if (!selectedClientId || !selectedAgentId) {
      setError("Please select both client and agent");
      return;
    }

    const selectedAgent = availableAgents.find((a) => a.id === selectedAgentId);
    if (!selectedAgent) {
      setError("Selected agent not found");
      return;
    }

    try {
      setFormLoading(true);
      setError("");

      await assignAgentToClient({
        client_id: parseInt(selectedClientId),
        bolna_agent_id: selectedAgentId,
        agent_name: selectedAgent.agent_name,
        is_active: isActive,
        notes: assignmentNotes,
      });

      setShowAssignModal(false);
      resetForm();
      await loadData();
    } catch (err: any) {
      console.error("Error assigning agent:", err);
      setError(err.message || "Failed to assign agent");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteAssignment = async () => {
    if (!selectedAssignment) return;

    try {
      setFormLoading(true);
      setError("");

      await deleteAssignment(selectedAssignment.id);

      setShowDeleteModal(false);
      setSelectedAssignment(null);
      await loadData();
    } catch (err: any) {
      console.error("Error deleting assignment:", err);
      setError(err.message || "Failed to delete assignment");
    } finally {
      setFormLoading(false);
    }
  };

  const handleToggleActive = async (assignment: AgentAssignment) => {
    try {
      await updateAssignment(assignment.id, {
        is_active: !assignment.is_active,
      });
      await loadData();
    } catch (err: any) {
      console.error("Error updating assignment:", err);
      setError(err.message || "Failed to update assignment");
    }
  };

  const resetForm = () => {
    setSelectedClientId("");
    setSelectedAgentId("");
    setAssignmentNotes("");
    setIsActive(true);
  };

  const openAssignModal = () => {
    resetForm();
    setShowAssignModal(true);
  };

  const openDeleteModal = (assignment: AgentAssignment) => {
    setSelectedAssignment(assignment);
    setShowDeleteModal(true);
  };

  // Filter assignments
  const filteredAssignments = assignments.filter(
    (assignment) =>
      assignment.client_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      assignment.client_email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      assignment.agent_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      assignment.bolna_agent_id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Get assigned agent IDs for current client
  const getAssignedAgentIds = (clientId: string): string[] => {
    return assignments
      .filter((a) => a.client_id.toString() === clientId)
      .map((a) => a.bolna_agent_id);
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <AdminLayout admin={admin}>
      <div className="space-y-8">
        {/* Header with Gradient */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 p-8 text-white shadow-2xl">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                  <LinkIcon className="h-6 w-6" />
                </div>
                <h1 className="text-4xl font-bold">Agent Assignments</h1>
              </div>
              <p className="text-white/90 text-lg">
                Connect Bolna AI agents with your clients for powerful voice experiences
              </p>
            </div>
            <Button 
              onClick={openAssignModal} 
              size="lg"
              className="gap-2 bg-white text-purple-600 hover:bg-white/90 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
            >
              <Plus className="h-5 w-5" />
              Assign New Agent
            </Button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-4 border border-red-500 bg-red-50 dark:bg-red-950/20 rounded-lg text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Assignments</CardTitle>
              <LinkIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{assignments.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Assignments</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {assignments.filter((a) => a.is_active).length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Available Agents</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{availableAgents.length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by client name, email, or agent..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1"
              />
            </div>
          </CardContent>
        </Card>

        {/* Assignments Table */}
        <Card>
          <CardHeader>
            <CardTitle>Agent Assignments</CardTitle>
            <CardDescription>Manage which agents are assigned to which clients</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Agent Name</TableHead>
                    <TableHead>Agent ID</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAssignments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No assignments found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredAssignments.map((assignment) => (
                      <TableRow key={assignment.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{assignment.client_name}</p>
                            <p className="text-sm text-muted-foreground">
                              {assignment.client_email}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>{assignment.agent_name}</TableCell>
                        <TableCell>
                          <code className="text-xs bg-muted px-2 py-1 rounded">
                            {assignment.bolna_agent_id.substring(0, 8)}...
                          </code>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={assignment.is_active}
                              onCheckedChange={() => handleToggleActive(assignment)}
                            />
                            <Badge variant={assignment.is_active ? "default" : "secondary"}>
                              {assignment.is_active ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          {new Date(assignment.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openDeleteModal(assignment)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Assign Agent Modal */}
      <Dialog open={showAssignModal} onOpenChange={setShowAssignModal}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Assign Agent to Client</DialogTitle>
            <DialogDescription>
              Select a client and an agent to create a new assignment
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Client *</Label>
              <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id.toString()}>
                      {client.name} ({client.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Bolna Agent *</Label>
              <Select value={selectedAgentId} onValueChange={setSelectedAgentId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select agent" />
                </SelectTrigger>
                <SelectContent>
                  {availableAgents.map((agent) => {
                    const assignedIds = selectedClientId
                      ? getAssignedAgentIds(selectedClientId)
                      : [];
                    const isAssigned = assignedIds.includes(agent.id);

                    return (
                      <SelectItem
                        key={agent.id}
                        value={agent.id}
                        disabled={isAssigned}
                      >
                        {agent.agent_name}
                        {isAssigned && " (Already assigned)"}
                        {agent.agent_status === "processed" && " ✓"}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Notes (Optional)</Label>
              <Textarea
                placeholder="Add any notes about this assignment..."
                value={assignmentNotes}
                onChange={(e) => setAssignmentNotes(e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch checked={isActive} onCheckedChange={setIsActive} id="is-active" />
              <Label htmlFor="is-active">Active</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAssignModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssignAgent} disabled={formLoading}>
              {formLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Assigning...
                </>
              ) : (
                "Assign Agent"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Assignment</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this assignment? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          {selectedAssignment && (
            <div className="py-4 space-y-2">
              <p className="text-sm">
                <span className="font-semibold">Client:</span> {selectedAssignment.client_name}
              </p>
              <p className="text-sm">
                <span className="font-semibold">Agent:</span> {selectedAssignment.agent_name}
              </p>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteModal(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAssignment}
              disabled={formLoading}
            >
              {formLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete Assignment"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

