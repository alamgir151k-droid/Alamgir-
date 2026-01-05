import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Loader2, Check, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminDeposits() {
  const depositsQuery = trpc.deposits.getPending.useQuery({ limit: 50 });
  const approveMutation = trpc.deposits.approve.useMutation();
  const rejectMutation = trpc.deposits.reject.useMutation();
  const [adminNotes, setAdminNotes] = useState<Record<number, string>>({});

  const handleApprove = async (depositId: number) => {
    try {
      await approveMutation.mutateAsync({
        depositId,
        adminNotes: adminNotes[depositId],
      });
      toast.success("Deposit approved!");
      depositsQuery.refetch();
      setAdminNotes((prev) => {
        const newNotes = { ...prev };
        delete newNotes[depositId];
        return newNotes;
      });
    } catch (error: any) {
      toast.error(error.message || "Failed to approve deposit");
    }
  };

  const handleReject = async (depositId: number) => {
    try {
      await rejectMutation.mutateAsync({
        depositId,
        adminNotes: adminNotes[depositId],
      });
      toast.success("Deposit rejected!");
      depositsQuery.refetch();
      setAdminNotes((prev) => {
        const newNotes = { ...prev };
        delete newNotes[depositId];
        return newNotes;
      });
    } catch (error: any) {
      toast.error(error.message || "Failed to reject deposit");
    }
  };

  if (depositsQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  const deposits = depositsQuery.data || [];

  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle>Pending Deposit Requests</CardTitle>
      </CardHeader>
      <CardContent>
        {deposits.length > 0 ? (
          <div className="space-y-4">
            {deposits.map((deposit) => (
              <div
                key={deposit.id}
                className="border border-slate-200 rounded-lg p-4 space-y-3"
              >
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-slate-600">Amount</p>
                    <p className="font-semibold text-slate-900">
                      ₹{parseFloat(deposit.amount).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600">EasyPaisa Number</p>
                    <p className="font-semibold text-slate-900">
                      {deposit.easyPaisaNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600">Status</p>
                    <p className="font-semibold text-yellow-600 capitalize">
                      {deposit.status}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600">Date</p>
                    <p className="font-semibold text-slate-900">
                      {new Date(deposit.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-600 block mb-1">
                    Admin Notes
                  </label>
                  <Input
                    placeholder="Add notes (optional)"
                    value={adminNotes[deposit.id] || ""}
                    onChange={(e) =>
                      setAdminNotes((prev) => ({
                        ...prev,
                        [deposit.id]: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="gap-2"
                    onClick={() => handleApprove(deposit.id)}
                    disabled={approveMutation.isPending}
                  >
                    <Check className="w-4 h-4" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="gap-2"
                    onClick={() => handleReject(deposit.id)}
                    disabled={rejectMutation.isPending}
                  >
                    <X className="w-4 h-4" />
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-600">No pending deposits</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
