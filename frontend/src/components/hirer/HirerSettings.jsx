import React, { useState, useEffect } from "react";
import {
  Shield,
  Bell,
  Sliders,
  FileCheck,
  CheckCircle2,
  Clock,
  User,
  Building,
  Key,
  Download,
  AlertTriangle,
  Sparkles,
  Mail,
  Send,
  Check,
  Loader2,
  Unlink,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function HirerSettings() {
  const [activeTab, setActiveTab] = useState("general");
  const [settings, setSettings] = useState({
    notifications: {
      emailOnApplication: true,
      emailOnInterviewAccepted: true,
      weeklyDigest: true
    },
    screeningThreshold: 75,
    autoShortlist: true,
    defaultInterviewDuration: "45 minutes",
    twoFactorEnabled: true
  });
  const [auditLogs, setAuditLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

  // Gmail states
  const [gmailStatus, setGmailStatus] = useState({ isConnected: false, connectedEmail: "" });
  const [sendingTest, setSendingTest] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [customEmail, setCustomEmail] = useState("");

  const { token } = useAuth();

  useEffect(() => {
    if (token) {
      fetchAuditLogs();
      fetchSettings();
      fetchGmailStatus();
    }
  }, [token]);

  const fetchGmailStatus = async () => {
    try {
      const res = await fetch("/api/v1/shared/gmail/status", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setGmailStatus({
          isConnected: data.isGmailConnected,
          connectedEmail: data.connectedEmail || "recruiter@talentorbit.ai"
        });
      }
    } catch (e) {}
  };

  const handleSendTestNotification = async () => {
    setSendingTest(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/v1/shared/gmail/test-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email: gmailStatus.connectedEmail }),
      });
      const data = await res.json();
      if (res.ok) {
        setTestResult({ success: true, message: data.message });
      } else {
        setTestResult({ success: false, message: data.error || "Failed to dispatch test notification." });
      }
    } catch (e) {
      setTestResult({ success: false, message: "Network error sending test email." });
    } finally {
      setSendingTest(false);
      setTimeout(() => setTestResult(null), 5000);
    }
  };

  const handleLinkGmail = async (emailToLink) => {
    if (!emailToLink) return;
    try {
      const res = await fetch("/api/auth/connect-gmail", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email: emailToLink }),
      });
      if (res.ok) {
        setGmailStatus({ isConnected: true, connectedEmail: emailToLink });
        setTestResult({ success: true, message: `Connected Gmail: ${emailToLink}` });
        setTimeout(() => setTestResult(null), 4000);
      }
    } catch (e) {}
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/v1/shared/settings", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.settings) setSettings((prev) => ({ ...prev, ...data.settings }));
      }
    } catch (err) {
      console.error("Failed to load settings:", err);
    }
  };

  const fetchAuditLogs = async () => {
    setLoadingLogs(true);
    try {
      const res = await fetch("/api/v1/shared/audit-logs", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data.logs || []);
      }
    } catch (err) {
      console.error("Failed to load audit logs:", err);
    } finally {
      setLoadingLogs(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/v1/shared/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ settings })
      });
      if (res.ok) {
        setSaveStatus("✅ Configuration saved successfully.");
        setTimeout(() => setSaveStatus(""), 3500);
      }
    } catch (err) {
      alert("Error saving settings: " + err.message);
    }
  };

  const handleExportAuditLogs = () => {
    const jsonStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(auditLogs, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonStr);
    downloadAnchor.setAttribute("download", `TalentOrbit_Enterprise_Audit_Logs_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#101629]/90 to-[#18213f]/80 p-6 rounded-2xl border border-white/10 backdrop-blur-xl">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#7667FF]/15 text-[#7667FF] border border-[#7667FF]/30 mb-2">
            <Shield className="w-3.5 h-3.5" />
            Enterprise Governance
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Organization & Recruiting Settings</h2>
          <p className="text-sm text-slate-400 mt-1">
            Fine-tune AI screening sensitivity, recruiter alert preferences, compliance rules, and SOC2 audit trails.
          </p>
        </div>
      </div>

      {saveStatus && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          {saveStatus}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-3">
        <button
          onClick={() => setActiveTab("general")}
          className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
            activeTab === "general" ? "bg-white/10 text-white font-semibold" : "text-slate-400 hover:text-white"
          }`}
        >
          Screening & Notifications
        </button>
        <button
          onClick={() => setActiveTab("compliance")}
          className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
            activeTab === "compliance" ? "bg-white/10 text-white font-semibold" : "text-slate-400 hover:text-white"
          }`}
        >
          Security & Privacy
        </button>
        <button
          onClick={() => setActiveTab("audit")}
          className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
            activeTab === "audit" ? "bg-white/10 text-white font-semibold" : "text-slate-400 hover:text-white"
          }`}
        >
          Enterprise Audit Trail ({auditLogs.length})
        </button>
      </div>

      {/* TAB 1: General & AI Screening Sensitivity */}
      {activeTab === "general" && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          <div className="p-6 rounded-2xl bg-[#101629]/80 border border-white/10 space-y-6">
            <div>
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#7667FF]" />
                AI Screening Automation Engine
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Configure minimum match thresholds for candidate auto-classification
              </p>
            </div>

            <div className="space-y-4 max-w-xl">
              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-2">
                  <span>Semantic Match Qualification Bar</span>
                  <span className="font-bold text-[#38C9E8]">{settings.screeningThreshold}% Match</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="95"
                  value={settings.screeningThreshold}
                  onChange={(e) => setSettings({ ...settings, screeningThreshold: Number(e.target.value) })}
                  className="w-full accent-[#7667FF] cursor-pointer"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Resumes matching at or above this threshold will be flagged as High Priority.
                </p>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/5">
                <div>
                  <div className="text-xs font-medium text-white">Auto-Advancement to Shortlist</div>
                  <div className="text-[11px] text-slate-400">
                    Automatically move applicants who exceed the bar directly into the Shortlisted pipeline stage.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoShortlist}
                  onChange={(e) => setSettings({ ...settings, autoShortlist: e.target.checked })}
                  className="w-4 h-4 accent-[#7667FF] cursor-pointer"
                />
              </div>
            </div>

            {/* GMAIL RECRUITER DISPATCH INTEGRATION */}
            <div className="pt-4 border-t border-white/10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#EA4335]" />
                  <span>Gmail Dispatch & Communications</span>
                </h3>
                {gmailStatus.isConnected ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Connected
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-slate-500/20 text-slate-400 border border-slate-500/30">
                    Not Connected
                  </span>
                )}
              </div>

              {testResult && (
                <div className={`p-3 rounded-xl mb-3 text-xs flex items-center gap-2 ${
                  testResult.success
                    ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-300"
                    : "bg-rose-500/10 border border-rose-500/30 text-rose-300"
                }`}>
                  {testResult.success ? <Check className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                  <span>{testResult.message}</span>
                </div>
              )}

              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-slate-400">Connected Recruiting Gmail</div>
                    <div className="text-xs font-bold text-white flex items-center gap-1.5 mt-0.5">
                      <Mail className="w-3.5 h-3.5 text-[#38C9E8]" />
                      <span>{gmailStatus.connectedEmail || "recruiter@talentorbit.ai"}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSendTestNotification}
                    disabled={sendingTest}
                    className="py-1.5 px-3.5 rounded-lg bg-[#7667FF]/20 hover:bg-[#7667FF]/30 border border-[#7667FF]/40 text-purple-200 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                  >
                    {sendingTest ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    <span>Test Gmail Dispatch</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">

              <div className="space-y-3 max-w-xl text-xs">
                <label className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 cursor-pointer hover:bg-white/[0.07] transition-colors">
                  <div>
                    <span className="text-white font-medium block">Instant Applicant Notification</span>
                    <span className="text-slate-400 text-[11px]">Receive an immediate ping when a high-match candidate applies</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.notifications.emailOnApplication}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        notifications: { ...settings.notifications, emailOnApplication: e.target.checked }
                      })
                    }
                    className="w-4 h-4 accent-[#7667FF]"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 cursor-pointer hover:bg-white/[0.07] transition-colors">
                  <div>
                    <span className="text-white font-medium block">Interview Confirmation Alerts</span>
                    <span className="text-slate-400 text-[11px]">Alert hiring team when a candidate confirms their slot</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.notifications.emailOnInterviewAccepted}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        notifications: { ...settings.notifications, emailOnInterviewAccepted: e.target.checked }
                      })
                    }
                    className="w-4 h-4 accent-[#7667FF]"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 cursor-pointer hover:bg-white/[0.07] transition-colors">
                  <div>
                    <span className="text-white font-medium block">Weekly Recruitment Health Digest</span>
                    <span className="text-slate-400 text-[11px]">Comprehensive breakdown of requisitions, response times, and pipeline health</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.notifications.weeklyDigest}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        notifications: { ...settings.notifications, weeklyDigest: e.target.checked }
                      })
                    }
                    className="w-4 h-4 accent-[#7667FF]"
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-white/10">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7667FF] to-[#38C9E8] text-white font-medium text-xs hover:opacity-95 transition-all shadow-lg shadow-[#7667FF]/20"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: Compliance & Security */}
      {activeTab === "compliance" && (
        <div className="p-6 rounded-2xl bg-[#101629]/80 border border-white/10 space-y-6">
          <div>
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              Security & Identity Protection
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Enforce role-based access control and applicant personal identifiable information (PII) protections
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Two-Factor Authentication (2FA)</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  Enforced
                </span>
              </div>
              <p className="text-xs text-slate-400">
                All hiring team members must authenticate via Google SSO or verified two-factor security keys.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Anonymized Bias-Reduced Screening</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#7667FF]/15 text-[#7667FF] border border-[#7667FF]/30">
                  Active
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Candidate demographic markers (gender, age, photo) are obscured during initial AI resume scoring rounds.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 space-y-3">
            <h4 className="text-xs font-semibold text-white">GDPR & CCPA Applicant Data Management</h4>
            <p className="text-xs text-slate-400">
              Download complete organization candidate logs or trigger automated 90-day PII retention purges.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={handleExportAuditLogs}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-white bg-white/10 hover:bg-white/15 border border-white/15 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#38C9E8]" />
                Download Compliance Archive
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Real-Time Audit Trail */}
      {activeTab === "audit" && (
        <div className="p-6 rounded-2xl bg-[#101629]/80 border border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#7667FF]" />
                Immutable System Audit Trail
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Every job publication, interview schedule, candidate status shift, and scorecard submission is recorded.
              </p>
            </div>
            <button
              onClick={handleExportAuditLogs}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-white/10 hover:bg-white/15 border border-white/10 transition-colors self-start sm:self-auto"
            >
              <Download className="w-3.5 h-3.5 text-[#38C9E8]" />
              Export Audit JSON
            </button>
          </div>

          {loadingLogs ? (
            <div className="space-y-2 py-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 rounded-xl bg-white/5 animate-pulse"></div>
              ))}
            </div>
          ) : auditLogs.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">No audit logs recorded yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 font-medium">
                    <th className="pb-3 px-3">Timestamp</th>
                    <th className="pb-3 px-3">Action</th>
                    <th className="pb-3 px-3">Actor</th>
                    <th className="pb-3 px-3">Audit Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString([], {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#7667FF]/15 text-[#7667FF] border border-[#7667FF]/30">
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-300 font-medium whitespace-nowrap">{log.actor}</td>
                      <td className="py-3 px-3 text-slate-400">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
