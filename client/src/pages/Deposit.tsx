import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";
import { toast } from "sonner";

export default function Deposit() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [amount, setAmount] = useState("");
  const [easyPaisaNumber, setEasyPaisaNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const depositsQuery = trpc.deposits.getMyRequests.useQuery();
  const createDepositMutation = trpc.deposits.create.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || !easyPaisaNumber) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (parseFloat(amount) < 100) {
      toast.error("Minimum deposit amount is ₹100");
      return;
    }

    if (!/^\d{10,12}$/.test(easyPaisaNumber.replace(/\D/g, ""))) {
      toast.error("Please enter a valid EasyPaisa number");
      return;
    }

    setIsSubmitting(true);
    try {
      await createDepositMutation.mutateAsync({
        amount,
        easyPaisaNumber,
        transactionId: transactionId || undefined,
      });
      toast.success("Deposit request submitted! Awaiting admin approval.");
      setAmount("");
      setEasyPaisaNumber("");
      setTransactionId("");
      depositsQuery.refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to create deposit request");
    } finally {
      setIsSubmitting(false);
    }
  };

  const deposits = depositsQuery.data || [];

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
            <h1 className="text-2xl font-bold text-slate-900">Deposit Funds</h1>
            <p className="text-sm text-slate-600">Add funds to your account via EasyPaisa</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Deposit Form */}
          <div className="lg:col-span-2">
            <Card className="bg-white">
              <CardHeader>
                <CardTitle>Deposit via EasyPaisa</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Amount */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Deposit Amount (₹) *
                    </label>
                    <Input
                      type="number"
                      placeholder="Enter amount (minimum ₹100)"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      min="100"
                      step="1"
                      required
                    />
                    <p className="text-xs text-slate-500 mt-1">Minimum deposit: ₹100</p>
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
                    <p className="text-xs text-slate-500 mt-1">Your EasyPaisa mobile number</p>
                  </div>

                  {/* Transaction ID */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Transaction ID (Optional)
                    </label>
                    <Input
                      type="text"
                      placeholder="Enter EasyPaisa transaction ID"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                    />
                    <p className="text-xs text-slate-500 mt-1">If you already sent the payment</p>
                  </div>

                  {/* Instructions */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-semibold text-blue-900 mb-2">How to Deposit:</h4>
                    <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                      <li>Open your EasyPaisa app</li>
                      <li>Go to Send Money or Bill Payment</li>
                      <li>Enter the amount and our EasyPaisa account</li>
                      <li>Complete the transaction</li>
                      <li>Enter the transaction ID above</li>
                      <li>Submit the form</li>
                    </ol>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Deposit Request"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Recent Deposits */}
          <div>
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="text-lg">Recent Deposits</CardTitle>
              </CardHeader>
              <CardContent>
                {deposits.length > 0 ? (
                  <div className="space-y-3">
                    {deposits.slice(0, 5).map((deposit) => (
                      <div
                        key={deposit.id}
                        className="border border-slate-200 rounded-lg p-3"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-semibold text-slate-900">
                            ₹{parseFloat(deposit.amount).toFixed(2)}
                          </span>
                          <span
                            className={`text-xs font-semibold px-2 py-1 rounded ${
                              deposit.status === "approved"
                                ? "bg-green-100 text-green-800"
                                : deposit.status === "rejected"
                                ? "bg-red-100 text-red-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {deposit.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          {new Date(deposit.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-600 text-center py-8">
                    No deposits yet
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
