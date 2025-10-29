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
import { Toast, useToast } from "@/components/ui/toast";

export default function PlansPage() {
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();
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
    perModuleLimits: {
      "text-to-text": "",
      "text-to-speech": "",
      "text-to-gen-speech": "",
      "speech-to-text": "",
      "speech-to-gen-text": "",
      "speech-to-speech": "",
      "speech-to-gen-speech": "",
    } as Record<string, string>,
    modules: [] as string[],
    active: true,
  });

  const availableModules = [
    { value: "text-to-text", label: "Text to Text" },
    { value: "text-to-speech", label: "Text to Audio (Text-to-Speech)" },
    { value: "text-to-gen-speech", label: "Text to Gen Speech" },
    { value: "speech-to-text", label: "Audio to Text (Speech-to-Text)" },
    { value: "speech-to-gen-text", label: "Speech to Gen Text" },
    { value: "speech-to-speech", label: "Audio to Audio (Speech-to-Speech)" },
    { value: "speech-to-gen-speech", label: "Speech to Gen Speech" },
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
      if (!formData.modules.length) {
        displayToast("Select at least one module and set its daily limit");
        setSubmitting(false);
        return;
      }
      const per_module: Record<string, any> = {};
      Object.entries(formData.perModuleLimits).forEach(([mod, val]) => {
        const num = parseInt(val as string);
        if (!isNaN(num) && num > 0) per_module[mod] = { requests_per_day: num };
      });
      if (Object.keys(per_module).length === 0) {
        displayToast("Provide requests_per_day for at least one selected module");
        setSubmitting(false);
        return;
      }
      const planData: CreatePlanRequest = {
        name: formData.name,
        price: parseFloat(formData.price),
        limits: { per_module },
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
      if (!formData.modules.length) {
        displayToast("Select at least one module and set its daily limit");
        setSubmitting(false);
        return;
      }
      const per_module: Record<string, any> = {};
      Object.entries(formData.perModuleLimits).forEach(([mod, val]) => {
        const num = parseInt(val as string);
        if (!isNaN(num) && num > 0) per_module[mod] = { requests_per_day: num };
      });
      if (Object.keys(per_module).length === 0) {
        displayToast("Provide requests_per_day for at least one selected module");
        setSubmitting(false);
        return;
      }
      const planData: Partial<CreatePlanRequest> = {
        name: formData.name,
        price: parseFloat(formData.price),
        limits: { per_module },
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
      perModuleLimits: {
        "text-to-text": "",
        "text-to-speech": "",
        "text-to-gen-speech": "",
        "speech-to-text": "",
        "speech-to-gen-text": "",
        "speech-to-speech": "",
        "speech-to-gen-speech": "",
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
    const per_module = (plan.limits as any)?.per_module || {};
    const existing: Record<string, string> = {
      "text-to-text": per_module["text-to-text"]?.requests_per_day?.toString() || "",
      "text-to-speech": per_module["text-to-speech"]?.requests_per_day?.toString() || "",
      "text-to-gen-speech": per_module["text-to-gen-speech"]?.requests_per_day?.toString() || "",
      "speech-to-text": per_module["speech-to-text"]?.requests_per_day?.toString() || "",
      "speech-to-gen-text": per_module["speech-to-gen-text"]?.requests_per_day?.toString() || "",
      "speech-to-speech": per_module["speech-to-speech"]?.requests_per_day?.toString() || "",
      "speech-to-gen-speech": per_module["speech-to-gen-speech"]?.requests_per_day?.toString() || "",
    };
    setFormData({
      name: plan.name,
      price: plan.price.toString(),
      perModuleLimits: existing,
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
      "text-to-text": "Text to Text (LLM)",
      "text-to-speech": "Text to Audio (Text-to-Speech)",
      "text-to-gen-speech": "Text to Gen Speech",
      "speech-to-text": "Audio to Text (Speech-to-Text)",
      "speech-to-gen-text": "Speech to Gen Text",
      "speech-to-speech": "Audio to Audio (Speech-to-Speech)",
      "speech-to-gen-speech": "Speech to Gen Speech",
    };
    return modules.map((m) => moduleMap[m] || m);
  };

  const getPlanColor = (index: number) => {
    // Simple gray variations for minimal design
    const colors = [
      "bg-muted",
      "bg-primary",
      "bg-secondary",
      "bg-accent",
    ];
    return colors[index % colors.length];
  };

  const stats = [
    { title: "Total Plans", value: plans.length.toString() },
    { title: "Active Plans", value: plans.filter((p) => p.active).length.toString() },
    { title: "Inactive Plans", value: plans.filter((p) => !p.active).length.toString() },
  ];

  return (
    <>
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
        <div className="grid gap-4 md:grid-cols-5">
          {stats.map((stat, index) => (
            <Card key={stat.title} className={index === 0 ? "md:col-span-1" : "md:col-span-2"}>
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
          <div className="grid gap-6 md:grid-cols-3">
            {plans.map((plan, index) => {
              const features = getModuleFeatures(plan.modules || []);
              const perModule = (plan.limits as any)?.per_module || {};
              const limitFeatures = Object.entries(perModule).flatMap(([mod, vals]: any) => {
                const nice = (s: string) => s.replace(/[-_]/g, " ").replace(/\b\w/g, c => c.toUpperCase());
                const header = `${nice(mod)}:`;
                const kids = Object.entries(vals || {}).map(([k, v]) => `${nice(k)}: ${v}`);
                return [header, ...kids];
              });
              
              return (
                <Card key={plan.id} className="relative">
                  {!plan.active && (
                    <div className="absolute top-2 right-2">
                      <Badge variant="destructive">Inactive</Badge>
                    </div>
                  )}
                  <CardHeader>
                    <div className={`h-12 w-12 rounded-xl bg-muted flex items-center justify-center mb-3`}>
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
                          <p className="text-xs font-semibold text-muted-foreground mb-1">LIMITS</p>
                          <ul className="space-y-1">
                            {limitFeatures.map((limit, idx) => {
                              const isHeader = limit.endsWith(":");
                              return (
                                <li key={idx} className={`text-xs ${isHeader ? "font-semibold" : "text-muted-foreground"}`}>
                                  {isHeader ? limit : `• ${limit}`}
                                </li>
                              );
                            })}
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
              <Label>Per-module Requests per Day</Label>
              <div className="grid grid-cols-1 gap-3 mt-2">
                {Object.keys(formData.perModuleLimits).map((mod) => (
                  <div key={mod} className="grid grid-cols-2 items-center gap-2">
                    <span className="text-sm">{mod}</span>
                    <Input
                      type="number"
                      value={formData.perModuleLimits[mod]}
                      onChange={(e) => setFormData({
                        ...formData,
                        perModuleLimits: { ...formData.perModuleLimits, [mod]: e.target.value }
                      })}
                      placeholder="0"
                    />
                  </div>
                ))}
              </div>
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
              <Label>Per-module Requests per Day</Label>
              <div className="grid grid-cols-1 gap-3 mt-2">
                {Object.keys(formData.perModuleLimits).map((mod) => (
                  <div key={mod} className="grid grid-cols-2 items-center gap-2">
                    <span className="text-sm">{mod}</span>
                    <Input
                      type="number"
                      value={formData.perModuleLimits[mod]}
                      onChange={(e) => setFormData({
                        ...formData,
                        perModuleLimits: { ...formData.perModuleLimits, [mod]: e.target.value }
                      })}
                      placeholder="0"
                    />
                  </div>
                ))}
              </div>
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
    <Toast message={toastMessage} show={showToast} onClose={hideToast} />
    </>
  );
}
