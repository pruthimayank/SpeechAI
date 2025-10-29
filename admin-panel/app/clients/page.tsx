"use client";

import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Users, Search, Plus, Edit, Trash2, Eye, Loader2, X } from "lucide-react";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { 
  getAllClients, 
  createClient, 
  updateClient, 
  deleteClient, 
  type Client,
  type CreateClientRequest,
  type UpdateClientRequest 
} from "@/lib/clientsApi";
import { getAllPlans, type SubscriptionPlan } from "@/lib/plansApi";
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

export default function ClientsPage() {
  const { admin, loading: authLoading } = useAdminAuth(true);
  const [clients, setClients] = useState<Client[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [submitting, setSubmitting] = useState(false);
  
  // Form states
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    subscription_plan_id: "",
    subscription_expires_at: "",
    is_active: true,
  });

  useEffect(() => {
    fetchData();
  }, [authLoading, admin]);

  async function fetchData() {
    if (authLoading || !admin) return;
    
    try {
      setLoading(true);
      const [clientsData, plansData] = await Promise.all([
        getAllClients(),
        getAllPlans(),
      ]);
      setClients(clientsData);
      setPlans(plansData);
    } catch (err: any) {
      setError(err.message || "Failed to fetch data");
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleAddClient = async () => {
    try {
      setSubmitting(true);
      const clientData: CreateClientRequest = {
        name: formData.name,
        username: formData.username,
        email: formData.email,
        password: formData.password,
        subscription_plan_id: formData.subscription_plan_id && formData.subscription_plan_id !== "none" 
          ? parseInt(formData.subscription_plan_id) 
          : undefined,
      };
      
      await createClient(clientData);
      await fetchData();
      setShowAddModal(false);
      resetForm();
    } catch (err: any) {
      alert(err.message || "Failed to create client");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateClient = async () => {
    if (!selectedClient?.id) return;
    
    try {
      setSubmitting(true);
      const updateData: UpdateClientRequest = {
        name: formData.name || undefined,
        email: formData.email || undefined,
        password: formData.password || undefined,
        subscription_plan_id: formData.subscription_plan_id && formData.subscription_plan_id !== "none"
          ? parseInt(formData.subscription_plan_id) 
          : undefined,
        subscription_expires_at: formData.subscription_expires_at 
          ? new Date(formData.subscription_expires_at).toISOString()
          : undefined,
        is_active: formData.is_active,
      };
      
      await updateClient(selectedClient.id, updateData);
      await fetchData();
      setShowEditModal(false);
      resetForm();
    } catch (err: any) {
      alert(err.message || "Failed to update client");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteClient = async () => {
    if (!selectedClient?.id) return;
    
    try {
      setSubmitting(true);
      await deleteClient(selectedClient.id);
      await fetchData();
      setShowDeleteModal(false);
      setSelectedClient(null);
    } catch (err: any) {
      alert(err.message || "Failed to delete client");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      username: "",
      email: "",
      password: "",
      subscription_plan_id: "none",
      subscription_expires_at: "",
      is_active: true,
    });
    setSelectedClient(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowAddModal(true);
  };

  const openEditModal = (client: Client) => {
    setSelectedClient(client);
    // Format subscription_expires_at for datetime-local input (YYYY-MM-DDTHH:mm)
    let expiresAtStr = "";
    if (client.subscription_expires_at) {
      try {
        const date = new Date(client.subscription_expires_at);
        expiresAtStr = date.toISOString().slice(0, 16); // Remove seconds and timezone
      } catch (e) {
        expiresAtStr = "";
      }
    }
    setFormData({
      name: client.name,
      username: client.username,
      email: client.email,
      password: "",
      subscription_plan_id: client.subscription_plan?.id.toString() || "none",
      subscription_expires_at: expiresAtStr,
      is_active: client.is_active !== false,
    });
    setShowEditModal(true);
  };

  const openViewModal = (client: Client) => {
    setSelectedClient(client);
    setShowViewModal(true);
  };

  const openDeleteModal = (client: Client) => {
    setSelectedClient(client);
    setShowDeleteModal(true);
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading clients...</p>
        </div>
      </div>
    );
  }

  const filteredClients = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = [
    { title: "Total Clients", value: clients.length.toString() },
    { title: "Active", value: clients.filter((c) => c.is_active !== false).length.toString() },
    { title: "With Plans", value: clients.filter((c) => c.subscription_plan).length.toString() },
    { title: "Without Plans", value: clients.filter((c) => !c.subscription_plan).length.toString() },
  ];

  return (
    <AdminLayout admin={admin}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Clients</h1>
            <p className="text-muted-foreground mt-1">
              Manage all your clients and their accounts
            </p>
          </div>
          <Button className="gap-2" onClick={openAddModal}>
            <Plus className="h-4 w-4" />
            Add Client
          </Button>
        </div>

        {/* Error Message */}
        {error && (
          <Card className="border-red-500 bg-red-50 dark:bg-red-950">
            <CardContent className="pt-6">
              <p className="text-red-600 dark:text-red-400">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Search clients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Clients Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Clients ({filteredClients.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredClients.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">
                  {searchQuery ? "No clients found matching your search." : "No clients yet. Add your first client to get started."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredClients.map((client) => (
                  <div
                    key={client.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold">
                        {client.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold">{client.name}</p>
                        <p className="text-sm text-muted-foreground">{client.email}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="text-right space-y-1">
                        {client.subscription_plan ? (
                          <Badge variant="outline">{client.subscription_plan.name}</Badge>
                        ) : (
                          <Badge variant="secondary">No Plan</Badge>
                        )}
                        {client.subscription_expires_at && (
                          <div className="text-xs">
                            <Badge 
                              variant={new Date(client.subscription_expires_at) < new Date() ? "destructive" : "secondary"}
                              className="text-xs"
                            >
                              Expires: {new Date(client.subscription_expires_at).toLocaleDateString()}
                            </Badge>
                          </div>
                        )}
                      </div>
                      
                      <Badge variant={client.is_active !== false ? "default" : "destructive"}>
                        {client.is_active !== false ? "Active" : "Inactive"}
                      </Badge>
                      
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openViewModal(client)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => openEditModal(client)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600" onClick={() => openDeleteModal(client)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Client Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Client</DialogTitle>
            <DialogDescription>
              Create a new client account. An API key will be generated automatically.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="John Doe"
              />
            </div>
            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="johndoe"
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="john@example.com"
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
              />
            </div>
            <div>
              <Label htmlFor="plan">Subscription Plan (Optional)</Label>
              <Select
                value={formData.subscription_plan_id || "none"}
                onValueChange={(value) => setFormData({ ...formData, subscription_plan_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a plan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Plan</SelectItem>
                  {plans.map((plan) => (
                    <SelectItem key={plan.id} value={plan.id.toString()}>
                      {plan.name} - ${plan.price}/month
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddClient} disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Client"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Client Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Client</DialogTitle>
            <DialogDescription>
              Update client information. Leave password empty to keep current password.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-name">Name</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="edit-email">Email</Label>
              <Input
                id="edit-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="edit-password">Password (leave empty to keep current)</Label>
              <Input
                id="edit-password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
              />
            </div>
            <div>
              <Label htmlFor="edit-plan">Subscription Plan</Label>
              <Select
                value={formData.subscription_plan_id || "none"}
                onValueChange={(value) => setFormData({ ...formData, subscription_plan_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a plan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Plan</SelectItem>
                  {plans.map((plan) => (
                    <SelectItem key={plan.id} value={plan.id.toString()}>
                      {plan.name} - ${plan.price}/month
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {formData.subscription_plan_id && formData.subscription_plan_id !== "none" && (
              <div>
                <Label htmlFor="edit-expires">Subscription Expires At (Optional)</Label>
                <Input
                  id="edit-expires"
                  type="datetime-local"
                  value={formData.subscription_expires_at}
                  onChange={(e) => setFormData({ ...formData, subscription_expires_at: e.target.value })}
                  placeholder="Leave empty for Free plan (never expires)"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Leave empty to auto-set based on plan, or set manually
                </p>
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="edit-active"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="h-4 w-4"
              />
              <Label htmlFor="edit-active">Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateClient} disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Update Client"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Client Modal */}
      <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Client Details</DialogTitle>
          </DialogHeader>
          {selectedClient && (
            <div className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Name</Label>
                <p className="text-lg font-semibold">{selectedClient.name}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Username</Label>
                <p>{selectedClient.username}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Email</Label>
                <p>{selectedClient.email}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Password</Label>
                <p className="font-mono text-sm break-all bg-muted p-2 rounded">
                  {selectedClient.password || "Not available"}
                </p>
              </div>
              <div>
                <Label className="text-muted-foreground">API Key</Label>
                <p className="font-mono text-sm break-all bg-muted p-2 rounded">
                  {selectedClient.api_key || "Not generated"}
                </p>
              </div>
              <div>
                <Label className="text-muted-foreground">Subscription Plan</Label>
                <p>
                  {selectedClient.subscription_plan ? (
                    <span>
                      {selectedClient.subscription_plan.name} - ${selectedClient.subscription_plan.price}/month
                    </span>
                  ) : (
                    "No Plan"
                  )}
                </p>
              </div>
              <div>
                <Label className="text-muted-foreground">Status</Label>
                <p>
                  <Badge variant={selectedClient.is_active !== false ? "default" : "destructive"}>
                    {selectedClient.is_active !== false ? "Active" : "Inactive"}
                  </Badge>
                </p>
              </div>
              {selectedClient.subscription_plan && (
                <>
                  <div>
                    <Label className="text-muted-foreground">Subscription Purchased</Label>
                    <p>{selectedClient.subscription_purchased_at ? new Date(selectedClient.subscription_purchased_at).toLocaleString() : "N/A"}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Subscription Expires</Label>
                    <p className={selectedClient.subscription_expires_at && new Date(selectedClient.subscription_expires_at) < new Date() ? "text-red-600 font-semibold" : ""}>
                      {selectedClient.subscription_expires_at ? new Date(selectedClient.subscription_expires_at).toLocaleString() : "Never (Free Plan)"}
                    </p>
                  </div>
                </>
              )}
              {selectedClient.subscription_plan && (
                <>
                  <div>
                    <Label className="text-muted-foreground">Modules</Label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {selectedClient.subscription_plan.modules.map((module) => (
                        <Badge key={module} variant="outline">{module}</Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Limits</Label>
                    <div className="text-sm mt-1">
                      {Object.entries((selectedClient.subscription_plan.limits as any)?.per_module || {}).map(([mod, vals]: any) => (
                        <div key={mod} className="mb-2">
                          <div className="font-semibold">{String(mod).replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</div>
                          {Object.entries(vals || {}).map(([k, v]) => (
                            <div key={k} className="flex justify-between">
                              <span className="text-muted-foreground">{String(k).replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}:</span>
                              <span>{String(v)}</span>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setShowViewModal(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Client</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{selectedClient?.name}</strong>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteModal(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteClient} disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
