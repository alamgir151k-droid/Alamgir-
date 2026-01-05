import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, TrendingUp, Wallet, Gift, LogOut } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Dashboard() {
  const { user, logout, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  const profileQuery = trpc.user.getProfile.useQuery();
  const plansQuery = trpc.plans.getActive.useQuery();
  const userPlanQuery = trpc.plans.getUserPlan.useQuery();
  const earningsQuery = trpc.earnings.getTotalEarnings.useQuery();
  const referralStatsQuery = trpc.referrals.getReferralStats.useQuery();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  const profile = profileQuery.data;
  const userPlan = userPlanQuery.data;
  const totalEarnings = earningsQuery.data?.totalEarnings || "0";
  const referralStats = referralStatsQuery.data;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Earning Platform</h1>
            <p className="text-sm text-slate-600">Welcome, {user.name || "User"}</p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="gap-2">
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {/* Account Balance */}
          <Card className="bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                <Wallet className="w-4 h-4 text-blue-600" />
                Account Balance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                ₹{parseFloat(profile?.accountBalance || "0").toFixed(2)}
              </div>
              <p className="text-xs text-slate-500 mt-1">Available for withdrawal</p>
            </CardContent>
          </Card>

          {/* Total Earnings */}
          <Card className="bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-600" />
                Total Earnings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                ₹{parseFloat(totalEarnings).toFixed(2)}
              </div>
              <p className="text-xs text-slate-500 mt-1">All time earnings</p>
            </CardContent>
          </Card>

          {/* Total Deposited */}
          <Card className="bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                <Wallet className="w-4 h-4 text-purple-600" />
                Total Deposited
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                ₹{parseFloat(profile?.totalDeposited || "0").toFixed(2)}
              </div>
              <p className="text-xs text-slate-500 mt-1">Funds invested</p>
            </CardContent>
          </Card>

          {/* Referral Earnings */}
          <Card className="bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                <Gift className="w-4 h-4 text-orange-600" />
                Referral Earnings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                ₹{parseFloat(referralStats?.totalReferralEarnings || "0").toFixed(2)}
              </div>
              <p className="text-xs text-slate-500 mt-1">Commission earned</p>
            </CardContent>
          </Card>
        </div>

        {/* Active Plan Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <Card className="bg-white">
              <CardHeader>
                <CardTitle>Active Investment Plan</CardTitle>
              </CardHeader>
              <CardContent>
                {userPlan ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-slate-600">Investment Amount</p>
                        <p className="text-xl font-bold text-slate-900">
                          ₹{parseFloat(userPlan.investmentAmount).toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-600">Total Earned</p>
                        <p className="text-xl font-bold text-green-600">
                          ₹{parseFloat(userPlan.totalEarned || "0").toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <div className="border-t border-slate-200 pt-4">
                      <p className="text-sm text-slate-600">Status</p>
                      <p className="text-sm font-semibold text-green-600 capitalize">{userPlan.status}</p>
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => navigate("/plans")}
                    >
                      Change Plan
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-slate-600 mb-4">No active plan selected</p>
                    <Button onClick={() => navigate("/plans")}>
                      Select a Plan
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div>
            <Card className="bg-white">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  className="w-full"
                  onClick={() => navigate("/deposit")}
                >
                  Deposit Funds
                </Button>
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => navigate("/withdraw")}
                >
                  Withdraw Earnings
                </Button>
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => navigate("/referrals")}
                >
                  Referral Program
                </Button>
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => navigate("/profile")}
                >
                  Edit Profile
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Earnings */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Recent Earnings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-slate-600">
              <p>Daily earnings will be displayed here</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
