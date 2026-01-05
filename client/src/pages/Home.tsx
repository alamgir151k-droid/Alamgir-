import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { TrendingUp, Wallet, Gift, Shield, ArrowRight } from "lucide-react";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, user, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation */}
      <nav className="bg-white/10 backdrop-blur-md border-b border-white/20 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-white">Earning Platform</h1>
          </div>
          <a href={getLoginUrl()} className="text-white hover:text-blue-400 transition">
            Login
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Earn Daily Income
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
              With Our Platform
            </span>
          </h2>
          <p className="text-xl text-slate-300 mb-8">
            Start investing today and earn consistent daily returns. Secure, transparent, and easy to use.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <a href={getLoginUrl()}>
              <Button size="lg" className="gap-2">
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Button>
            </a>
            <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10">
              Learn More
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {/* Feature 1 */}
          <Card className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 transition">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center mb-4">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Easy Deposit</h3>
              <p className="text-slate-300 text-sm">
                Deposit funds using EasyPaisa and start earning immediately
              </p>
            </CardContent>
          </Card>

          {/* Feature 2 */}
          <Card className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 transition">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Daily Earnings</h3>
              <p className="text-slate-300 text-sm">
                Earn consistent daily returns on your investment
              </p>
            </CardContent>
          </Card>

          {/* Feature 3 */}
          <Card className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 transition">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center mb-4">
                <Gift className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Referral Bonus</h3>
              <p className="text-slate-300 text-sm">
                Earn 10% commission on every referral you bring
              </p>
            </CardContent>
          </Card>

          {/* Feature 4 */}
          <Card className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 transition">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Secure & Safe</h3>
              <p className="text-slate-300 text-sm">
                Your funds are protected with secure transactions
              </p>
            </CardContent>
          </Card>
        </div>

        {/* How It Works */}
        <div className="max-w-4xl mx-auto mb-20">
          <h3 className="text-3xl font-bold text-white text-center mb-12">How It Works</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { step: "1", title: "Register", desc: "Create your account" },
              { step: "2", title: "Deposit", desc: "Add funds via EasyPaisa" },
              { step: "3", title: "Earn", desc: "Receive daily earnings" },
              { step: "4", title: "Withdraw", desc: "Cash out anytime" },
            ].map((item, idx) => (
              <div key={idx} className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-white font-bold text-lg">{item.step}</span>
                </div>
                <h4 className="text-white font-semibold mb-1">{item.title}</h4>
                <p className="text-slate-400 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-12 text-center">
          <h3 className="text-3xl font-bold text-white mb-4">Ready to Start Earning?</h3>
          <p className="text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of users who are already earning daily income through our platform
          </p>
          <a href={getLoginUrl()}>
            <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50">
              Create Account Now
            </Button>
          </a>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-20 py-8">
        <div className="container mx-auto px-4 text-center text-slate-400 text-sm">
          <p>&copy; 2024 Earning Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
