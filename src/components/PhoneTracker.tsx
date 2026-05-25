import React, { useState, useEffect } from "react";
import { TrackedProspect, CallOutcome, CallLog, Contact } from "../types";
import { 
  Phone, 
  Building, 
  Tag, 
  Plus, 
  Search, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Sparkles, 
  Filter, 
  Play, 
  ArrowRight,
  Database,
  Briefcase,
  HelpCircle,
  Volume2,
  VolumeX,
  Timer,
  Flame,
  Trophy,
  RotateCcw,
  Lightbulb,
  Check,
  Edit2,
  Save,
  X,
  FileText,
  Target,
  Sliders,
  TrendingUp,
  Calendar
} from "lucide-react";

// Shared, recycled single AudioContext instance to avoid memory leak and speed issues
let sharedAudioCtx: AudioContext | null = null;
const getRecycledAudioContext = (): AudioContext | null => {
  if (typeof window === "undefined") return null;
  const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioCtxClass) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtxClass();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
};

interface PhoneTrackerProps {
  onAddLog: (
    outcome: CallOutcome,
    contactName?: string,
    companyName?: string,
    notes?: string,
    duration?: number,
    contactId?: string
  ) => void;
  onImportContact: (contact: { name: string; companyName?: string; phone?: string; notes?: string; status?: "interested" | "rejected" | "converted" }) => void;
  prospects: TrackedProspect[];
  setProspects: React.Dispatch<React.SetStateAction<TrackedProspect[]>>;
  logs: CallLog[];
  contacts?: Contact[];
}

const COMPANY_TYPES = [
  "SaaS / Tech",
  "Professional Services",
  "Healthcare & Biotech",
  "Real Estate / Construction",
  "Retail & E-commerce",
  "Manufacturing / Logistics",
  "Finance & Insurance",
  "Local Service Business",
  "Agriculture / Energy"
];

