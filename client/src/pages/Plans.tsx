import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Check, Loader2, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";
import { toast } from "sonner";

export default function Plans() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [investmentAmount, setInvestmentAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const plansQuery = trpc.plans.getActive.useQuery();
  const userPlanQuery = trpc.plans.getUserPlan.useQuery();
  const selectPlanMutation = trpc.plans.selectPlan.useMutation();

  const handleSelectPlan = async (planId: number) => {
    if (!investmentAmount) {
      toast.error("Please enter investment amount");
      return;
    }

    const amount = parseFloat(investmentAmount);
    const plan = plansQuery.data?.find((p) => p.id === planId);

    if (!plan) {
      toast.error("Plan not found");
      return;
    }

    if (amount < parseFloat(plan.minInvestment) || amount > parseFloat(plan.maxInvestment)) {
      toast.error(
        `Investment must be between ₹${plan.minInvestment} and ₹${plan.maxInvestment}`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await selectPlanMutation.mutateAsync({
        planId,
        investmentAmount,
      });
      toast.success("Plan selected successfully!");
      setInvestmentAmount("");
      setSelectedPlanId(null);
      userPlanQuery.refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to select plan");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (plansQuery.isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  const plans = plansQuery.data || [];
  const userPlan = userPlanQuery.data;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Investment Plans</h1>
            <p className="text-sm text-slate-600">Choose your earning plan</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Current Plan Info */}
        {userPlan && (
          <Card className="bg-blue-50 border-blue-200 mb-8">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-blue-900">
                <Check className="w-5 h-5" />
                <span>You currently have an active plan with ₹{userPlan.investmentAmount} investment</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className={`bg-white cursor-pointer transition-all ${
                selectedPlanId === plan.id ? "ring-2 ring-blue-500 shadow-lg" : ""
              }`}
              onClick={() => setSelectedPlanId(plan.id)}
            >
              <CardHeader>
                <CardTitle className="text-lg">{plan.name}</CardTitle>
                <p className="text-sm text-slate-600 mt-1">{plan.description}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Daily Earning */}
                <div className="bg-green-50 p-3 rounded-lg">
                  <p className="text-xs text-slate-600">Daily Earning</p>
                  <p className="text-2xl font-bold text-green-600">
                    ₹{parseFloat(plan.dailyEarning).toFixed(2)}
                  </p>
                </div>

                {/* Investment Range */}
                <div className="space-y-2">
                  <p className="text-xs text-slate-600">Investment Range</p>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-900">
                      Min: ₹{parseFloat(plan.minInvestment).toFixed(0)}
                    </span>
                    <span className="text-slate-900">
                      Max: ₹{parseFloat(plan.maxInvestment).toFixed(0)}
                    </span>
                  </div>
                </div>

                {/* Investment Input */}
                {selectedPlanId === plan.id && (
                  <div className="space-y-3 border-t border-slate-200 pt-4">
                    <div>
                      <label className="text-sm font-medium text-slate-700">
                        Investment Amount (₹)
                      </label>
                      <Input
                        type="number"
                        placeholder="Enter amount"
                        value={investmentAmount}
                        onChange={(e) => setInvestmentAmount(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => handleSelectPlan(plan.id)}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Selecting...
                        </>
                      ) : (
                        "Select This Plan"
                      )}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {plans.length === 0 && (
          <Card className="bg-white">
            <CardContent className="text-center py-12">
              <p className="text-slate-600">No plans available at the moment</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
