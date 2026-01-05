import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Loader2, Plus, Edit2, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminPlans() {
  const plansQuery = trpc.plans.getAll.useQuery();
  const createMutation = trpc.plans.create.useMutation();
  const updateMutation = trpc.plans.update.useMutation();

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    dailyEarning: "",
    minInvestment: "",
    maxInvestment: "",
    durationDays: "0",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMutation.mutateAsync({
        ...formData,
        durationDays: parseInt(formData.durationDays),
      });
      toast.success("Plan created!");
      setFormData({
        name: "",
        description: "",
        dailyEarning: "",
        minInvestment: "",
        maxInvestment: "",
        durationDays: "0",
      });
      setShowForm(false);
      plansQuery.refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to create plan");
    }
  };

  if (plansQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  const plans = plansQuery.data || [];

  return (
    <div className="space-y-6">
      <Card className="bg-white">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Earning Plans</CardTitle>
          <Button
            size="sm"
            className="gap-2"
            onClick={() => setShowForm(!showForm)}
          >
            <Plus className="w-4 h-4" />
            New Plan
          </Button>
        </CardHeader>
        <CardContent>
          {plans.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className="border border-slate-200 rounded-lg p-4"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {plan.name}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {plan.description}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded ${
                        plan.isActive
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {plan.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Daily Earning:</span>
                      <span className="font-semibold">
                        ₹{parseFloat(plan.dailyEarning).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Min Investment:</span>
                      <span className="font-semibold">
                        ₹{parseFloat(plan.minInvestment).toFixed(0)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Max Investment:</span>
                      <span className="font-semibold">
                        ₹{parseFloat(plan.maxInvestment).toFixed(0)}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="gap-1">
                      <Edit2 className="w-3 h-3" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-slate-600 mb-4">No plans created yet</p>
              <Button onClick={() => setShowForm(true)}>Create First Plan</Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Plan Form */}
      {showForm && (
        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Create New Plan</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Plan Name *
                  </label>
                  <Input
                    placeholder="e.g., Daily 50"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, name: e.target.value }))
                    }
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Daily Earning (₹) *
                  </label>
                  <Input
                    type="number"
                    placeholder="50"
                    value={formData.dailyEarning}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        dailyEarning: e.target.value,
                      }))
                    }
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Min Investment (₹) *
                  </label>
                  <Input
                    type="number"
                    placeholder="1000"
                    value={formData.minInvestment}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        minInvestment: e.target.value,
                      }))
                    }
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Max Investment (₹) *
                  </label>
                  <Input
                    type="number"
                    placeholder="50000"
                    value={formData.maxInvestment}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        maxInvestment: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description
                </label>
                <Input
                  placeholder="Plan description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Plan"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
