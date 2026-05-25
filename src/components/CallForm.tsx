import React, { useState } from "react";
import { ChallengeConfig, CallOutcome, Contact } from "../types";
import { Plus, Edit3, Settings, ShieldAlert, CheckCircle2 } from "lucide-react";

interface CallFormProps {
  onAddLog: (
    outcome: CallOutcome,
    contactName?: string,
    companyName?: string,
    notes?: string,
    duration?: number,
    contactId?: string
  ) => void;
  config: ChallengeConfig;
  onUpdateConfig: (newConfig: ChallengeConfig) => void;
  contacts: Contact[];
}

export function CallForm({ onAddLog, config, onUpdateConfig, contacts }: CallFormProps) {
  const [activeTab, setActiveTab] = useState<"quick_add" | "campaign_settings">("quick_add");

  // Quick Add States
  const [outcome, setOutcome] = useState<CallOutcome>("connected");
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [contactName, setContactName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [notes, setNotes] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Target Settings States
  const [pitchName, setPitchName] = useState(config.pitchName);
  const [totalTarget, setTotalTarget] = useState(config.totalTarget);
  const [dailyTarget, setDailyTarget] = useState(config.dailyTarget);
  const [startDate, setStartDate] = useState(config.startDate);
  const [durationDays, setDurationDays] = useState(config.durationDays);
  const [configSuccessMsg, setConfigSuccessMsg] = useState("");

  const handleManualLog = (e: React.FormEvent) => {
    e.preventDefault();
    onAddLog(
      outcome,
      contactName || undefined,
      companyName || undefined,
      notes || undefined,
      0,
      selectedContactId || undefined
    );

    // Provide success feedback
    setSuccessMsg(`Successfully logged call result: ${outcome.toUpperCase()}!`);
    setTimeout(() => setSuccessMsg(""), 3000);

    // Reset Form
    setContactName("");
    setCompanyName("");
    setNotes("");
    setSelectedContactId(null);
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig({
      pitchName,
      totalTarget,
      dailyTarget,
      startDate,
      durationDays,
    });

    setConfigSuccessMsg("Challenge goals and product pitch settings updated successfully!");
    setTimeout(() => setConfigSuccessMsg(""), 3000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      {/* Tab select header */}
      <div className="flex border-b border-slate-800 bg-slate-900/50">
        <button
          onClick={() => setActiveTab("quick_add")}
          id="tab-quick-add"
          className={`flex-1 py-3.5 text-center text-xs font-semibold uppercase tracking-wider border-b-2 transition-all ${
            activeTab === "quick_add"
              ? "border-blue-500 text-blue-400 bg-slate-950/20"
              : "border-transparent text-slate-400 hover:text-slate-300 hover:bg-slate-850/30"
          }`}
        >
          📝 Standard Log Entry
        </button>
        <button
          onClick={() => setActiveTab("campaign_settings")}
          id="tab-campaign-settings"
          className={`flex-1 py-3.5 text-center text-xs font-semibold uppercase tracking-wider border-b-2 transition-all ${
            activeTab === "campaign_settings"
              ? "border-blue-500 text-blue-400 bg-slate-950/20"
              : "border-transparent text-slate-400 hover:text-slate-300 hover:bg-slate-850/30"
          }`}
        >
          ⚙️ Target & Pitch Calibration
        </button>
      </div>

      <div className="p-6">
        {activeTab === "quick_add" ? (
          /* Standard Call Log form */
          <form onSubmit={handleManualLog} className="space-y-4">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-bold text-slate-400 uppercase">ADD HISTORICAL CALL DATA</span>
              {successMsg && (
                <span className="text-xs text-emerald-400 font-medium flex items-center gap-1.5 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/10 animate-pulse">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {successMsg}
                </span>
              )}
            </div>

            {contacts.length > 0 && (
              <div className="bg-[#0C0F16] p-3.5 border border-indigo-500/10 rounded-xl space-y-1">
                <label className="block text-xs font-bold text-indigo-400 uppercase mb-0.5">Select CRM Target Lead (Optional)</label>
                <select
                  value={selectedContactId || ""}
                  onChange={(e) => {
                    const cId = e.target.value;
                    setSelectedContactId(cId || null);
                    const matched = contacts.find((c) => c.id === cId);
                    if (matched) {
                      setContactName(matched.name);
                      setCompanyName(matched.companyName || "");
                    } else {
                      setContactName("");
                      setCompanyName("");
                    }
                  }}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-blue-500 focus:outline-none text-xs rounded-lg px-3 py-2 text-white transition-all font-semibold"
                >
                  <option value="">-- No linked contact (New Lead Manual Entry) --</option>
                  {contacts.map((c) => (
                    <option key={c.id} value={c.id}>
                      👤 {c.name} {c.companyName ? `• ${c.companyName}` : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Lead / Contact Name</label>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-blue-500 focus:outline-none text-sm rounded-xl px-4 py-3 text-white transition-all placeholder-slate-600"
                  placeholder="e.g. David Vance"
                  id="log-contact-name"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Company Name</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-blue-500 focus:outline-none text-sm rounded-xl px-4 py-3 text-white transition-all placeholder-slate-600"
                  placeholder="e.g. TechCorp Solutions"
                  id="log-company-name"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Outcome Status</label>
                <select
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value as CallOutcome)}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-blue-500 focus:outline-none text-sm rounded-xl px-4 py-3 text-white transition-all"
                  id="log-outcome-select"
                >
                  <option value="connected">📞 Connected / Pitch Completed</option>
                  <option value="voicemail">📠 Left Voicemail</option>
                  <option value="no_answer">⏳ No Answer</option>
                  <option value="busy">🚫 Busy / Line Blocked</option>
                  <option value="dnc">⚠️ Do Not Call (DNC)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Detailed notes & key highlights</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-blue-500 focus:outline-none text-sm rounded-xl px-4 py-3 text-white transition-all placeholder-slate-600"
                  placeholder="e.g. Sent pricing deck, scheduling call Wednesday morning..."
                  id="log-call-notes"
                />
              </div>
            </div>

            <button
              type="submit"
              id="submit-manual-log-btn"
              className="w-full mt-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm py-3 rounded-xl border border-slate-700/50 hover:border-slate-600 active:scale-98 transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Save manual outcome
            </button>
          </form>
        ) : (
          /* Calibration Settings */
          <form onSubmit={handleSaveConfig} className="space-y-4">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-bold text-slate-400 uppercase">CONFIGURE YOUR TARGETS</span>
              {configSuccessMsg && (
                <span className="text-xs text-emerald-400 font-medium flex items-center gap-1.5 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/10 animate-pulse">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {configSuccessMsg}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Your core pitch / Product category</label>
              <input
                type="text"
                value={pitchName}
                onChange={(e) => setPitchName(e.target.value)}
                className="w-full bg-slate-955 border border-slate-850 focus:border-blue-500 focus:outline-none text-sm rounded-xl px-4 py-2.5 text-white placeholder-slate-600"
                placeholder="e.g. Creative Design Services, Healthcare B2B software..."
                id="config-pitch-name"
              />
              <span className="text-[10px] text-slate-500 block mt-1">
                This pitch details helps train the AI Sales Coach to output laser-focused conversation objection lines.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Total Target Calls</label>
                <input
                  type="number"
                  value={totalTarget}
                  onChange={(e) => setTotalTarget(Number(e.target.value))}
                  className="w-full bg-slate-955 border border-slate-850 focus:border-blue-500 focus:outline-none text-sm rounded-xl px-4 py-2.5 text-white"
                  placeholder="10000"
                  id="config-total-target"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Daily Pace Goal</label>
                <input
                  type="number"
                  value={dailyTarget}
                  onChange={(e) => setDailyTarget(Number(e.target.value))}
                  className="w-full bg-slate-955 border border-slate-850 focus:border-blue-500 focus:outline-none text-sm rounded-xl px-4 py-2.5 text-white"
                  placeholder="111"
                  id="config-daily-target"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Challenge Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-slate-955 border border-slate-850 focus:border-blue-500 focus:outline-none text-sm rounded-xl px-4 py-2.5 text-white"
                  id="config-start-date"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Total Duration (Days)</label>
                <input
                  type="number"
                  value={durationDays}
                  onChange={(e) => setDurationDays(Number(e.target.value))}
                  className="w-full bg-slate-955 border border-slate-850 focus:border-blue-500 focus:outline-none text-sm rounded-xl px-4 py-2.5 text-white"
                  placeholder="90"
                  id="config-duration-days"
                />
              </div>
            </div>

            <button
              type="submit"
              id="submit-config-btn"
              className="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm py-3 rounded-xl shadow-lg shadow-indigo-600/10 active:scale-98 transition-all flex items-center justify-center gap-2"
            >
              <Settings className="w-4 h-4" /> Calibrate parameters & save profile
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
