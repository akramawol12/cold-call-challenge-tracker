import React, { useState, useEffect, useRef } from "react";
import { CallOutcome, CallLog, Contact } from "../types";
import { Play, Pause, Square, Phone, PhoneCall, Check, Clock, UserPlus, FileText } from "lucide-react";

interface ActiveSessionProps {
  onAddLog: (
    outcome: CallOutcome,
    contactName?: string,
    companyName?: string,
    notes?: string,
    duration?: number,
    contactId?: string
  ) => void;
  dailyTarget: number;
  contacts: Contact[];
}

export function ActiveSession({ onAddLog, dailyTarget, contacts }: ActiveSessionProps) {
  const [isActive, setIsActive] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [sessionCount, setSessionCount] = useState<number>(0);
  const [lastOutcome, setLastOutcome] = useState<CallOutcome | null>(null);

  // Active dialing contact link for quick logs
  const [activeContactId, setActiveContactId] = useState<string | null>(null);

  // Form states for manual log inside the session
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [contactName, setContactName] = useState<string>("");
  const [companyName, setCompanyName] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [outcome, setOutcome] = useState<CallOutcome>("connected");

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Focus timer management
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isActive]);

  const toggleSession = () => {
    setIsActive(!isActive);
  };

  const stopSession = () => {
    setIsActive(false);
    setElapsedSeconds(0);
    setSessionCount(0);
    setLastOutcome(null);
    setActiveContactId(null);
  };

  const handleQuickLog = (selectedOutcome: CallOutcome) => {
    const matched = contacts.find((c) => c.id === activeContactId);
    
    onAddLog(
      selectedOutcome,
      matched ? matched.name : undefined,
      matched ? matched.companyName : undefined,
      "Quick focus-timer log",
      0,
      activeContactId || undefined
    );
    setSessionCount((prev) => prev + 1);
    setLastOutcome(selectedOutcome);

    // Provide short UI feedback flash
    setTimeout(() => {
      setLastOutcome(null);
    }, 2000);
  };

  const handleSaveDetailedLog = (e: React.FormEvent) => {
    e.preventDefault();
    onAddLog(
      outcome,
      contactName || undefined,
      companyName || undefined,
      notes || undefined,
      0,
      selectedContactId || undefined
    );
    setSessionCount((prev) => prev + 1);
    setLastOutcome(outcome);

    // Reset Form
    setContactName("");
    setCompanyName("");
    setNotes("");
    setSelectedContactId(null);
    setIsFormOpen(false);

    setTimeout(() => {
      setLastOutcome(null);
    }, 2000);
  };

  const formatTime = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return [
      hrs > 0 ? String(hrs).padStart(2, "0") : null,
      String(mins).padStart(2, "0"),
      String(secs).padStart(2, "0"),
    ]
      .filter(Boolean)
      .join(":");
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden relative">
      {/* Visual background indicator when actively calling */}
      {isActive && (
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500 animate-pulse" />
      )}

      {/* Header section */}
      <div className="p-6 border-b border-slate-800 flex flex-wrap gap-4 justify-between items-center bg-slate-900/50">
        <div>
          <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
            <Clock className={`w-5 h-5 ${isActive ? "text-blue-400 animate-spin" : "text-slate-400"}`} />
            Active Dialing Session
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Optimize dial speeds with dedicated focus tools & hot keys.
          </p>
        </div>

        {/* Controls */}
        <div className="flex gap-2">
          {!isActive && elapsedSeconds === 0 ? (
            <button
              onClick={toggleSession}
              id="start-session-btn"
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-sm px-4 py-2 rounded-xl border border-blue-500/10 shadow-lg shadow-indigo-500/10 active:scale-95 transition-all text-xs cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              Start Focus Session
            </button>
          ) : (
            <>
              <button
                onClick={toggleSession}
                id="pause-session-btn"
                className={`flex items-center gap-1.5 font-medium text-sm px-3.5 py-2 rounded-xl transition-all cursor-pointer ${
                  isActive
                    ? "bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-500/10"
                    : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/10"
                }`}
              >
                {isActive ? (
                  <>
                    <Pause className="w-4 h-4 fill-white" /> Pause Session
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" /> Resume Focus
                  </>
                )}
              </button>
              <button
                onClick={stopSession}
                id="stop-session-btn"
                className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-750 font-medium text-sm px-3.5 py-2 rounded-xl transition-all cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-slate-300" /> End
              </button>
            </>
          )}
        </div>
      </div>

      {/* Focus Interface */}
      <div className="p-6">
        {isActive || elapsedSeconds > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Live Session Metrics */}
            <div className="lg:col-span-5 flex flex-col justify-center items-center bg-slate-950/65 rounded-xl border border-slate-800/80 p-6 text-center relative">
              <div className="absolute top-3 right-3 flex items-center gap-1.5">
                <span className="flex h-2.5 w-2.5 relative">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isActive ? "bg-red-400" : "bg-amber-400"}`}></span>
                  <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isActive ? "bg-red-500" : "bg-amber-500"}`}></span>
                </span>
                <span className="text-[10px] font-mono tracking-wider font-semibold uppercase text-slate-400">
                  {isActive ? "LIVE TIMER" : "PAUSED"}
                </span>
              </div>

              <div className="font-mono text-5xl font-bold text-white tracking-tight drop-shadow-sm mt-4">
                {formatTime(elapsedSeconds)}
              </div>
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono font-medium mt-1">Elapsed Dialing Time</span>

              {/* Counts */}
              <div className="grid grid-cols-2 gap-4 w-full mt-6 pt-5 border-t border-slate-800/80">
                <div>
                  <div className="text-xl font-mono font-bold text-blue-400">{sessionCount}</div>
                  <div className="text-[10px] uppercase font-semibold text-slate-400 mt-0.5">Session Calls</div>
                </div>
                <div>
                  <div className="text-xl font-mono font-bold text-slate-300">
                    {elapsedSeconds > 0 ? (sessionCount / (elapsedSeconds / 3600)).toFixed(1) : "0"}
                  </div>
                  <div className="text-[10px] uppercase font-semibold text-slate-400 mt-0.5">Calls / Hour</div>
                </div>
              </div>
            </div>

            {/* Quick Logging Workspace */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-xs uppercase font-semibold tracking-wider text-slate-400">
                    RAPID LOGGER WORKSPACE
                  </h4>
                  {lastOutcome && (
                    <span className="text-xs text-emerald-400 font-medium flex items-center gap-1 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/10">
                      <Check className="w-3.5 h-3.5" /> Logged {lastOutcome.replace("_", " ")}
                    </span>
                  )}
                </div>

                {/* Link focus session to CRM contact */}
                {!isFormOpen && contacts.length > 0 && (
                  <div className="mb-4 bg-[#0C0F16] p-3 border border-indigo-500/10 rounded-xl space-y-1.5">
                    <label className="block text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
                      🎯 Target Linked CRM Lead
                    </label>
                    <select
                      value={activeContactId || ""}
                      onChange={(e) => setActiveContactId(e.target.value || null)}
                      className="w-full bg-slate-900 border border-slate-800 text-xs p-2.5 rounded-lg text-white font-semibold focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-550"
                    >
                      <option value="">-- No linked contact (Manual log) --</option>
                      {contacts.map((c) => (
                        <option key={c.id} value={c.id}>
                          👤 {c.name} {c.companyName ? `• ${c.companyName}` : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {!isFormOpen ? (
                  <div className="space-y-4">
                    {/* Compact One-Click Log Buttons */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <button
                        onClick={() => handleQuickLog("connected")}
                        id="quick-log-connected"
                        disabled={!isActive}
                        className="flex flex-col items-center justify-center p-4 bg-emerald-955 hover:bg-emerald-950/70 text-emerald-400 hover:text-emerald-300 border border-emerald-800/50 rounded-xl transition-all disabled:opacity-40 disabled:pointer-events-none active:scale-95 group cursor-pointer"
                      >
                        <PhoneCall className="w-5 h-5 mb-1.5 text-emerald-400 group-hover:scale-110 transition-transform" />
                        <span className="text-xs font-semibold">Connected</span>
                      </button>

                      <button
                        onClick={() => handleQuickLog("voicemail")}
                        id="quick-log-voicemail"
                        disabled={!isActive}
                        className="flex flex-col items-center justify-center p-4 bg-blue-955 hover:bg-blue-950/70 text-blue-400 hover:text-blue-300 border border-blue-800/50 rounded-xl transition-all disabled:opacity-40 disabled:pointer-events-none active:scale-95 group cursor-pointer"
                      >
                        <FileText className="w-5 h-5 mb-1.5 text-blue-400 group-hover:scale-110 transition-transform" />
                        <span className="text-xs font-semibold">Left VM</span>
                      </button>

                      <button
                        onClick={() => handleQuickLog("no_answer")}
                        id="quick-log-no-answer"
                        disabled={!isActive}
                        className="flex flex-col items-center justify-center p-4 bg-slate-800/40 hover:bg-slate-800 text-slate-300 border border-slate-700/60 rounded-xl transition-all disabled:opacity-40 disabled:pointer-events-none active:scale-95 group cursor-pointer"
                      >
                        <Phone className="w-5 h-5 mb-1.5 text-slate-400 group-hover:scale-110 transition-transform" />
                        <span className="text-xs font-semibold">No Answer</span>
                      </button>

                      <button
                        onClick={() => handleQuickLog("busy")}
                        id="quick-log-busy"
                        disabled={!isActive}
                        className="flex flex-col items-center justify-center p-4 bg-amber-955 hover:bg-amber-950/70 text-amber-500 hover:text-amber-400 border border-amber-800/50 rounded-xl transition-all disabled:opacity-40 disabled:pointer-events-none active:scale-95 group cursor-pointer"
                      >
                        <PhoneCall className="w-5 h-5 mb-1.5 text-amber-500 group-hover:scale-110 transition-transform" />
                        <span className="text-xs font-semibold">Line Busy</span>
                      </button>
                    </div>

                    {/* DNC Single Click */}
                    <button
                      onClick={() => handleQuickLog("dnc")}
                      id="quick-log-dnc"
                      disabled={!isActive}
                      className="w-full text-center py-2.5 bg-red-955 hover:bg-red-950/50 text-red-400 border border-red-900/50 hover:border-red-800 rounded-xl text-xs font-semibold disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
                    >
                      ⚠️ Flag Number as Do Not Call (DNC) / Out of Service
                    </button>

                    <div className="text-center pt-2">
                      <button
                        onClick={() => setIsFormOpen(true)}
                        id="open-detailed-log-btn"
                        disabled={!isActive}
                        className="text-xs text-indigo-400 hover:text-indigo-300 hover:underline font-medium inline-flex items-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" /> Set contact parameters / Log details for last dial...
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSaveDetailedLog} className="space-y-4 bg-slate-950/40 p-4 border border-slate-805 rounded-xl">
                    {contacts.length > 0 && (
                      <div className="border-b border-slate-850 pb-3">
                        <label className="block text-[10px] font-bold text-indigo-400 uppercase mb-1">Link to existing CRM contact</label>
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
                          className="w-full bg-slate-900 border border-slate-755 text-xs p-2 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                        >
                          <option value="">-- Manual Entry / Custom Lead --</option>
                          {contacts.map((c) => (
                            <option key={c.id} value={c.id}>
                              👤 {c.name} {c.companyName ? `(${c.companyName})` : ""}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Contact Name</label>
                        <input
                          type="text"
                          value={contactName}
                          required
                          onChange={(e) => setContactName(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-750 text-xs px-3 py-2 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                          placeholder="e.g. John Doe"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Company / Organization</label>
                        <input
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-750 text-xs px-3 py-2 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                          placeholder="e.g. Acme Corp"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Outcome</label>
                        <select
                          value={outcome}
                          onChange={(e) => setOutcome(e.target.value as CallOutcome)}
                          className="w-full bg-slate-900 border border-slate-750 text-xs p-2 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                        >
                          <option value="connected">Connected / Pitch Completed</option>
                          <option value="voicemail">Left Voicemail</option>
                          <option value="no_answer">No Answer</option>
                          <option value="busy">Busy / Call Back</option>
                          <option value="dnc">Do Not Call (DNC)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Brief Call Notes</label>
                        <input
                          type="text"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-750 text-xs px-3 py-2 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                          placeholder="Interested but requested email details..."
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedContactId(null);
                          setIsFormOpen(false);
                        }}
                        className="text-xs text-slate-450 hover:text-slate-200 px-3 py-2 font-medium cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2 rounded-lg shadow-lg shadow-indigo-500/10 cursor-pointer animate-pulse"
                      >
                        Save Call to CRM Log
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {!isActive && (
                <div className="text-center p-3.5 bg-slate-850/60 rounded-xl border border-dotted border-slate-750/85 mt-4 text-[11px] text-slate-450">
                  ⚡ Dialing focus timer is currently idle. Click **Start Focus Session** to begin rapid-fire logging.
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Empty state of session */
          <div className="text-center py-12 flex flex-col items-center max-w-sm mx-auto">
            <div className="p-4 bg-slate-800/40 rounded-full text-slate-400 border border-slate-800 mb-4">
              <PhoneCall className="w-7 h-7 text-indigo-400 animate-pulse" />
            </div>
            <h4 className="font-display font-bold text-white text-base">Ready to start calling?</h4>
            <p className="text-xs text-slate-400 mt-1 mb-5 leading-normal">
              Launch a dialed focus segment to keep a strict timeline, watch conversion speeds, and log callers instantly in one click.
            </p>
            <button
              onClick={toggleSession}
              id="initialize-session-btn"
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm px-5 py-2.5 rounded-xl border border-indigo-500/10 shadow-lg shadow-indigo-500/15 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              Initialize Live Dialer Loop
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
