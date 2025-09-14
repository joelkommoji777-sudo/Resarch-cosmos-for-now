import { MetricCard } from "@/components/dashboard/MetricCard";
import { EmailActivityChart } from "@/components/dashboard/EmailActivityChart";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { DebugPanel } from "@/components/DebugPanel";
import { Button } from "@/components/ui/button";
import { Mail, Users, TrendingUp, Handshake } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { emailApi, Professor } from "@/lib/api";
import { useState } from "react";

export default function Dashboard() {
  const auth = useAuth();
  const [recentHistory, setRecentHistory] = useState<Professor[]>([]);
  const [loading, setLoading] = useState(false);

  // Show loading state while auth is loading
  if (auth.loading) {
    return (
      <div className="min-h-screen space-bg relative flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00B4D8] mx-auto mb-4"></div>
          <div className="text-[#00B4D8] text-lg">Loading your dashboard...</div>
        </div>
      </div>
    );
  }

  const handleSendEmail = async (professor: Professor) => {
    setLoading(true);
    try {
      const result = await emailApi.sendSimple(
        professor.email,
        professor.name,
        professor.title,
        professor.department,
        professor.researchAreas,
        auth.user?.name,
        auth.user?.email,
        "Research Student",
        professor.matchingReason
      );
      
      if (result.success) {
        alert("Email sent successfully!");
      } else if (result.mailtoLink) {
        // Open mailto link as fallback
        window.open(result.mailtoLink, '_blank');
      } else {
        alert("Failed to send email: " + result.message);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      if (errorMessage === "Authentication required") {
        alert("Please log in to send emails");
        auth.logout();
      } else {
        alert("Error sending email: " + errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTestBackend = async () => {
    try {
      const response = await fetch('/api/test');
      const data = await response.json();
      console.log('Backend test result:', data);
      alert(`Backend test: ${data.message}`);
    } catch (error) {
      console.error('Backend test failed:', error);
      alert(`Backend test failed: ${error.message}`);
    }
  };

  const handleTestAuth = async () => {
    try {
      const response = await fetch('/api/auth/status');
      const data = await response.json();
      console.log('Auth test result:', data);
      alert(`Auth test: ${data.authenticated ? 'Authenticated' : 'Not authenticated'}`);
    } catch (error) {
      console.error('Auth test failed:', error);
      alert(`Auth test failed: ${error.message}`);
    }
  };

  const handleClearAuth = () => {
    auth.logout();
    window.location.href = '/auth';
  };
  return (
    <div className="min-h-screen space-bg relative">
      {/* Enhanced Cosmic Background Layers */}
      <div className="absolute inset-0 nebula-glow opacity-40"></div>
      <div className="absolute inset-0 cosmic-depth opacity-30"></div>
      <div className="absolute inset-0 nebula-band opacity-20"></div>
      <div className="absolute inset-0 cosmic-glow opacity-15"></div>
      
      <header className="sticky top-0 z-30 bg-[#000814]/90 backdrop-blur border-b border-[#003566]/30">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="animate-in fade-in">
              <h1 className="text-2xl font-bold text-white">
                Welcome Back, {auth.user?.name || "User"}! 🚀
              </h1>
              <p className="text-[#CAF0F8]">
                Here's your research outreach summary
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 relative z-10">
        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Emails Sent"
            value={47}
            change="+23%"
            changeType="positive"
            subtitle="This month"
            icon={Mail}
            delay={0}
          />
          <MetricCard
            title="Professors Found"
            value={156}
            change="+8%"
            changeType="positive"
            subtitle="Active matches"
            icon={Users}
            delay={100}
          />
          <MetricCard
            title="Response Rate"
            value={"24.5%"}
            change="+5.2%"
            changeType="positive"
            subtitle="Above average"
            icon={TrendingUp}
            delay={200}
          />
          <MetricCard
            title="Collaborations"
            value={8}
            change="0%"
            changeType="neutral"
            subtitle="In progress"
            icon={Handshake}
            delay={300}
          />
        </div>

        <div className="mb-8">
          <EmailActivityChart />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-[#003566]/30 bg-[#001D3D]/30 backdrop-blur-sm p-6 shadow-sm electric-glow">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  Recent History
                </h3>
                <p className="text-sm text-[#CAF0F8]">
                  Recent professor interactions
                </p>
              </div>
              <Button variant="ghost" size="sm" className="text-[#00B4D8] hover:text-[#90E0EF]">
                View all
              </Button>
            </div>
            <div className="space-y-4">
              {recentHistory.length === 0 ? (
                <div className="text-center py-8 text-[#CAF0F8]">
                  <p>No recent professor interactions</p>
                  <p className="text-sm text-[#90E0EF] mt-2">
                    Search for professors to start building your network
                  </p>
                </div>
              ) : (
                recentHistory.map((prof, index) => (
                  <div
                    key={index}
                    style={{ animationDelay: `${index * 100}ms` }}
                    className="animate-in fade-in p-4 rounded-md border border-[#003566]/20 bg-[#000814]/50"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="text-sm font-semibold text-white">
                          {prof.name}
                        </div>
                        <div className="text-sm text-[#00B4D8] font-medium">
                          {prof.title} — {prof.university}
                        </div>
                        <div className="text-sm text-[#90E0EF] mt-1">
                          {prof.email}
                        </div>
                        <div className="text-xs text-[#CAF0F8] mt-1">
                          {prof.researchAreas.join(", ")}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => handleSendEmail(prof)}
                          disabled={loading}
                          className="text-xs bg-[#0077B6] hover:bg-[#00B4D8] text-white px-2 py-1 rounded transition-colors disabled:opacity-50"
                        >
                          {loading ? "Sending..." : "Send Email"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <RecentActivity />
        </div>

        {/* Debug Panel */}
        <div className="mt-8">
          <DebugPanel
            onTestBackend={handleTestBackend}
            onTestAuth={handleTestAuth}
            onClearAuth={handleClearAuth}
          />
        </div>
      </div>
    </div>
  );
}
