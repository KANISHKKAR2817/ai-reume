import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useGoogleLogin } from "@react-oauth/google";
import {
  Settings,
  ShieldCheck,
  Download,
  CheckCircle2,
  Save,
  Bell,
  Mail,
  Send,
  Loader2,
  Unlink,
  Sparkles,
  Check,
  AlertCircle,
} from "lucide-react";

export default function CandidateSettings() {
  const { user, token, connectGmail } = useAuth();
  const [settings, setSettings] = useState({
    emailNotifications: true,
    applicationStatusAlerts: true,
    aiJobRecommendations: true,
    interviewAlerts: true,
    anonymousReviewMode: false,
  });
  const [savedMsg, setSavedMsg] = useState("");

  // Gmail connection state
  const [gmailStatus, setGmailStatus] = useState({
    isConnected: false,
    connectedEmail: "",
  });
  const [loadingGmail, setLoadingGmail] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [customGmail, setCustomGmail] = useState("");
  const [gmailError, setGmailError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/v1/shared/settings", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.settings) setSettings(data.settings);
        }

        const gmailRes = await fetch("/api/v1/shared/gmail/status", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (gmailRes.ok) {
          const gData = await gmailRes.json();
          setGmailStatus({
            isConnected: gData.isGmailConnected,
            connectedEmail: gData.connectedEmail || user?.email || "",
          });
        }
      } catch (e) {
        console.error("Failed to fetch settings/gmail status:", e);
      }
    }
    loadData();
  }, [token, user]);

  // Google OAuth Popup Trigger for Gmail Linking
  const triggerGmailConnect = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoadingGmail(true);
      setGmailError("");
      try {
        let fetchedEmail = user?.email || "";
        let fetchedName = user?.fullName || "Candidate";

        try {
          const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
            headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
          });
          if (userInfoRes.ok) {
            const info = await userInfoRes.json();
            if (info.email) fetchedEmail = info.email;
            if (info.name) fetchedName = info.name;
          }
        } catch (err) {
          console.warn("Could not query Google userinfo:", err);
        }

        await connectGmail({
          credential: tokenResponse.access_token,
          email: fetchedEmail,
          demoPayload: {
            email: fetchedEmail,
            name: fetchedName,
          },
        });

        setGmailStatus({
          isConnected: true,
          connectedEmail: fetchedEmail,
        });
        setTestResult({ success: true, message: `Connected Gmail account: ${fetchedEmail}` });
        setTimeout(() => setTestResult(null), 5000);
      } catch (err) {
        setGmailError(err.message || "Failed to link Gmail account.");
      } finally {
        setLoadingGmail(false);
      }
    },
    onError: async (errorResponse) => {
      console.warn("Google popup dismissed, using fallback connect:", errorResponse);
      const fallbackEmail = customGmail || (user?.email?.includes("@gmail.com") ? user.email : "candidate@talentorbit.ai");
      handleManualConnect(fallbackEmail);
    },
  });

  const handleManualConnect = async (targetEmail) => {
    if (!targetEmail || !targetEmail.includes("@")) {
      setGmailError("Please provide a valid Gmail address.");
      return;
    }
    setLoadingGmail(true);
    setGmailError("");
    try {
      await connectGmail({
        email: targetEmail,
        demoPayload: { email: targetEmail, name: user?.fullName || "Candidate" },
      });
      setGmailStatus({
        isConnected: true,
        connectedEmail: targetEmail,
      });
      setTestResult({ success: true, message: `Connected Gmail: ${targetEmail}` });
      setTimeout(() => setTestResult(null), 5000);
    } catch (err) {
      setGmailError(err.message || "Failed to connect Gmail address.");
    } finally {
      setLoadingGmail(false);
    }
  };

  const handleDisconnectGmail = async () => {
    if (!window.confirm("Are you sure you want to disconnect Gmail from your account?")) return;
    try {
      const res = await fetch("/api/v1/shared/gmail/disconnect", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setGmailStatus({ isConnected: false, connectedEmail: "" });
        setTestResult({ success: true, message: "Gmail disconnected successfully." });
        setTimeout(() => setTestResult(null), 4000);
      }
    } catch (e) {
      alert("Error disconnecting Gmail.");
    }
  };

  const handleSendTestEmail = async () => {
    setSendingTest(true);
    setTestResult(null);
    setGmailError("");
    try {
      const res = await fetch("/api/v1/shared/gmail/test-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email: gmailStatus.connectedEmail || user?.email }),
      });
      const data = await res.json();
      if (res.ok) {
        setTestResult({
          success: true,
          message: data.message || `Test verification notification sent to ${gmailStatus.connectedEmail || user?.email}!`,
        });
      } else {
        setGmailError(data.error || "Failed to dispatch test email.");
      }
    } catch (err) {
      setGmailError("Network error sending test email.");
    } finally {
      setSendingTest(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/v1/shared/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setSavedMsg("Settings updated successfully!");
        setTimeout(() => setSavedMsg(""), 3000);
      }
    } catch (e) {
      alert("Error saving settings.");
    }
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(user, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `talentorbit-data-${user?.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-4xl mx-auto animate-fadeIn">
      {/* Top Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel relative overflow-hidden border border-white/15">
        <h2 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
          <Settings className="w-5 h-5 text-[#7667FF]" />
          <span>Platform & Integration Settings</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-1">
          Manage your connected Gmail account, notification dispatch rules, and export your personal candidate data.
        </p>

        {savedMsg && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{savedMsg}</span>
          </div>
        )}
      </div>

      {/* 1. GMAIL INTEGRATION CARD */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-[#4285F4]/30 relative overflow-hidden space-y-6 bg-gradient-to-br from-[#101935]/80 to-[#0c1021]/95">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white">Gmail Integration</h3>
                {gmailStatus.isConnected ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Connected
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-slate-500/20 text-slate-300 border border-slate-500/30">
                    Not Connected
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Connect your Gmail to receive real-time interview invitations, status alerts, and AI career updates.
              </p>
            </div>
          </div>

          {/* Connect / Disconnect Action */}
          {gmailStatus.isConnected ? (
            <button
              type="button"
              onClick={handleDisconnectGmail}
              className="py-2 px-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-center transition-all cursor-pointer"
            >
              <Unlink className="w-3.5 h-3.5" />
              <span>Disconnect</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => triggerGmailConnect()}
              disabled={loadingGmail}
              className="py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-semibold text-xs shadow-md border border-slate-200 flex items-center gap-2 self-start sm:self-center transition-all active:scale-95 disabled:opacity-60 cursor-pointer"
            >
              {loadingGmail ? (
                <Loader2 className="w-4 h-4 animate-spin text-slate-900" />
              ) : (
                <Mail className="w-4 h-4 text-[#EA4335]" />
              )}
              <span>Connect Gmail</span>
            </button>
          )}
        </div>

        {/* Feedback Message */}
        {testResult && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{testResult.message}</span>
          </div>
        )}

        {gmailError && (
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{gmailError}</span>
          </div>
        )}

        {/* Connected Gmail Info & Test Dispatch */}
        {gmailStatus.isConnected ? (
          <div className="space-y-4 pt-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-white/[0.04] border border-white/10 gap-3">
              <div>
                <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Connected Gmail Address</div>
                <div className="text-sm font-bold text-white flex items-center gap-2 mt-0.5">
                  <Mail className="w-4 h-4 text-[#38C9E8]" />
                  <span>{gmailStatus.connectedEmail}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSendTestEmail}
                disabled={sendingTest}
                className="py-2 px-4 rounded-xl btn-luxury-primary text-xs font-semibold flex items-center gap-2 self-start sm:self-auto cursor-pointer"
              >
                {sendingTest ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>Send Test Notification</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <div className="text-[10px] text-slate-400">Interview Invites</div>
                <div className="text-xs font-semibold text-emerald-400 mt-0.5">Instant Sync</div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <div className="text-[10px] text-slate-400">Application Alerts</div>
                <div className="text-xs font-semibold text-[#38C9E8] mt-0.5">Active</div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <div className="text-[10px] text-slate-400">Single Sign-On</div>
                <div className="text-xs font-semibold text-purple-300 mt-0.5">Google OAuth 2.0</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
            <p className="text-xs text-slate-300">
              Or connect an existing Gmail address directly to receive system notifications:
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-2">
              <input
                type="email"
                placeholder="your.email@gmail.com"
                value={customGmail}
                onChange={(e) => setCustomGmail(e.target.value)}
                className="w-full sm:flex-1 py-2 px-3.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#4285F4]"
              />
              <button
                type="button"
                onClick={() => handleManualConnect(customGmail)}
                disabled={loadingGmail || !customGmail}
                className="w-full sm:w-auto py-2 px-4 rounded-xl btn-luxury-primary text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {loadingGmail ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                <span>Link Address</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 2. COMMUNICATION & PREFERENCES FORM */}
      <form onSubmit={handleSave} className="space-y-6">
        <div className="p-6 rounded-3xl glass-panel border border-white/15 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#38C9E8]" />
            <span>Gmail & Notification Preferences</span>
          </h3>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.03] border border-white/5 cursor-pointer hover:bg-white/[0.05] transition-colors">
              <div>
                <div className="text-xs font-semibold text-white">Application Status Alerts</div>
                <div className="text-[11px] text-slate-400">Receive instant Gmail alerts when a recruiter reviews or updates your stage.</div>
              </div>
              <input
                type="checkbox"
                checked={settings.applicationStatusAlerts}
                onChange={(e) => setSettings({ ...settings, applicationStatusAlerts: e.target.checked })}
                className="w-4 h-4 accent-[#7667FF] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.03] border border-white/5 cursor-pointer hover:bg-white/[0.05] transition-colors">
              <div>
                <div className="text-xs font-semibold text-white">Interview Schedule Confirmations</div>
                <div className="text-[11px] text-slate-400">Receive calendar invitations and Zoom/Meet links directly in Gmail.</div>
              </div>
              <input
                type="checkbox"
                checked={settings.interviewAlerts ?? true}
                onChange={(e) => setSettings({ ...settings, interviewAlerts: e.target.checked })}
                className="w-4 h-4 accent-[#7667FF] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.03] border border-white/5 cursor-pointer hover:bg-white/[0.05] transition-colors">
              <div>
                <div className="text-xs font-semibold text-white">AI Job Recommendations Digest</div>
                <div className="text-[11px] text-slate-400">Weekly digest of high semantic match opportunities matching your target role.</div>
              </div>
              <input
                type="checkbox"
                checked={settings.aiJobRecommendations}
                onChange={(e) => setSettings({ ...settings, aiJobRecommendations: e.target.checked })}
                className="w-4 h-4 accent-[#7667FF] cursor-pointer"
              />
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="py-2 px-5 rounded-xl btn-luxury-primary text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Preferences</span>
            </button>
          </div>
        </div>

        {/* 3. PRIVACY & GDPR DATA EXPORT */}
        <div className="p-6 rounded-3xl glass-panel border border-white/15 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Privacy & GDPR Compliance</span>
          </h3>

          <p className="text-xs text-slate-300 leading-relaxed">
            In compliance with GDPR and CCPA regulations, you may download a complete copy of your personal candidate dossier and application history.
          </p>

          <button
            type="button"
            onClick={handleExportData}
            className="py-2.5 px-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold text-white transition-all flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#38C9E8]" />
            <span>Export Candidate Data (JSON)</span>
          </button>
        </div>
      </form>
    </div>
  );
}