const STATUS_CONFIGS = {
  pending: { label: "Pending", bg: "bg-slate-500/10", text: "text-slate-400", border: "border-slate-500/20" },
  busy: { label: "Busy", bg: "bg-amber-500/15", text: "text-amber-400", border: "border-amber-500/20" },
  no_answer: { label: "No Answer", bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/15" },
  connected: { label: "Connected", bg: "bg-indigo-500/15", text: "text-indigo-400", border: "border-indigo-500/25" },
  dnc: { label: "Do Not Call", bg: "bg-slate-800", text: "text-slate-500", border: "border-slate-700" },
  converted: { label: "Deal Closed 🎉", bg: "bg-emerald-500/15", text: "text-emerald-400", border: "border-emerald-500/25" },
  interested: { label: "Interested 👍", bg: "bg-blue-500/15", text: "text-blue-400", border: "border-blue-500/25" },
  rejected: { label: "Rejected 👎", bg: "bg-rose-500/15", text: "text-rose-400", border: "border-rose-500/25" }
};

export function PhoneTracker({ onAddLog, onImportContact, prospects, setProspects, logs = [], contacts = [] }: PhoneTrackerProps) {
  // Quotas & Goals State with full persistence
  const [dailyQuota, setDailyQuota] = useState<number>(() => {
    const saved = localStorage.getItem("coldcall_daily_dial_goal");
    if (saved === "30" || !saved) {
      return 50;
    }
    return Number(saved);
  });
  const [weeklyQuota, setWeeklyQuota] = useState<number>(() => {
    return Number(localStorage.getItem("coldcall_weekly_dial_goal") || "150");
  });
  const [showGoalSettings, setShowGoalSettings] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem("coldcall_daily_dial_goal", String(dailyQuota));
  }, [dailyQuota]);

  useEffect(() => {
    localStorage.setItem("coldcall_weekly_dial_goal", String(weeklyQuota));
  }, [weeklyQuota]);

  // Dynamic standard categories sequence with persistent dynamic types
  const [dynamicCompanyTypes, setDynamicCompanyTypes] = useState<string[]>(() => {
    const saved = localStorage.getItem("coldcall_custom_company_types");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse custom company types", e);
      }
    }
    return COMPANY_TYPES;
  });

  useEffect(() => {
    localStorage.setItem("coldcall_custom_company_types", JSON.stringify(dynamicCompanyTypes));
  }, [dynamicCompanyTypes]);

  // Inputs
  const [phoneInput, setPhoneInput] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyType, setCompanyType] = useState(dynamicCompanyTypes[0] || COMPANY_TYPES[0]);
  const [customType, setCustomType] = useState("");
  const [notes, setNotes] = useState("");
  const [isCustomTypeMode, setIsCustomTypeMode] = useState(false);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [tempNotes, setTempNotes] = useState<string>("");

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const [notification, setNotification] = useState<{ message: string; type: "success" | "info" | "error" } | null>(null);

  // ADHD Focus States
  const [adhdStreak, setAdhdStreak] = useState<number>(() => {
    return Number(localStorage.getItem("coldcall_adhd_streak") || "0");
  });
  const [soundOn, setSoundOn] = useState<boolean>(() => {
    return localStorage.getItem("coldcall_adhd_sound") !== "false";
  });
  const [dopaminePoints, setDopaminePoints] = useState<number>(() => {
    return Number(localStorage.getItem("coldcall_adhd_dopamine") || "0");
  });
  const [fidgetCount, setFidgetCount] = useState(0);
  const [fidgetMessage, setFidgetMessage] = useState("Understimulated? Multi-tasking itch? Tap the fidget core below to discharge tension!");
  
  // 2-Minute Micro Pomodoro Sprint
  const [sprintTimer, setSprintTimer] = useState<number>(120);
  const [isTimerActive, setIsTimerActive] = useState<boolean>(false);

  // Web Audio Synth for ADHD Dopamine Micro-rewards
  const playSynth = (type: "positive" | "negative" | "fidget" | "streak") => {
    if (!soundOn) return;
    try {
      const ctx = getRecycledAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      const now = ctx.currentTime;
      
      if (type === "positive") {
        // High crystalline bubble ping
        osc.type = "sine";
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.12); // A5
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.22);
      } else if (type === "fidget") {
        // Quick mechanical spring tick click
        osc.type = "triangle";
        osc.frequency.setValueAtTime(900, now);
        osc.frequency.exponentialRampToValueAtTime(350, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (type === "streak") {
        // Majestic triple-harmonic power level chord
        osc.type = "sine";
        osc.frequency.setValueAtTime(392.00, now); // G4
        osc.frequency.setValueAtTime(493.88, now + 0.06); // B4
        osc.frequency.setValueAtTime(587.33, now + 0.12); // D5
        osc.frequency.setValueAtTime(987.77, now + 0.18); // B5
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.start(now);
        osc.stop(now + 0.45);
      } else {
        // Soft negative lower pitch swoosh click
        osc.type = "sine";
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.12);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.start(now);
        osc.stop(now + 0.14);
      }
    } catch (e) {
      console.log("Audio contextual block:", e);
    }
  };

  // 2-Minute Micro Pomodoro Sprint timer ticking
  useEffect(() => {
    let interval: any = null;
    if (isTimerActive && sprintTimer > 0) {
      interval = setInterval(() => {
        setSprintTimer((t) => t - 1);
      }, 1000);
    } else if (sprintTimer === 0) {
      setIsTimerActive(false);
      playSynth("streak");
      setNotification({ message: "⏱️ Sprint Completed! Stand up, stretch, and load your next prospect!", type: "success" });
    }
    return () => clearInterval(interval);
  }, [isTimerActive, sprintTimer]);

  // Persist local state
  useEffect(() => {
    localStorage.setItem("coldcall_adhd_sound", String(soundOn));
  }, [soundOn]);

  useEffect(() => {
    localStorage.setItem("coldcall_adhd_dopamine", String(dopaminePoints));
  }, [dopaminePoints]);

  const FIDGET_MESSAGES = [
    "Boom! Tension discharged. Keep your dialing fingers primed! ⚡",
    "Restlessness transformed into dialing superpower! 🌪️",
    "Fidget drive activated. You are ready to close! 🏆",
    "Dopamine surge complete! Ready to cold call? 🚀",
    "Understimulation defeated! Show them who is boss! 🦖",
    "Active brain frequency synced. Ready for deep action! 🔮",
    "satisfaction click successful! Pure progress ahead. 🎉"
  ];

  const handleFidgetClick = () => {
    setFidgetCount(prev => prev + 1);
    playSynth("fidget");
    const randomIndex = Math.floor(Math.random() * FIDGET_MESSAGES.length);
    setFidgetMessage(FIDGET_MESSAGES[randomIndex]);
    
    // Add dopamine focus points
    setDopaminePoints(prev => {
      const next = prev + 5;
      if (next >= 100) {
        playSynth("streak");
        setNotification({ message: "🏆 DOPAMINE CAP REACHED! Unlocked 200% Outbound Clarity Power!", type: "success" });
        return 0; // reset
      }
      return next;
    });
  };

  const handleResetSprintTimer = () => {
    setIsTimerActive(false);
    setSprintTimer(120);
    playSynth("negative");
  };

  // Clean success message
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Helper to extract clean digit strings for comparison
  const getCleanDigits = (num: string) => num.replace(/\D/g, "");

  // Real-time parsed list of entered numbers from textarea
  const enteredNumbers = phoneInput
    .split(/[\n,;]+/)
    .map(n => n.trim())
    .filter(Boolean);

  // Find duplicates between what is entered vs current active prospects or central CRM contacts
  const getDuplicatesInfo = () => {
    if (enteredNumbers.length === 0) return [];
    
    const dupes: Array<{
      raw: string;
      clean: string;
      source: "active" | "crm" | "batch";
      owner: string;
    }> = [];

    const seenInBatch = new Set<string>();

    enteredNumbers.forEach(num => {
      const clean = getCleanDigits(num);
      if (!clean) return;

      if (seenInBatch.has(clean)) {
        dupes.push({
          raw: num,
          clean,
          source: "batch",
          owner: "Same input batch"
        });
        return;
      }
      seenInBatch.add(clean);

      // Check active prospects lists
      const matchProspect = prospects.find(p => p.phone && getCleanDigits(p.phone) === clean);
      if (matchProspect) {
        dupes.push({
          raw: num,
          clean,
          source: "active",
          owner: matchProspect.companyName || "Active Prospect"
        });
        return;
      }

      // Check central CRM contacts
      const matchContact = contacts.find(c => c.phone && c.phone.replace(/\D/g, "") === clean);
      if (matchContact) {
        dupes.push({
          raw: num,
          clean,
          source: "crm",
          owner: matchContact.name || "CRM Contact"
        });
      }
    });

    return dupes;
  };

  const detectedDuplicates = phoneInput.trim() ? getDuplicatesInfo() : [];

  const handleAddProspect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput.trim()) return;

    let chosenType = companyType;
    if (isCustomTypeMode) {
      const trimmedCustom = customType.trim();
      if (trimmedCustom) {
        chosenType = trimmedCustom;
        if (!dynamicCompanyTypes.includes(trimmedCustom)) {
          setDynamicCompanyTypes(prev => [...prev, trimmedCustom]);
        }
        setCompanyType(trimmedCustom);
        setIsCustomTypeMode(false);
      } else {
        chosenType = "Other";
      }
    }

    if (enteredNumbers.length === 0) return;

    // Check pre-calculated duplicate records
    const dupes = getDuplicatesInfo();

    // Separate into true unique entries and existing duplicates
    const uniqueNumbers = enteredNumbers.filter(num => {
      const clean = getCleanDigits(num);
      return !dupes.some(d => d.clean === clean && d.source !== "batch");
    });

    if (uniqueNumbers.length === 0 && dupes.length > 0) {
      // 100% duplicates, reject the insertion with red warning sound buzzer
      playSynth("negative");
      const names = dupes.map(d => `'${d.raw}' (linked with ${d.owner})`).join(", ");
      setNotification({
        message: `🚫 Blocked: Duplicate phone numbers. Already registered: ${names}.`,
        type: "error"
      });
      return;
    }

    const skippedCount = enteredNumbers.length - uniqueNumbers.length;

    const newProspectsToAdd: TrackedProspect[] = uniqueNumbers.map((num, idx) => {
      // If it's a batch, append index to company if needed
      const suffix = uniqueNumbers.length > 1 ? ` #${idx + 1}` : "";
      return {
        id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
        phone: num,
        companyName: companyName.trim() ? `${companyName.trim()}${suffix}` : `Prospect - ${num}`,
        companyType: chosenType,
        notes: notes.trim() || undefined,
        status: "pending",
        updatedAt: new Date().toISOString()
      };
    });

    setProspects(prev => [ ...newProspectsToAdd, ...prev]);
    playSynth("positive");
    
    setDopaminePoints(prev => {
      const next = Math.min(100, prev + 10);
      if (next >= 100) {
        playSynth("streak");
        setNotification({ message: "🏆 DOPAMINE CAP REACHED! Unlocked 200% Outbound Clarity Power!", type: "success" });
        return 0;
      }
      return next;
    });

    setPhoneInput("");
    setCompanyName("");
    setNotes("");
    setCustomType("");

    if (skippedCount > 0) {
      setNotification({
        message: `Successfully listed ${newProspectsToAdd.length} unique prospect${newProspectsToAdd.length > 1 ? "s" : ""}. Skipped ${skippedCount} duplicate number(s) to avoid overrides!`,
        type: "info"
      });
    } else {
      setNotification({
        message: `Successfully listed ${newProspectsToAdd.length} prospect${newProspectsToAdd.length > 1 ? "s" : ""} for tracking!`,
        type: "success"
      });
    }
  };

  const handleDeleteProspect = (id: string) => {
    setProspects(prev => prev.filter(p => p.id !== id));
    setNotification({ message: "Prospect tracker record removed.", type: "info" });
  };

  const handleUpdateStatus = (id: string, newStatus: TrackedProspect["status"]) => {
    setProspects(prev => 
      prev.map(p => {
        if (p.id === id) {
          // If the status maps directly to a call outcome, optional logging integration trigger
          return { ...p, status: newStatus, updatedAt: new Date().toISOString() };
        }
        return p;
      })
    );
  };

  const handleUpdateNotes = (id: string, nextNotes: string) => {
    setProspects(prev => 
      prev.map(p => {
        if (p.id === id) {
          return { ...p, notes: nextNotes, updatedAt: new Date().toISOString() };
        }
        return p;
      })
    );
    playSynth("positive");
    setDopaminePoints(prev => {
      const next = Math.min(100, prev + 10);
      if (next >= 100) {
        playSynth("streak");
        setNotification({ message: "🏆 DOPAMINE CAP REACHED! Unlocked 200% Outbound Clarity Power!", type: "success" });
        return 0;
      }
      return next;
    });
    setNotification({ message: "Prospect notes successfully updated! +10 focus points.", type: "success" });
  };

  // Dial & Log integration helper
  const handleDialAndLog = (prospect: TrackedProspect, targetOutcome: CallOutcome) => {
    // 1. Add Call log database entry
    onAddLog(
      targetOutcome,
      "Decision Maker",
      prospect.companyName,
      `🔄 Status tracked via Prospect Dial Radar. Category: ${prospect.companyType}. ${prospect.notes || ""}`,
      15
    );

    // 2. Map status value change
    let nextStatus: TrackedProspect["status"] = "pending";
    if (targetOutcome === "connected") nextStatus = "connected";
    else if (targetOutcome === "busy") nextStatus = "busy";
    else if (targetOutcome === "no_answer") nextStatus = "no_answer";
    else if (targetOutcome === "voicemail") nextStatus = "no_answer";
    else if (targetOutcome === "dnc") nextStatus = "dnc";

    handleUpdateStatus(prospect.id, nextStatus);

    // Sensory feedback & Dopamine points
    if (targetOutcome === "connected") {
      playSynth("positive");
    } else {
      playSynth("negative");
    }

    setDopaminePoints(prev => {
      const next = Math.min(100, prev + 15);
      if (next >= 100) {
        playSynth("streak");
        setNotification({ message: "🏆 DOPAMINE CAP REACHED! Unlocked 200% Outbound Clarity Power!", type: "success" });
        return 0;
      }
      return next;
    });

    // 3. Keep state alert
    setNotification({
      message: `Logged call dial to [${prospect.companyName}] as "${targetOutcome.toUpperCase()}"`,
      type: "success"
    });
  };

  const handleImportToCRM = (prospect: TrackedProspect, overrideStatus?: TrackedProspect["status"]) => {
    const activeStatus = overrideStatus || prospect.status;
    let labelIcon = "💡";
    let cStatus: "interested" | "rejected" | "converted" | undefined = undefined;

    if (activeStatus === "interested") {
      labelIcon = "👍 [Interested]";
      cStatus = "interested";
    } else if (activeStatus === "rejected") {
      labelIcon = "👎 [Rejected/Archived]";
      cStatus = "rejected";
    } else if (activeStatus === "converted") {
      labelIcon = "🎉 [Deal Closed]";
      cStatus = "converted";
    }

    onImportContact({
      name: "Contact / Owner",
      companyName: prospect.companyName,
      phone: prospect.phone,
      status: cStatus,
      notes: `${labelIcon} Auto-Classified from Prospect Tracker. Industry: ${prospect.companyType}. ${prospect.notes || ""}`
    });

    // Make them disappear from current dialing tracker list of active prospects
    setProspects(prev => prev.filter(p => p.id !== prospect.id));

    // Satisfying Level up alerts & custom sensory sound chime
    playSynth("streak");

    // Increment ADHD Streak
    setAdhdStreak(prev => {
      const next = prev + 1;
      localStorage.setItem("coldcall_adhd_streak", String(next));
      return next;
    });

    // Increase dopamine points greatly for pipeline transfers
    setDopaminePoints(prev => {
      const next = Math.min(100, prev + 30);
      if (next >= 100) {
        return 0; // resets and triggers cap reward
      }
      return next;
    });

    setNotification({
      message: `Classified and automatically transferred "${prospect.companyName}" to CRM Pipeline!`,
      type: "success"
    });
  };

  // Advanced Stats calculations
  const totalTracked = prospects.length;
  const statusCounts = prospects.reduce((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const countInterested = statusCounts["interested"] || 0;
  const countRejected = statusCounts["rejected"] || 0;
  const countClosed = statusCounts["converted"] || 0;
  const countConnected = statusCounts["connected"] || 0;
  const countPending = statusCounts["pending"] || 0;
  const countNoAnswer = statusCounts["no_answer"] || 0;
  const countBusy = statusCounts["busy"] || 0;
  const countDNC = statusCounts["dnc"] || 0;

  const getPct = (cnt: number) => {
    if (totalTracked === 0) return 0;
    return Math.round((cnt / totalTracked) * 100);
  };

  const pctPending = getPct(countPending);
  const pctConnected = getPct(countConnected);
  const pctInterested = getPct(countInterested);
  const pctClosed = getPct(countClosed);
  const pctRejected = getPct(countRejected);
  const pctOthers = Math.max(0, 100 - (pctPending + pctConnected + pctInterested + pctClosed + pctRejected));

  const closedPercent = pctClosed;

  // Filtered lists
  const filteredProspects = prospects.filter(p => {
    const matchesSearch = 
      p.phone.includes(searchQuery) ||
      p.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.notes && p.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    const matchesType = typeFilter === "all" || p.companyType === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  // Calculate pacing statistics in real-time based on the logs prop
  const todayDateStr2 = new Date().toLocaleDateString();
  const todayLogs = logs.filter(log => new Date(log.timestamp).toLocaleDateString() === todayDateStr2);
  const dailyCallsCount = todayLogs.length;

  const getStartOfWeekDate = () => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1); // Monday
    const cleanWeeklyDate = new Date(today.setDate(diff));
    cleanWeeklyDate.setHours(0,0,0,0);
    return cleanWeeklyDate;
  };
  const startOfWeek = getStartOfWeekDate();
  const weeklyLogs = logs.filter(log => new Date(log.timestamp) >= startOfWeek);
  const weeklyCallsCount = weeklyLogs.length;

  const dailyProgressPercent = Math.min(100, Math.round((dailyCallsCount / (dailyQuota || 1)) * 100));
  const weeklyProgressPercent = Math.min(100, Math.round((weeklyCallsCount / (weeklyQuota || 1)) * 100));

  const getDailyQuotaMessage = () => {
    if (new Date().getDay() === 0) {
      return "🌴 It's Sunday! Today is a scheduled day off. Zero pressure to dial.";
    }
    if (dailyCallsCount === 0) {
      return "Ready to heat up the phone lines? Let's start with Dial #1! 🚀";
    }
    if (dailyProgressPercent < 35) {
      return "Off to a strong start! Each dial builds focus momentum. ⚡";
    }
    if (dailyProgressPercent < 70) {
      return "Passing the halfway mark! Feel the pressure, keep rolling! 🎹";
    }
    if (dailyProgressPercent < 100) {
      return "Over 75% complete! The daily quota is within arms reach! 🏁";
    }
    return "🔥 Daily Quota Crushed! Legendary performance! Keep scaling higher!";
  };

  const getWeeklyPacingMessage = () => {
    const dayNo = new Date().getDay(); // 0 is Sun, 1 is Mon...
    if (dayNo === 0) {
      return "Today is Sunday (Day Off)! 🌴 Weekly pacing is paused. Rest well!";
    }
    // Monday-Saturday are working days. Mon=1, Tue=2, Wed=3, Thu=4, Fri=5, Sat=6
    const expectedProgressToDate = Math.ceil((dayNo / 6) * weeklyQuota);
    const difference = weeklyCallsCount - expectedProgressToDate;
    
    if (difference >= 5) {
      return `Ahead of pace by +${difference} calls! Supercharged outbound. 📈`;
    }
    if (difference < -5) {
      return `Behind pace by ${Math.abs(difference)} calls (expected ~${expectedProgressToDate} by today). Time to power dial! ⚠️`;
    }
    return `Right on weekly pace! (Expected ~${expectedProgressToDate} calls by this stage of the week). Keep it steady! 👍`;
  };

  return (
    <div id="phone-radar-tracker" className="bg-[#0A0C12] border border-slate-800/40 rounded-2xl overflow-hidden shadow-xl">
      {/* Visual Component Header */}
      <div className="bg-gradient-to-r from-orange-600/10 via-amber-600/5 to-indigo-600/5 p-5 border-b border-slate-800/50 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <div>
          <h3 className="font-display font-black text-white text-base tracking-wide flex items-center gap-2">
            <span className="p-1 px-2 text-[10px] bg-orange-500/15 text-orange-400 border border-orange-500/20 rounded-md font-mono uppercase font-bold tracking-widest">Prospect Dial Radar</span>
            PHONE NUMBER & BRAND CLASSIFIER TRACKER
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Input high-intent cold phone numbers with categorized company profiles. Real-time dial states, CRM exports & call logging integrations.
          </p>
        </div>

        <div className="flex bg-[#05070A] border border-slate-850 p-1 rounded-xl self-start sm:self-auto gap-4 px-3 py-1.5 text-xs text-slate-400 font-medium">
          <span className="flex items-center gap-1.5 font-bold">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
            Tracked: <span className="text-white font-mono">{totalTracked}</span>
          </span>
          <span className="flex items-center gap-1.5 text-neutral-400">
            Closed-fit: <span className="text-emerald-400 font-bold font-mono">{closedPercent}%</span>
          </span>
        </div>
      </div>

      <div className="p-5 space-y-6">

        {/* Info or Action Alerts */}
        {notification && (
          <div className={`p-3 rounded-xl border flex items-center gap-3 text-xs transition-all animate-fadeIn ${
            notification.type === "success" 
              ? "bg-emerald-500/10 border-emerald-500/15 text-emerald-400" 
              : notification.type === "error"
              ? "bg-rose-500/10 border-rose-500/15 text-rose-400"
              : "bg-indigo-500/10 border-indigo-500/15 text-indigo-400"
          }`}>
            {notification.type === "error" ? (
              <AlertCircle className="w-4.5 h-4.5 text-rose-400 flex-shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            )}
            <span className="font-medium selection:bg-rose-600/35">{notification.message}</span>
          </div>
        )}

        {/* Dynamic Daily & Weekly Pace Goal Progress Bar HUD */}
        <div id="pacing-goal-milestone-hud" className="bg-[#07090F] border border-slate-850 rounded-2xl p-5 relative overflow-hidden shadow-lg space-y-4">
          <div className="absolute top-0 right-0 w-40 h-40 bg-orange-600/5 rounded-full blur-2xl pointer-events-none" />
          
          {/* Header row inside Pace components */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-gradient-to-br from-orange-500/20 to-amber-500/10 text-orange-400 rounded-xl border border-orange-500/10">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-black text-white tracking-wide uppercase flex items-center gap-2">
                  DAILY & WEEKLY PACE GOALS
                  <span className="text-[9px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-1.5 py-0.5 rounded font-mono font-bold">MOTIVATOR HUD</span>
                </h4>
                <p className="text-[11px] text-slate-500 font-medium">Real-time dial rates tracked against dynamic outbound velocity targets</p>
              </div>
            </div>

            {/* Quota adjusting toggler */}
            <button
              type="button"
              onClick={() => {
                setShowGoalSettings(!showGoalSettings);
                playSynth("fidget");
              }}
              className={`text-xs px-3 py-1.5 rounded-xl border cursor-pointer font-mono font-semibold transition-all flex items-center gap-1.5 ${
                showGoalSettings 
                  ? "bg-orange-500/10 text-white border-orange-500/30" 
                  : "bg-slate-900 text-slate-400 border-slate-850 hover:text-slate-200"
              }`}
            >
              <Sliders className="w-3.5 h-3.5 text-orange-400" />
              <span>{showGoalSettings ? "Close Settings" : "Configure Quotas"}</span>
            </button>
          </div>

          {/* Goal adjustment expandable panel */}
          {showGoalSettings && (
            <div className="p-4 bg-[#0A0C14] border border-orange-500/15 rounded-xl space-y-4 animate-fadeIn">
              <div className="flex items-center gap-1.5 pb-2 border-b border-slate-900">
                <Sliders className="w-4 h-4 text-orange-400 animate-pulse" />
                <h5 className="text-xs font-bold text-slate-200 font-display uppercase">Personal Calling Quota Tuner</h5>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Daily Goal Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium font-sans">Daily Goal Quota:</span>
                    <span className="text-white font-mono font-bold text-sm bg-[#05070A] px-2 py-0.5 rounded border border-slate-850">{dailyQuota} calls/day</span>
                  </div>
                  <input 
                    type="range" 
                    min="10" 
                    max="150" 
                    step="5"
                    value={dailyQuota} 
                    onChange={(e) => setDailyQuota(Number(e.target.value))}
                    className="w-full accent-orange-500 h-1 bg-slate-900 rounded-lg cursor-pointer"
                  />
                  <p className="text-[10px] text-slate-600">The standard target is 30 calls per work day.</p>
                </div>

                {/* Weekly Goal Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium font-sans">Weekly Goal Quota:</span>
                    <span className="text-white font-mono font-bold text-sm bg-[#05070A] px-2 py-0.5 rounded border border-slate-850">{weeklyQuota} calls/week</span>
                  </div>
                  <input 
                    type="range" 
                    min="50" 
                    max="600" 
                    step="25"
                    value={weeklyQuota} 
                    onChange={(e) => setWeeklyQuota(Number(e.target.value))}
                    className="w-full accent-indigo-500 h-1 bg-slate-900 rounded-lg cursor-pointer"
                  />
                  <p className="text-[10px] text-slate-600">Recommended weekly: 150 - 250 calls limit.</p>
                </div>
              </div>
            </div>
          )}

          {/* Core Pacing Visual Bars Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* 1. Daily Progress Component */}
            <div className="p-4 bg-[#05070A]/80 border border-slate-900 rounded-xl space-y-3 relative">
              <div className="flex justify-between items-start">
                <div className="space-y-0.5">
                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest font-bold font-semibold">Daily Progress Meter</span>
                  <div className="text-lg font-mono font-black text-white flex items-baseline gap-1">
                    <span>{dailyCallsCount}</span>
                    <span className="text-xs text-slate-500 font-normal">/ {dailyQuota} calling logs</span>
                  </div>
                </div>
                <div className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                  dailyProgressPercent >= 100 
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                    : dailyProgressPercent >= 50 
                    ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" 
                    : "bg-orange-500/10 text-orange-400 border-orange-500/20"
                }`}>
                  {dailyProgressPercent}% Complete
                </div>
              </div>

              {/* Progress Slider Bar */}
              <div className="space-y-1">
                <div className="h-3 w-full bg-slate-950 border border-slate-900/50 rounded-lg overflow-hidden relative p-[2px]">
                  <div 
                    style={{ width: `${dailyProgressPercent}%` }}
                    className={`h-full rounded transition-all duration-500 shadow-[0_0_10px_rgba(249,115,22,0.3)] bg-gradient-to-r ${
                      dailyProgressPercent >= 100 
                        ? "from-emerald-500 to-teal-400 shadow-[0_0_10px_rgba(16,185,129,0.3)]" 
                        : dailyProgressPercent >= 50 
                        ? "from-indigo-500 via-pink-500 to-orange-500" 
                        : "from-orange-600 to-amber-500"
                    }`}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 pt-0.5">
                  <span className="font-semibold text-slate-400 flex items-center gap-1 truncate text-xs">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                    {getDailyQuotaMessage()}
                  </span>
                </div>
              </div>
            </div>

            {/* 2. Weekly Progress Component */}
            <div className="p-4 bg-[#05070A]/85 border border-slate-900 rounded-xl space-y-3 relative">
              <div className="flex justify-between items-start">
                <div className="space-y-0.5">
                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest font-bold font-semibold">Weekly Velocity Tracker</span>
                  <div className="text-lg font-mono font-black text-white flex items-baseline gap-1">
                    <span>{weeklyCallsCount}</span>
                    <span className="text-xs text-slate-500 font-normal">/ {weeklyQuota} logs this week</span>
                  </div>
                </div>
                
                {/* On-Pace Status pill */}
                <div className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                    weeklyProgressPercent >= 100
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      : "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
                }`}>
                  {weeklyProgressPercent}% Done
                </div>
              </div>

              {/* Progress Slider Bar */}
              <div className="space-y-1">
                <div className="h-3 w-full bg-slate-950 border border-slate-900/50 rounded-lg overflow-hidden relative p-[2px]">
                  <div 
                    style={{ width: `${weeklyProgressPercent}%` }}
                    className="h-full rounded bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-500 transition-all duration-500 shadow-[0_0_10px_rgba(99,102,241,0.3)]"
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 pt-0.5">
                  <span className="font-semibold text-slate-400 flex items-center gap-1 truncate text-xs">
                    <TrendingUp className="w-3.5 h-3.5 text-indigo-400 inline" />
                    {getWeeklyPacingMessage()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ADHD Dopamine Focus Hub */}
        <div id="adhd-focus-booster-hub" className="bg-gradient-to-br from-[#090D1A] to-[#04060C] border border-slate-900 p-5 rounded-2xl relative overflow-hidden shadow-xl space-y-4">
          
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10 pb-3 border-b border-slate-900/60">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1 px-2 text-[9px] bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 rounded font-mono uppercase font-bold tracking-widest flex items-center gap-1">
                  <Flame className="w-3 h-3 text-orange-500 animate-bounce" />
                  ADHD Focus Engine
                </span>
                <span className="text-[10px] text-slate-500 font-mono font-bold">• Outbound Call Mode</span>
              </div>
              <h4 className="font-display font-black text-white text-sm mt-1 tracking-wide uppercase">
                Gamified Focus Tracker & Sensory Center
              </h4>
            </div>

            {/* Toggle Ambient Click Synth Sounds */}
            <button
              type="button"
              onClick={() => {
                const nextSound = !soundOn;
                setSoundOn(nextSound);
                // Immediately sound verify
                if (nextSound) {
                  setTimeout(() => {
                    playSynth("fidget");
                  }, 50);
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-2 border cursor-pointer ${
                soundOn
                  ? "bg-indigo-500/10 hover:bg-indigo-500/15 border-indigo-500/20 text-indigo-400 font-bold"
                  : "bg-slate-900 border-slate-850 text-slate-500 hover:text-slate-400 font-normal"
              }`}
              title="Toggle Dopamine Audio Feedbacks"
            >
              {soundOn ? (
                <>
                  <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" />
                  <span>Sensory Sound: ON</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-slate-500" />
                  <span>Sensory Sound: OFF</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10 items-stretch">
            
            {/* Column 1: Outbound Streak & Dopamine Level Bar */}
            <div className="bg-[#05070A]/85 p-4 rounded-xl border border-slate-850 flex flex-col justify-between space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Classify Streak</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Flame className="w-4 h-4 text-orange-500 fill-orange-500/20 animate-pulse" />
                    <span className="text-xl font-mono font-black text-white">{adhdStreak}</span>
                    <span className="text-[10px] text-slate-500 font-bold lowercase">transfers</span>
                  </div>
                </div>
                <div className={`p-1 px-2 rounded-lg border text-[9px] font-bold font-mono ${adhdStreak > 0 ? "bg-orange-500/15 text-orange-400 border-orange-500/25" : "bg-slate-905 text-slate-600 border-slate-900"}`}>
                  {adhdStreak >= 10 ? "🏆 Legend" : adhdStreak >= 5 ? "🔥 Focus Locked" : adhdStreak >= 3 ? "⚡ Sparking" : "💤 Prime"}
                </div>
              </div>

              {/* Progress Level bar to ADHD dopamine peak */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-[9px] font-mono">
                  <span className="text-slate-500 font-bold">DOPAMINE XP PEAK</span>
                  <span className="text-indigo-400 font-bold">{dopaminePoints}/100</span>
                </div>
                <div className="h-2 w-full bg-slate-950 border border-slate-900 rounded-full overflow-hidden">
                  <div 
                    style={{ width: `${dopaminePoints}%` }} 
                    className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-300 shadow-[0_0_8px_rgba(99,102,241,0.5)]"
                  />
                </div>
                <p className="text-[9px] text-slate-600 leading-tight italic">
                  Earn: dials (+15XP), pipelines (+30XP), or tap the satisfying fidget clicker!
                </p>
              </div>
            </div>

            {/* Column 2: 2-Minute Ultra Micro Sprint Pomodoro */}
            <div className="bg-[#05070A]/85 p-4 rounded-xl border border-slate-850 flex flex-col justify-between space-y-3">
              <div>
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold flex items-center gap-1">
                  <Timer className="w-3.5 h-3.5 text-indigo-400" />
                  Dial Blitz Sprint
                </span>
                <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                  2-minute sprint deadline to finish one dial/interaction cleanly.
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 bg-slate-950/60 p-2 rounded-xl border border-slate-900 shadow-inner">
                <div className="font-mono text-base font-black text-white px-2 py-0.5 tracking-wider bg-black/60 rounded border border-slate-900 min-w-[70px] text-center">
                  {Math.floor(sprintTimer / 60)}:{(sprintTimer % 60).toString().padStart(2, '0')}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsTimerActive(!isTimerActive);
                      playSynth("fidget");
                    }}
                    className={`p-1 px-2.5 rounded-lg text-[10px] font-mono font-bold transition-all border cursor-pointer ${
                      isTimerActive
                        ? "bg-amber-600/15 text-amber-450 border-amber-500/25 hover:bg-amber-600/20"
                        : "bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500"
                    }`}
                  >
                    {isTimerActive ? "Pause" : "Start"}
                  </button>

                  <button
                    type="button"
                    onClick={handleResetSprintTimer}
                    className="p-1 px-1.5 bg-slate-900 hover:bg-slate-800 text-slate-500 hover:text-white border border-slate-850 rounded-lg text-[10px] font-bold cursor-pointer transition-all"
                    title="Reset timer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Column 3: The Satisfying Fidget / Core Click Button */}
            <div className="bg-[#05070A]/85 p-4 rounded-xl border border-slate-850 flex flex-col justify-between space-y-3">
              <div className="min-w-0">
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Tactile Fidget Release</span>
                <p className="text-[9px] text-slate-400 leading-snug mt-1">
                  {fidgetMessage}
                </p>
              </div>

              <button
                type="button"
                onClick={handleFidgetClick}
                className="w-full bg-[#080D20] hover:bg-[#0E1530] border border-indigo-500/20 hover:border-indigo-500/40 text-indigo-400 hover:text-indigo-300 font-bold py-1.5 px-3 rounded-xl transition-all duration-200 active:scale-95 shadow-inner flex items-center justify-center gap-1.5 cursor-pointer group"
              >
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse group-hover:scale-125 duration-150" />
                <span className="text-[10px] font-mono font-black uppercase tracking-wider">TAP RELIEF ({fidgetCount})</span>
                <span className="text-[8px] bg-indigo-500/10 text-indigo-400 px-1 rounded border border-indigo-500/20 font-bold">+5XP</span>
              </button>
            </div>

          </div>
        </div>

        {/* Double Column Creator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Creator form panel Column */}
          <div className="lg:col-span-5 bg-[#05070A]/60 border border-slate-850 p-4 rounded-xl space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-orange-400" />
              Log & Categorize Prospect
            </h4>

            <form onSubmit={handleAddProspect} className="space-y-4">
              
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex justify-between">
                  <span>Phone Number(s) *</span>
                  <span className="text-[9px] lowercase font-normal italic">support comma/newlines for batch</span>
                </label>
                <div className="bg-[#05070A] border border-slate-800 focus-within:border-indigo-500/40 rounded-xl px-3 py-2.5 flex items-start gap-2">
                  <Phone className="w-4 h-4 text-slate-500 mt-0.5 flex-shrink-0" />
                  <textarea
                    rows={2}
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="e.g. +1 (555) 123-4567, +1 (555) 987-6543"
                    className="w-full bg-transparent focus:outline-none text-xs text-white font-semibold placeholder:text-slate-700 resize-none leading-relaxed"
                    required
                  />
                </div>
                {detectedDuplicates.length > 0 && (
                  <div className="mt-2 p-2.5 bg-amber-500/10 border border-amber-500/25 rounded-xl space-y-1.5 animate-fadeIn">
                    <p className="text-[9px] text-amber-400 font-black uppercase tracking-wider flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Validation: Duplicated number detected!
                    </p>
                    <div className="space-y-1 max-h-20 overflow-y-auto pr-1 scrollbar-thin">
                      {detectedDuplicates.map((dup, i) => (
                        <div key={i} className="text-[10px] text-slate-350 flex items-center justify-between gap-2 border-b border-slate-900/40 last:border-0 pb-1">
                          <span className="font-mono text-amber-300 font-bold shrink-0">{dup.raw}</span>
                          <span className="text-slate-500 truncate text-[9px]">
                            matched: <span className="text-slate-200 font-bold">{dup.owner}</span> ({dup.source === "crm" ? "CRM" : dup.source === "active" ? "Active" : "Same Batch"})
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Company / Prospect Name</label>
                  <div className="bg-[#05070A] border border-slate-800 focus-within:border-indigo-500/40 rounded-xl px-3 py-2 flex items-center gap-2">
                    <Building className="w-4 h-4 text-slate-500 flex-shrink-0" />
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Apex Legal Ltd"
                      className="w-full bg-transparent focus:outline-none text-xs text-white font-semibold placeholder:text-slate-700 py-0.5"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Company Type</label>
                    <button
                      type="button"
                      onClick={() => setIsCustomTypeMode(!isCustomTypeMode)}
                      className="text-[9px] text-indigo-400 font-semibold uppercase hover:underline cursor-pointer"
                    >
                      {isCustomTypeMode ? "Choose Standard" : "Enter Custom"}
                    </button>
                  </div>

                  {isCustomTypeMode ? (
                    <div className="bg-[#05070A] border border-slate-800 focus-within:border-indigo-500/40 rounded-xl px-3 py-2 flex items-center gap-2">
                      <Tag className="w-4 h-4 text-slate-500 flex-shrink-0" />
                      <input
                        type="text"
                        value={customType}
                        onChange={(e) => setCustomType(e.target.value)}
                        placeholder="e.g. Cleaning Agency"
                        className="w-full bg-transparent focus:outline-none text-xs text-white font-semibold placeholder:text-slate-700 py-0.5"
                      />
                    </div>
                  ) : (
                    <div className="bg-[#05070A] border border-slate-800 rounded-xl px-3 py-2 flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-slate-500 flex-shrink-0" />
                      <select
                        value={companyType}
                        onChange={(e) => setCompanyType(e.target.value)}
                        className="w-full bg-transparent focus:outline-none text-xs text-white font-semibold cursor-pointer py-0.5 pr-2"
                      >
                        {dynamicCompanyTypes.map((type) => (
                          <option key={type} value={type} className="bg-[#0A0C12] text-slate-200">
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Context or Deal Notes</label>
                <div className="bg-[#05070A] border border-slate-800 focus-within:border-indigo-500/40 rounded-xl px-3 py-2 flex items-start gap-2">
                  <span className="text-slate-500 text-xs mt-0.5 font-bold">✍</span>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Met on networking event, wants pricing details."
                    className="w-full bg-transparent focus:outline-none text-xs text-white font-medium placeholder:text-slate-700 py-0.5"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md shadow-orange-950/20 active:scale-98 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Track Prospects
              </button>
            </form>
          </div>

          {/* List panel Column */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Search & Filters */}
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1 bg-slate-950 border border-slate-850 focus-within:border-indigo-500/40 rounded-xl px-3 py-1.5 flex items-center gap-2">
                <Search className="w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by name, phone, or context..."
                  className="w-full bg-transparent focus:outline-none text-xs text-white placeholder:text-slate-600"
                />
              </div>

              <div className="flex gap-2">
                {/* Status selector filter */}
                <div className="bg-slate-950 border border-slate-850 rounded-xl px-2 py-1.5 flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5 text-slate-500" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-transparent focus:outline-none text-[11px] text-slate-300 font-semibold cursor-pointer"
                  >
                    <option value="all" className="bg-[#0A0C12]">All Status</option>
                    <option value="pending" className="bg-[#0A0C12]">Pending</option>
                    <option value="busy" className="bg-[#0A0C12]">Busy</option>
                    <option value="no_answer" className="bg-[#0A0C12]">No Answer</option>
                    <option value="connected" className="bg-[#0A0C12]">Connected</option>
                    <option value="interested" className="bg-[#0A0C12]">Interested 👍</option>
                    <option value="rejected" className="bg-[#0A0C12]">Rejected 👎</option>
                    <option value="dnc" className="bg-[#0A0C12]">Do Not Call</option>
                    <option value="converted" className="bg-[#0A0C12]">Deal Closed 🎉</option>
                  </select>
                </div>

                {/* Company type filter */}
                <div className="bg-slate-950 border border-slate-850 rounded-xl px-2 py-1.5 flex items-center gap-1.5">
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="bg-transparent focus:outline-none text-[11px] text-slate-300 font-semibold cursor-pointer"
                  >
                    <option value="all" className="bg-[#0A0C12]">All Industries</option>
                    {dynamicCompanyTypes.map(type => (
                      <option key={type} value={type} className="bg-[#0A0C12]">{type}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Prospects Results List */}
            {filteredProspects.length > 0 ? (
              <div className="space-y-3 overflow-y-auto max-h-[360px] pr-1.5 scrollbar-thin scrollbar-thumb-slate-800">
                {filteredProspects.map((prospect) => {
                  const cfg = STATUS_CONFIGS[prospect.status] || STATUS_CONFIGS.pending;
                  return (
                    <div
                      key={prospect.id}
                      className="bg-[#05070A]/80 border border-slate-850/80 rounded-xl p-3.5 hover:border-slate-800 transition-all space-y-3"
                    >
                      {/* Name & Type header */}
                      <div className="flex justify-between items-start gap-3">
                        <div>
                          <h5 className="font-bold text-white text-sm tracking-tight flex items-center gap-1.5">
                            {prospect.companyName}
                          </h5>
                          
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] text-slate-500 font-mono uppercase font-bold bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded">
                              {prospect.companyType}
                            </span>
                            <span className="text-[10px] text-slate-605 font-mono">
                              Updated {new Date(prospect.updatedAt).toLocaleTimeString("en-US", { timeZone: "Africa/Addis_Ababa", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })} EAT
                            </span>
                          </div>
                        </div>

                        {/* Status Select Badge */}
                        <div className="flex items-center gap-1.5">
                          <select
                            value={prospect.status}
                            onChange={(e) => handleUpdateStatus(prospect.id, e.target.value as any)}
                            className={`text-[10px] font-bold px-2 py-1 rounded-md border cursor-pointer focus:outline-none ${cfg.bg} ${cfg.text} ${cfg.border}`}
                          >
                            <option value="pending" className="bg-[#0A0C12] text-slate-300">Pending</option>
                            <option value="busy" className="bg-[#0A0C12] text-slate-300">Busy</option>
                            <option value="no_answer" className="bg-[#0A0C12] text-slate-300">No Answer</option>
                            <option value="connected" className="bg-[#0A0C12] text-slate-300">Connected</option>
                            <option value="interested" className="bg-[#0A0C12] text-blue-400 font-semibold">Interested 👍</option>
                            <option value="rejected" className="bg-[#0A0C12] text-rose-400 font-semibold">Rejected 👎</option>
                            <option value="dnc" className="bg-[#0A0C12] text-slate-300">Do Not Call</option>
                            <option value="converted" className="bg-[#0A0C12] text-emerald-400 font-semibold">Deal Closed 🎉</option>
                          </select>
                        </div>
                      </div>

                      {/* Phone Display */}
                      <div className="flex items-center justify-between p-2 rounded-lg bg-[#05070A] border border-slate-900/60">
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-indigo-400" />
                          <span className="text-xs font-mono font-bold text-slate-300 selection:bg-indigo-600/35">{prospect.phone}</span>
                        </div>
                        <span className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-wider">Dial Ready</span>
                      </div>

                      {/* Notes Section with Interactive Editor */}
                      <div className="p-3 rounded-lg bg-[#030508] border border-slate-900/40 space-y-2 relative group text-left">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-1.5 font-mono">
                            <FileText className="w-3.5 h-3.5 text-orange-400/80" />
                            Prospect Notes
                          </span>

                          {editingNotesId !== prospect.id ? (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingNotesId(prospect.id);
                                setTempNotes(prospect.notes || "");
                              }}
                              className="text-[10px] text-indigo-450 hover:text-indigo-400 font-mono font-bold flex items-center gap-1 bg-indigo-500/10 hover:bg-indigo-500/15 border border-indigo-500/15 px-2 py-0.5 rounded cursor-pointer transition-all active:scale-95"
                            >
                              <Edit2 className="w-2.5 h-2.5" />
                              Edit
                            </button>
                          ) : null}
                        </div>

                        {editingNotesId === prospect.id ? (
                          <div className="space-y-2">
                            <textarea
                              value={tempNotes}
                              onChange={(e) => setTempNotes(e.target.value)}
                              placeholder="Enter prospect context, call results, or key pitch notes here..."
                              className="w-full min-h-[64px] max-h-[140px] bg-[#0A0D15] border border-indigo-500/15 rounded-lg p-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-505/45 font-sans leading-relaxed text-left resize-y"
                              autoFocus
                            />
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingNotesId(null);
                                  setTempNotes("");
                                }}
                                className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-slate-400 text-[10px] font-mono font-bold border border-slate-850 rounded-md transition-all cursor-pointer flex items-center gap-1"
                              >
                                <X className="w-2.5 h-2.5" />
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  handleUpdateNotes(prospect.id, tempNotes);
                                  setEditingNotesId(null);
                                }}
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-mono font-bold border border-emerald-500/30 rounded-md transition-all cursor-pointer flex items-center gap-1 shadow-md active:scale-95"
                              >
                                <Save className="w-2.5 h-2.5" />
                                Save Notes (+10XP)
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div 
                            onClick={() => {
                              setEditingNotesId(prospect.id);
                              setTempNotes(prospect.notes || "");
                            }}
                            className="text-xs text-slate-300 bg-slate-950/20 hover:bg-slate-950/60 border border-transparent hover:border-slate-900 p-2 rounded-md leading-relaxed cursor-pointer transition-all duration-150 text-left"
                            title="Click to quickly write or modify notes"
                          >
                            {prospect.notes ? (
                              <p className="whitespace-pre-wrap font-sans text-slate-350">{prospect.notes}</p>
                            ) : (
                              <p className="text-slate-600 italic font-medium">No historical notes saved yet. Click here to add call notes...</p>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Detailed Response and Qualification buttons requested by user */}
                      <div className="pt-2 border-t border-slate-900 grid grid-cols-3 gap-2">
                        <button
                          onClick={() => {
                            handleUpdateStatus(prospect.id, "interested");
                            handleImportToCRM(prospect, "interested");
                          }}
                          className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all border flex items-center justify-center gap-1 cursor-pointer ${
                            prospect.status === "interested"
                              ? "bg-blue-600 text-white border-blue-500 shadow-lg scale-[1.02] shadow-blue-950/40"
                              : "bg-blue-500/5 hover:bg-blue-500/15 hover:border-blue-500/35 text-blue-400 border-blue-500/10"
                          }`}
                          title="Classify as Interested and send to CRM"
                        >
                          👍 Interested
                        </button>
                        
                        <button
                          onClick={() => {
                            handleUpdateStatus(prospect.id, "rejected");
                            handleImportToCRM(prospect, "rejected");
                          }}
                          className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all border flex items-center justify-center gap-1 cursor-pointer ${
                            prospect.status === "rejected"
                              ? "bg-rose-600 text-white border-rose-500 shadow-lg scale-[1.02] shadow-rose-950/40"
                              : "bg-rose-500/5 hover:bg-rose-500/15 hover:border-rose-500/35 text-rose-400 border-rose-500/10"
                          }`}
                          title="Classify as Rejected and send to CRM"
                        >
                          👎 Rejected
                        </button>

                        <button
                          onClick={() => {
                            handleUpdateStatus(prospect.id, "converted");
                            handleImportToCRM(prospect, "converted");
                          }}
                          className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all border flex items-center justify-center gap-1 cursor-pointer ${
                            prospect.status === "converted"
                              ? "bg-emerald-600 text-white border-emerald-500 shadow-lg scale-[1.02] shadow-emerald-950/40"
                              : "bg-emerald-500/5 hover:bg-emerald-500/15 hover:border-emerald-500/35 text-emerald-400 border-emerald-500/10"
                          }`}
                          title="Classify as Deal Closed and onboard into CRM"
                        >
                          🎉 Deal Closed
                        </button>
                      </div>

                      {/* Quick Interactive Tool actions */}
                      <div className="pt-2.5 border-t border-slate-900/50 flex flex-wrap justify-between items-center gap-2">
                        
                        {/* Dial & Log trigger integrations */}
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider hidden sm:inline">Log Dial:</span>
                          <button
                            onClick={() => handleDialAndLog(prospect, "connected")}
                            className="px-1.5 py-0.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/15 text-[9px] font-mono font-bold rounded duration-150 cursor-pointer"
                            title="Dial as Connected and save log"
                          >
                            Conn
                          </button>
                          <button
                            onClick={() => handleDialAndLog(prospect, "no_answer")}
                            className="px-1.5 py-0.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/15 text-[9px] font-mono font-bold rounded duration-150 cursor-pointer"
                            title="Dial as No Answer and save log"
                          >
                            NoAns
                          </button>
                          <button
                            onClick={() => handleDialAndLog(prospect, "busy")}
                            className="px-1.5 py-0.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border border-amber-500/15 text-[9px] font-mono font-bold rounded duration-150 cursor-pointer"
                            title="Dial as Busy and save log"
                          >
                            Busy
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          {/* Export to pipeline */}
                          <button
                            onClick={() => handleImportToCRM(prospect)}
                            className="p-1 px-2 bg-slate-900 hover:bg-slate-800 text-slate-350 hover:text-white rounded text-xs flex items-center gap-1 border border-slate-850 transition-all cursor-pointer"
                            title="Push as permanent Lead to standard CRM Pipeline"
                          >
                            <Database className="w-3 h-3 text-slate-500" />
                            <span className="text-[9px] font-bold font-mono">CRM Leads</span>
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleDeleteProspect(prospect.id)}
                            className="p-1 hover:bg-red-500/15 text-slate-500 hover:text-red-400 rounded transition-all cursor-pointer"
                            title="Remove tracker"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-10 border border-dashed border-slate-850 rounded-xl">
                <Clock className="w-8 h-8 text-slate-600 mx-auto mb-2.5" />
                <p className="text-xs text-slate-500 max-w-xs mx-auto-0">
                  No prospects matched these filter parameters. Create one using the left panel or check your search term.
                </p>
              </div>
            )}

            {/* Horizontal Visual Pipeline Distribution Bar Graph */}
            <div className="bg-[#05070A]/80 border border-slate-900 p-4 rounded-xl space-y-3.5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 font-mono">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                  Visual Lead Funnel Stream
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {totalTracked} Prospects Total
                </span>
              </div>

              {/* Stacked Percentage Streams */}
              <div className="h-4 w-full bg-slate-950 rounded-lg overflow-hidden flex border border-slate-900 shadow-inner">
                {countPending > 0 && (
                  <div
                    style={{ width: `${pctPending || 5}%` }}
                    className="bg-slate-600/70 hover:opacity-80 transition-all duration-300 relative group cursor-help"
                    title={`Pending: ${countPending} (${pctPending}%)`}
                  />
                )}
                {countConnected > 0 && (
                  <div
                    style={{ width: `${pctConnected || 5}%` }}
                    className="bg-indigo-500/80 hover:opacity-80 transition-all duration-300 cursor-help"
                    title={`Connected: ${countConnected} (${pctConnected}%)`}
                  />
                )}
                {countInterested > 0 && (
                  <div
                    style={{ width: `${pctInterested || 5}%` }}
                    className="bg-blue-500 hover:opacity-80 transition-all duration-300 cursor-help animate-pulse"
                    title={`Interested: ${countInterested} (${pctInterested}%)`}
                  />
                )}
                {countClosed > 0 && (
                  <div
                    style={{ width: `${pctClosed || 5}%` }}
                    className="bg-emerald-500 hover:opacity-80 transition-all duration-300 cursor-help"
                    title={`Deal Closed: ${countClosed} (${pctClosed}%)`}
                  />
                )}
                {countRejected > 0 && (
                  <div
                    style={{ width: `${pctRejected || 5}%` }}
                    className="bg-rose-500 hover:opacity-80 transition-all duration-300 cursor-help"
                    title={`Rejected: ${countRejected} (${pctRejected}%)`}
                  />
                )}
                {countBusy + countNoAnswer + countDNC > 0 && (
                  <div
                    style={{ width: `${pctOthers || 5}%` }}
                    className="bg-amber-600/30 hover:opacity-80 transition-all duration-300 cursor-help"
                    title={`Other (No Answer/Busy/DNC): ${countBusy + countNoAnswer + countDNC}`}
                  />
                )}
              </div>

              {/* Graphical Stack Legend */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[10px] font-mono text-center">
                <div className="flex items-center gap-1.5 justify-center text-slate-400 bg-slate-900/30 py-1 rounded">
                  <span className="w-2 h-2 rounded bg-slate-500/70" />
                  <span>Pend ({pctPending}%)</span>
                </div>
                <div className="flex items-center gap-1.5 justify-center text-indigo-400 bg-indigo-950/25 py-1 rounded">
                  <span className="w-2 h-2 rounded bg-indigo-500/80" />
                  <span>Conn ({pctConnected}%)</span>
                </div>
                <div className="flex items-center gap-1.5 justify-center text-blue-400 bg-blue-950/25 py-1 rounded font-bold">
                  <span className="w-2 h-2 rounded bg-blue-500" />
                  <span>Inter ({pctInterested}%)</span>
                </div>
                <div className="flex items-center gap-1.5 justify-center text-emerald-400 bg-emerald-950/25 py-1 rounded font-bold">
                  <span className="w-2 h-2 rounded bg-emerald-500" />
                  <span>Closed ({pctClosed}%)</span>
                </div>
                <div className="flex items-center gap-1.5 justify-center text-rose-400 bg-rose-950/25 py-1 rounded">
                  <span className="w-2 h-2 rounded bg-rose-500" />
                  <span>Rej ({pctRejected}%)</span>
                </div>
              </div>
            </div>

            {/* Tracking conversion progress cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1.5 text-center">
              <div className="bg-[#05070A]/85 p-3 rounded-xl border border-slate-900 flex flex-col justify-between">
                <span className="block text-[9px] uppercase tracking-widest text-slate-500 font-bold font-mono">Interested 👍</span>
                <span className="text-base font-black text-blue-400 font-mono mt-1 block">
                  {countInterested} <span className="text-[10px] font-normal text-slate-600">({pctInterested}%)</span>
                </span>
              </div>
              <div className="bg-[#05070A]/85 p-3 rounded-xl border border-slate-900 flex flex-col justify-between">
                <span className="block text-[9px] uppercase tracking-widest text-slate-500 font-bold font-mono text-emerald-500">Deals Closed 🎉</span>
                <span className="text-base font-black text-emerald-400 font-mono mt-1 block">
                  {countClosed} <span className="text-[10px] font-normal text-slate-600">({pctClosed}%)</span>
                </span>
              </div>
              <div className="bg-[#05070A]/85 p-3 rounded-xl border border-slate-900 flex flex-col justify-between">
                <span className="block text-[9px] uppercase tracking-widest text-rose-500/90 font-bold font-mono">Rejected 👎</span>
                <span className="text-base font-black text-rose-500 font-mono mt-1 block">
                  {countRejected} <span className="text-[10px] font-normal text-slate-500">({pctRejected}%)</span>
                </span>
              </div>
              <div className="bg-[#05070A]/85 p-3 rounded-xl border border-slate-900 flex flex-col justify-between">
                <span className="block text-[9px] uppercase tracking-widest text-slate-500 font-mono">Connected Ratio</span>
                <span className="text-base font-black text-indigo-400 font-mono mt-1 block">
                  {countConnected} <span className="text-[10px] font-normal text-slate-600">({pctConnected}%)</span>
                </span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
