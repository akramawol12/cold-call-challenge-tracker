import React, { useState, useEffect } from "react";
import { CallLog, CallOutcome, Contact, Reminder, TrackedProspect } from "./types";
import { ContactManager } from "./components/ContactManager";
import { PhoneTracker } from "./components/PhoneTracker";
import { MotivationQuotes } from "./components/MotivationQuotes";
import { PipelineAnalytics } from "./components/PipelineAnalytics";
import { NavigationDock } from "./components/NavigationDock";
import { 
  Target, 
  Sparkles, 
  PhoneCall,
  Flame,
  UserCheck,
  CheckCircle2,
  Lock
} from "lucide-react";

export default function App() {
  const [logs, setLogs] = useState<CallLog[]>(() => {
    const saved = localStorage.getItem("coldcall_challenge_logs");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse logs storage:", e);
      }
    }
    return [];
  });

  // Contact list state loaded from localStorage, with helpful starting sample prospects
  const [contactsList, setContactsList] = useState<Contact[]>(() => {
    const saved = localStorage.getItem("coldcall_challenge_contacts");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse contacts storage:", e);
      }
    }
    return [
      { id: "sample-1", name: "Sarah Jenkins", companyName: "Global Tech Solutions", phone: "+1 (555) 902-3112", email: "sarah@gtsoftware.io", notes: "Decision maker for design tech procurement. Uses legacy systems.", createdAt: new Date().toISOString() },
      { id: "sample-2", name: "Marcus Thorne", companyName: "Forge & Foundry", phone: "+1 (555) 384-2900", email: "m.thorne@forgemetals.com", notes: "Expressed light interest on LinkedIn. Ready to hear closing pitch.", createdAt: new Date().toISOString() }
    ];
  });

  // Follow-up Reminders state loaded from localStorage
  const [remindersList, setRemindersList] = useState<Reminder[]>(() => {
    const saved = localStorage.getItem("coldcall_challenge_reminders");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse reminders storage:", e);
      }
    }
    return [
      { id: "rem-1", contactId: "sample-1", contactName: "Sarah Jenkins", dueDate: "2026-05-28", notes: "Callback about custom discovery service proposal document", completed: false }
    ];
  });

  const [eatTime, setEatTime] = useState<string>("");
  const [traditionalTime, setTraditionalTime] = useState<string>("");

  // Sync state with localstorage
  useEffect(() => {
    localStorage.setItem("coldcall_challenge_logs", JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem("coldcall_challenge_contacts", JSON.stringify(contactsList));
  }, [contactsList]);

  useEffect(() => {
    localStorage.setItem("coldcall_challenge_reminders", JSON.stringify(remindersList));
  }, [remindersList]);

  // Tracked Prospects state loaded from localStorage, with helpful starting sample prospects
  const [prospectsList, setProspectsList] = useState<TrackedProspect[]>(() => {
    const saved = localStorage.getItem("coldcall_challenge_tracked_prospects");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse prospects list:", e);
      }
    }
    return [
      {
        id: "tr-1",
        phone: "+1 (555) 0192-3841",
        companyName: "Zenith Tech Systems",
        companyType: "SaaS / Tech",
        notes: "Enterprise lead interested in custom AI integrations.",
        status: "pending",
        updatedAt: new Date().toISOString()
      },
      {
        id: "tr-2",
        phone: "+1 (555) 1294-8572",
        companyName: "Bay Area Dental Group",
        companyType: "Healthcare & Biotech",
        notes: "Callback scheduled. Decision maker is Dr. Miller.",
        status: "connected",
        updatedAt: new Date().toISOString()
      },
      {
        id: "tr-3",
        phone: "+1 (555) 7731-9042",
        companyName: "Metro Property Mgmt",
        companyType: "Real Estate / Construction",
        notes: "Needs property operations workflow automated. Very busy.",
        status: "busy",
        updatedAt: new Date().toISOString()
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem("coldcall_challenge_tracked_prospects", JSON.stringify(prospectsList));
  }, [prospectsList]);

  // Real-time Clock loop for East Africa & Traditional Ethiopian Local Time
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      // Standard East Africa Time (UTC+3)
      const eatStr = now.toLocaleTimeString("en-US", {
        timeZone: "Africa/Addis_Ababa",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      });
      setEatTime(eatStr);

      // Traditional 12-hour cycle starting at sunrise
      const parts = eatStr.split(":");
      const eatHour = parseInt(parts[0], 10);
      const eatMin = parts[1];
      
      const traditionalHour = ((eatHour - 6 + 24) % 12) || 12;
      const isNight = eatHour >= 18 || eatHour < 6;
      const periodLabel = isNight ? "ማታ" : "ቀን"; // ማታ (night/evening) vs ቀን (day)
      const englishLabel = isNight ? "Night" : "Day";

      setTraditionalTime(`${traditionalHour}:${eatMin} ${periodLabel} (${englishLabel})`);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  // CRUD Logging events
  const handleAddLog = (
    outcome: CallOutcome,
    contactName?: string,
    companyName?: string,
    notes?: string,
    duration?: number,
    contactId?: string
  ) => {
    const newLog: CallLog = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toISOString(),
      outcome,
      contactName: contactName || undefined,
      companyName: companyName || undefined,
      contactId: contactId || undefined,
      notes: notes || undefined,
      duration: duration || 0,
    };
    setLogs((prev) => [newLog, ...prev]);
  };

  // Contacts CRM event handlers
  const handleAddContact = (newC: Omit<Contact, "id" | "createdAt">) => {
    const freshC: Contact = {
      ...newC,
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
    };
    setContactsList((prev) => [freshC, ...prev]);
  };

  const handleDeleteContact = (id: string) => {
    setContactsList((prev) => prev.filter((c) => c.id !== id));
    // Cascade delete related followups
    setRemindersList((prev) => prev.filter((r) => r.contactId !== id));
  };

  // Reminders event handlers
  const handleAddReminder = (newR: Omit<Reminder, "id" | "completed">) => {
    const freshR: Reminder = {
      ...newR,
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      completed: false,
    };
    setRemindersList((prev) => [freshR, ...prev]);
  };

  const handleToggleReminder = (id: string) => {
    setRemindersList((prev) =>
      prev.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r))
    );
  };

  const handleDeleteReminder = (id: string) => {
    setRemindersList((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div id="app-root" className="min-h-screen bg-[#04060A] text-slate-200 flex flex-col font-sans selection:bg-indigo-600/35 selection:text-white relative pb-12">
      <div id="app-top" className="absolute top-0 left-0 w-full h-1 pointer-events-none" />
      {/* Absolute background visual polish */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[450px] bg-gradient-to-b from-indigo-950/15 via-indigo-950/2 to-transparent blur-[120px] pointer-events-none rounded-full" />

      {/* Simplified Streamlined Top Header */}
      <header className="border-b border-slate-900 bg-[#07090E]/60 backdrop-blur-md sticky top-0 z-30">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* Logo & Slogan */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-orange-600 rounded-xl flex items-center justify-center shadow-md shadow-orange-600/10">
              <PhoneCall className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
                PROSPECT RADAR
                <span className="text-[9px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-mono font-bold tracking-widest leading-none">SIMPLE ACTIVE</span>
              </h1>
              <p className="text-[10px] text-slate-500 font-medium">Streamlined Cold Outbound Dialer & Company Ranker Tracker</p>
            </div>
          </div>

          {/* Time & Quick Stats HUD */}
          <div className="flex items-center gap-3">
            
            {/* Live Clock Disp */}
            <div className="bg-[#090B10] border border-slate-850 px-3 py-1.5 rounded-xl flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-slate-350 shadow-inner">
              <div className="flex items-center gap-2">
                <span className="flex h-1.5 w-1.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-orange-500"></span>
                </span>
                <span className="text-slate-500 text-[8px] uppercase tracking-widest font-sans font-bold">Addis Ababa (EAT):</span>
                <span className="font-bold text-white tracking-wide">{eatTime || "00:00:00"}</span>
              </div>
              
              <div className="hidden sm:inline-block w-px h-3 bg-slate-800" />

              <div className="flex items-center gap-1 text-[10px] text-orange-400 font-bold">
                <span className="text-slate-500 text-[8px] uppercase tracking-widest font-sans font-bold">Ethio-Clock:</span>
                <span>{traditionalTime || "00:00"}</span>
              </div>
            </div>

            {/* Offline Shield Indicator */}
            <div className="bg-slate-900 border border-slate-850/80 p-1.5 rounded-lg text-slate-500 hover:text-slate-400 transition-all text-[11px] font-bold flex items-center gap-1 cursor-help" title="All database operations are committed securely in client storage.">
              <Lock className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden md:inline font-mono text-[9px] tracking-wider uppercase">Local DB</span>
            </div>

          </div>

        </div>
      </header>

      {/* Main Single-View Constraint layout */}
      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 relative z-10">
        
        {/* Hourly Motivation section */}
        <MotivationQuotes />

        {/* Core Workspace Double Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: Phone Tracker (Enter Number, Select Type, Track Live States) */}
          <section id="phone-tracker-section" className="lg:col-span-7 scroll-mt-20" aria-label="Prospect tracking workplace">
            <PhoneTracker 
              onAddLog={handleAddLog} 
              onImportContact={handleAddContact} 
              prospects={prospectsList} 
              setProspects={setProspectsList} 
              logs={logs}
              contacts={contactsList}
            />
          </section>

          {/* RIGHT: Contact CRM Pipeline Manager & Reminders List */}
          <section id="crm-pipeline-section" className="lg:col-span-5 bg-[#0A0C12]/90 border border-slate-900 rounded-2xl overflow-hidden shadow-xl scroll-mt-20" aria-label="Lead database directory">
            
            {/* Header of CRM widget */}
            <div className="bg-[#05070A] p-4.5 border-b border-slate-900">
              <h3 className="font-bold text-white text-sm tracking-wide flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-400" />
                CENTRAL PIPELINE & REMINDERS CRM
              </h3>
              <p className="text-[11px] text-slate-500 mt-1">
                Converted or interested prospects are imported here automatically to organize schedules, callbacks, emails & persistent histories.
              </p>
            </div>

            <div className="p-4">
              <ContactManager
                contacts={contactsList}
                reminders={remindersList}
                logs={logs}
                onAddContact={handleAddContact}
                onDeleteContact={handleDeleteContact}
                onAddReminder={handleAddReminder}
                onToggleReminder={handleToggleReminder}
                onDeleteReminder={handleDeleteReminder}
              />
            </div>

          </section>

        </div>

        {/* Pipeline Analytics Dashboard Section */}
        <div id="pipeline-analytics-section" className="w-full scroll-mt-20">
          <PipelineAnalytics contacts={contactsList} prospects={prospectsList} />
        </div>

      </main>

      {/* Floating high-contrast multi-mode Navigation system */}
      <NavigationDock />
    </div>
  );
}
