import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";
import { toast } from "sonner";

export default function Withdraw() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [amount, setAmount] = useState("");
  const [easyPaisaNumber, setEasyPaisaNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const profileQuery = trpc.user.getProfile.useQuery();
  const withdrawalsQuery = trpc.withdrawals.getMyRequests.useQuery();
  const createWithdrawalMutation = trpc.withdrawals.create.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || !easyPaisaNumber) {
      toast.error("Please fill in all required fields");
      return;
    }

    const withdrawAmount = parseFloat(amount);
    const balance = parseFloat(profileQuery.data?.accountBalance || "0");

    if (withdrawAmount < 100) {
      toast.error("Minimum withdrawal amount is ₹100");
      return;
    }

    if (withdrawAmount > balance) {
      toast.error("Insufficient balance");
      return;
    }

    if (!/^\d{10,12}$/.test(easyPaisaNumber.replace(/\D/g, ""))) {
      toast.error("Please enter a valid EasyPaisa number");
      return;
    }

    setIsSubmitting(true);
    try {
      await createWithdrawalMutation.mutateAsync({
        amount,
        easyPaisaNumber,
      });
      toast.success("Withdrawal request submitted! Awaiting admin approval.");
      setAmount("");
      setEasyPaisaNumber("");
      withdrawalsQuery.refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to create withdrawal request");
    } finally {
      setIsSubmitting(false);
    }
  };

  const profile = profileQuery.data;
  const withdrawals = withdrawalsQuery.data || [];
  const balance = parseFloat(profile?.accountBalance || "0");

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
            <h1 className="text-2xl font-bold text-slate-900">Withdraw Earnings</h1>
            <p className="text-sm text-slate-600">Withdraw your earnings to EasyPaisa</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Withdrawal Form */}
          <div className="lg:col-span-2">
            <Card className="bg-white">
              <CardHeader>
                <CardTitle>Withdraw via EasyPaisa</CardTitle>
              </CardHeader>
              <CardContent>
                {/* Balance Info */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                  <p className="text-sm text-green-800">Available Balance</p>
                  <p className="text-3xl font-bold text-green-600">
                    ₹{balance.toFixed(2)}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Amount */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Withdrawal Amount (₹) *
                    </label>
                    <Input
                      type="number"
                      placeholder="Enter amount"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      min="100"
                      max={balance}
                      step="1"
                      required
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Minimum: ₹100 | Maximum: ₹{balance.toFixed(0)}
                    </p>
                  </div>

                  {/* EasyPaisa Number */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      EasyPaisa Number *
                    </label>
                    <Input
                      type="tel"
                      placeholder="03001234567"
                      value={easyPaisaNumber}
                      onChange={(e) => setEasyPaisaNumber(e.target.value)}
                      required
                    />
                    <p className="text-xs text-slate-500 mt-1">Where to send the withdrawal</p>
                  </div>

                  {/* Info */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-semibold text-blue-900 mb-2">Withdrawal Process:</h4>
                    <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                      <li>Withdrawal requests are processed by admin</li>
                      <li>Funds will be sent to your EasyPaisa number</li>
                      <li>Processing time: 24-48 hours</li>
                      <li>Minimum withdrawal: ₹100</li>
                    </ul>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting || balance < 100}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Request Withdrawal"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Recent Withdrawals */}
          <div>
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="text-lg">Recent Withdrawals</CardTitle>
              </CardHeader>
              <CardContent>
                {withdrawals.length > 0 ? (
                  <div className="space-y-3">
                    {withdrawals.slice(0, 5).map((withdrawal) => (
                      <div
                        key={withdrawal.id}
                        className="border border-slate-200 rounded-lg p-3"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-semibold text-slate-900">
                            ₹{parseFloat(withdrawal.amount).toFixed(2)}
                          </span>
                          <span
                            className={`text-xs font-semibold px-2 py-1 rounded ${
                              withdrawal.status === "completed"
                                ? "bg-green-100 text-green-800"
                                : withdrawal.status === "rejected"
                                ? "bg-red-100 text-red-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {withdrawal.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          {new Date(withdrawal.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-600 text-center py-8">
                    No withdrawals yet
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
