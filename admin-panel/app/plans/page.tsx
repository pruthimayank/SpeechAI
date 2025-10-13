"use client";

import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreditCard, Plus, Edit, Check, Loader2, Trash2 } from "lucide-react";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { 
  getAllPlans, 
  createPlan, 
  updatePlan, 
  deletePlan,
  type SubscriptionPlan,
  type CreatePlanRequest 
} from "@/lib/plansApi";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function PlansPage() {
  const { admin, loading: authLoading } = useAdminAuth(true);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [submitting, setSubmitting] = useState(false);
  
  // Form states
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    limits: {
      requests_per_day: "",
      audio_minutes: "",
    },
    modules: [] as string[],
    active: true,
  });

  const availableModules = [
    { value: "text_to_text", label: "Text to Text" },
    { value: "audio_to_text", label: "Audio to Text (Speech-to-Text)" },
    { value: "text_to_audio", label: "Text to Audio (Text-to-Speech)" },
    { value: "audio_to_audio", label: "Audio to Audio" },
  ];

  useEffect(() => {
    fetchPlans();
  }, [authLoading, admin]);

  async function fetchPlans() {
    if (authLoading || !admin) return;
    
    try {
      setLoading(true);
      const data = await getAllPlans();
      setPlans(data);
    } catch (err: any) {
      setError(err.message || "Failed to fetch plans");
      console.error("Error fetching plans:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleAddPlan = async () => {
    try {
      setSubmitting(true);
      const planData: CreatePlanRequest = {
        name: formData.name,
        price: parseFloat(formData.price),
        limits: {
          requests_per_day: parseInt(formData.limits.requests_per_day) || 0,
          audio_minutes: parseInt(formData.limits.audio_minutes) || 0,
        },
        modules: formData.modules,
        active: formData.active,
      };
      
      await createPlan(planData);
      await fetchPlans();
      setShowAddModal(false);
      resetForm();
    } catch (err: any) {
      alert(err.message || "Failed to create plan");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdatePlan = async () => {
    if (!selectedPlan?.id) return;
    
    try {
      setSubmitting(true);
      const planData: Partial<CreatePlanRequest> = {
        name: formData.name,
        price: parseFloat(formData.price),
        limits: {
          requests_per_day: parseInt(formData.limits.requests_per_day) || 0,
          audio_minutes: parseInt(formData.limits.audio_minutes) || 0,
        },
        modules: formData.modules,
        active: formData.active,
      };
      
      await updatePlan(selectedPlan.id, planData);
      await fetchPlans();
      setShowEditModal(false);
      resetForm();
    } catch (err: any) {
      alert(err.message || "Failed to update plan");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePlan = async () => {
    if (!selectedPlan?.id) return;
    
    try {
      setSubmitting(true);
      await deletePlan(selectedPlan.id);
      await fetchPlans();
      setShowDeleteModal(false);
      setSelectedPlan(null);
    } catch (err: any) {
      alert(err.message || "Failed to delete plan");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      price: "",
      limits: {
        requests_per_day: "",
        audio_minutes: "",
      },
      modules: [],
      active: true,
    });
    setSelectedPlan(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowAddModal(true);
  };

  const openEditModal = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    setFormData({
      name: plan.name,
      price: plan.price.toString(),
      limits: {
        requests_per_day: plan.limits?.requests_per_day?.toString() || "",
        audio_minutes: plan.limits?.audio_minutes?.toString() || "",
      },
      modules: plan.modules || [],
      active: plan.active,
    });
    setShowEditModal(true);
  };

  const openDeleteModal = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    setShowDeleteModal(true);
  };

  const toggleModule = (module: string) => {
    setFormData((prev) => ({
      ...prev,
      modules: prev.modules.includes(module)
        ? prev.modules.filter((m) => m !== module)
        : [...prev.modules, module],
    }));
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading plans...</p>
        </div>
      </div>
    );
  }

  const getModuleFeatures = (modules: string[]) => {
    const moduleMap: Record<string, string> = {
      audio_to_audio: "Audio to Audio",
      audio_to_text: "Audio to Text (Speech-to-Text)",
      text_to_audio: "Text to Audio (Text-to-Speech)",
      text_to_text: "Text to Text (LLM)",
    };
    return modules.map((m) => moduleMap[m] || m);
  };

  const getPlanColor = (index: number) => {
    const colors = [
      "from-gray-400 to-gray-500",
      "from-primary to-secondary",
      "from-purple-500 to-pink-500",
      "from-orange-500 to-red-500",
      "from-green-500 to-teal-500",
      "from-blue-500 to-cyan-500",
    ];
    return colors[index % colors.length];
  };

  const stats = [
    { title: "Total Plans", value: plans.length.toString() },
    { title: "Active Plans", value: plans.filter((p) => p.active).length.toString() },
    { title: "Inactive Plans", value: plans.filter((p) => !p.active).length.toString() },
  ];

  return (
    <AdminLayout admin={admin}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Subscription Plans</h1>
            <p className="text-muted-foreground mt-1">
              Manage pricing tiers and subscription plans
            </p>
          </div>
          <Button className="gap-2" onClick={openAddModal}>
            <Plus className="h-4 w-4" />
            Create Plan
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
        <div className="grid gap-4 md:grid-cols-3">
          {stats.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Plans Grid */}
        {plans.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground">No plans found. Create your first plan to get started.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {plans.map((plan, index) => {
              const features = getModuleFeatures(plan.modules || []);
              const limitFeatures = Object.entries(plan.limits || {}).map(
                ([key, value]) => `${key}: ${value}`
              );
              
              return (
                <Card key={plan.id} className="relative">
                  {!plan.active && (
                    <div className="absolute top-2 right-2">
                      <Badge variant="destructive">Inactive</Badge>
                    </div>
                  )}
                  <CardHeader>
                    <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${getPlanColor(index)} flex items-center justify-center text-white mb-3`}>
                      <CreditCard className="h-6 w-6" />
                    </div>
                    <CardTitle className="text-2xl">{plan.name}</CardTitle>
                    <div className="text-3xl font-bold mt-2">
                      ${plan.price}
                      <span className="text-sm text-muted-foreground">/month</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 mb-4">
                      {/* Modules */}
                      {features.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground mb-1">
                            MODULES
                          </p>
                          <ul className="space-y-1">
                            {features.map((feature, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm">
                                <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                                <span>{feature}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {/* Limits */}
                      {limitFeatures.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground mb-1">
                            LIMITS
                          </p>
                          <ul className="space-y-1">
                            {limitFeatures.map((limit, idx) => (
                              <li key={idx} className="text-xs text-muted-foreground">
                                • {limit}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" className="flex-1 gap-2" onClick={() => openEditModal(plan)}>
                        <Edit className="h-4 w-4" />
                        Edit
                      </Button>
                      <Button variant="outline" size="icon" className="text-red-600" onClick={() => openDeleteModal(plan)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Plan Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Plan</DialogTitle>
            <DialogDescription>
              Add a new subscription plan with modules and limits.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Plan Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Pro Plan"
              />
            </div>
            <div>
              <Label htmlFor="price">Price (per month)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="49.99"
              />
            </div>
            <div>
              <Label htmlFor="requests">Requests per Day</Label>
              <Input
                id="requests"
                type="number"
                value={formData.limits.requests_per_day}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  limits: { ...formData.limits, requests_per_day: e.target.value }
                })}
                placeholder="10000"
              />
            </div>
            <div>
              <Label htmlFor="audio">Audio Minutes</Label>
              <Input
                id="audio"
                type="number"
                value={formData.limits.audio_minutes}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  limits: { ...formData.limits, audio_minutes: e.target.value }
                })}
                placeholder="500"
              />
            </div>
            <div>
              <Label>Modules</Label>
              <div className="space-y-2 mt-2">
                {availableModules.map((module) => (
                  <div key={module.value} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={module.value}
                      checked={formData.modules.includes(module.value)}
                      onChange={() => toggleModule(module.value)}
                      className="h-4 w-4"
                    />
                    <Label htmlFor={module.value} className="cursor-pointer">
                      {module.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="active"
                checked={formData.active}
                onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                className="h-4 w-4"
              />
              <Label htmlFor="active">Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddPlan} disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Plan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Plan Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Plan</DialogTitle>
            <DialogDescription>
              Update plan details, modules, and limits.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-name">Plan Name</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="edit-price">Price (per month)</Label>
              <Input
                id="edit-price"
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="edit-requests">Requests per Day</Label>
              <Input
                id="edit-requests"
                type="number"
                value={formData.limits.requests_per_day}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  limits: { ...formData.limits, requests_per_day: e.target.value }
                })}
              />
            </div>
            <div>
              <Label htmlFor="edit-audio">Audio Minutes</Label>
              <Input
                id="edit-audio"
                type="number"
                value={formData.limits.audio_minutes}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  limits: { ...formData.limits, audio_minutes: e.target.value }
                })}
              />
            </div>
            <div>
              <Label>Modules</Label>
              <div className="space-y-2 mt-2">
                {availableModules.map((module) => (
                  <div key={module.value} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={`edit-${module.value}`}
                      checked={formData.modules.includes(module.value)}
                      onChange={() => toggleModule(module.value)}
                      className="h-4 w-4"
                    />
                    <Label htmlFor={`edit-${module.value}`} className="cursor-pointer">
                      {module.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="edit-active"
                checked={formData.active}
                onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                className="h-4 w-4"
              />
              <Label htmlFor="edit-active">Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdatePlan} disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Update Plan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Plan</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{selectedPlan?.name}</strong>? This action cannot be undone.
              Clients with this plan may be affected.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteModal(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeletePlan} disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
