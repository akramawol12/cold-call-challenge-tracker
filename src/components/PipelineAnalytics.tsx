import React, { useState } from "react";
import { Contact, TrackedProspect } from "../types";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell
} from "recharts";
import { 
  BarChart3, 
  TrendingUp, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  Users2, 
  PhoneCall,
  Clock,
  ShieldAlert,
  FolderDot,
  ArrowRightLeft,
  CalendarCheck
} from "lucide-react";

interface PipelineAnalyticsProps {
  contacts: Contact[];
  prospects: TrackedProspect[];
}

export function PipelineAnalytics({ contacts, prospects }: PipelineAnalyticsProps) {
  const [activeTab, setActiveTab] = useState<"crm" | "dialer">("crm");

  // CRM status counts
  const totalCRM = contacts.length;
  const crmInterested = contacts.filter((c) => c.status === "interested").length;
  const crmRejected = contacts.filter((c) => c.status === "rejected").length;
  const crmClosed = contacts.filter((c) => c.status === "converted").length;
  const crmFresh = contacts.filter((c) => !c.status).length;
  const activeCRMTotal = crmInterested + crmRejected + crmClosed;

  const crmWinRate = activeCRMTotal > 0 ? (crmClosed / activeCRMTotal) * 100 : 0;
  const crmInterestRate = totalCRM > 0 ? (crmInterested / totalCRM) * 100 : 0;

  // Dialer status counts
  const totalDialer = prospects.length;
  const dialPending = prospects.filter((p) => p.status === "pending" || !p.status).length;
  const dialConnected = prospects.filter((p) => p.status === "connected").length;
  const dialBusy = prospects.filter((p) => p.status === "busy").length;
  const dialNoAnswer = prospects.filter((p) => p.status === "no_answer").length;
  const dialDnc = prospects.filter((p) => p.status === "dnc").length;
  const dialConverted = prospects.filter((p) => p.status === "converted").length;
  const dialInterested = prospects.filter((p) => p.status === "interested").length;
  const dialRejected = prospects.filter((p) => p.status === "rejected").length;

  const dialActiveCallsTotal = dialConnected + dialBusy + dialNoAnswer + dialConverted + dialInterested + dialRejected;
  const dialConnectionRate = dialActiveCallsTotal > 0 ? ((dialConnected + dialConverted + dialInterested) / dialActiveCallsTotal) * 100 : 0;

  // Chart data for CRM Funnel
  const crmChartData = [
    {
      name: "Unlisted (Fresh)",
      count: crmFresh,
      color: "#94a3b8", // Slate 400
      gradientId: "g-crm-fresh",
      description: "Leads not yet categorized into pipeline stages"
    },
    {
      name: "Interested",
      count: crmInterested,
      color: "#3b82f6", // Blue 500
      gradientId: "g-crm-interested",
      description: "Warm prospects awaiting custom follow-up pitches"
    },
    {
      name: "Rejected",
      count: crmRejected,
      color: "#f87171", // Red 400
      gradientId: "g-crm-rejected",
      description: "Spoke but declined the active sales proposal"
    },
    {
      name: "Deal Closed",
      count: crmClosed,
      color: "#10b981", // Emerald 500
      gradientId: "g-crm-closed",
      description: "Successfully closed-won conversions"
    }
  ];

  // Chart data for Dialer Funnel
  const dialerChartData = [
    {
      name: "Pending",
      count: dialPending,
      color: "#64748b", // Slate 500
      gradientId: "g-dial-pending",
      description: "Prospects waiting to be dialed in active sprint"
    },
    {
      name: "Busy",
      count: dialBusy,
      color: "#f59e0b", // Amber 500
      gradientId: "g-dial-busy",
      description: "Line busy on dial, schedule micro-callback"
    },
    {
      name: "No Answer",
      count: dialNoAnswer,
      color: "#ef4444", // Red 500
      gradientId: "g-dial-no_answer",
      description: "Call unanswered, schedule following-up sprint"
    },
    {
      name: "Connected",
      count: dialConnected,
      color: "#818cf8", // Indigo 400
      gradientId: "g-dial-connected",
      description: "Reached contact, pitch delivered successfully"
    },
    {
      name: "Interested",
      count: dialInterested,
      color: "#3b82f6", // Blue 500
      gradientId: "g-dial-interested",
      description: "Delivered pitch and confirmed buyer interest"
    },
    {
      name: "Converted",
      count: dialConverted,
      color: "#10b981", // Emerald 500
      gradientId: "g-dial-converted",
      description: "Instantly closed/converted directly on first call"
    },
    {
      name: "Rejected",
      count: dialRejected,
      color: "#f43f5e", // Rose 500
      gradientId: "g-dial-rejected",
      description: "Declined pitch, marked inactive"
    },
    {
      name: "DNC",
      count: dialDnc,
      color: "#475569", // Slate 600
      gradientId: "g-dial-dnc",
      description: "Do Not Call requests, legally excluded from dialing sequences"
    }
  ];

  // Custom tooltips to present descriptions of the pipeline stages
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-[#05070C] border border-slate-800 p-3.5 rounded-xl shadow-xl max-w-xs font-sans text-left">
          <div className="flex items-center gap-2 mb-1.5">
            <span 
              className="w-2.5 h-2.5 rounded-full" 
              style={{ backgroundColor: item.color }} 
            />
            <p className="text-xs font-bold text-white uppercase tracking-wider">{item.name}</p>
          </div>
          <div className="space-y-1">
            <p className="text-lg font-mono font-bold text-white">
              {item.count} <span className="text-[10px] text-slate-550 font-medium">lead(s)</span>
            </p>
            <p className="text-[10.5px] text-slate-400 leading-normal border-t border-slate-900 pt-1 mt-1">
              {item.description}
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div id="pipeline-analytics-card" className="bg-[#0A0C12]/90 border border-slate-900 rounded-2xl p-6 shadow-xl relative overflow-hidden">
      {/* Background visual gradients */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-505/5 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-orange-505/5 blur-[100px] rounded-full pointer-events-none" />

      {/* Header with CRM & Dialer Toggles */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5 mb-6 border-b border-slate-900 pb-5 relative z-10">
        <div>
          <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest block">PIPELINE ANALYSIS SYSTEMS</span>
          <h3 className="font-sans text-base font-bold text-white flex items-center gap-2 mt-0.5">
            <BarChart3 className="w-4.5 h-4.5 text-indigo-400" />
            Lead Quality & Pipeline Status Counter
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Track and monitor the precise number of leads registered across both of your sales cycles: the Outbound Call Dialer stream and the Central CRM qualified pipeline stages.
          </p>
        </div>

        {/* Dynamic Selector Tabs */}
        <div className="flex p-1 bg-slate-950/80 border border-slate-850 rounded-xl self-start xl:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("crm")}
            className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "crm"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-650/15 animate-none"
                : "bg-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <FolderDot className="w-3.5 h-3.5" />
            CRM Pipeline ({totalCRM})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("dialer")}
            className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "dialer"
                ? "bg-orange-600 text-white shadow-md shadow-orange-650/15 animate-none"
                : "bg-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <PhoneCall className="w-3.5 h-3.5" />
            Dialer Pipeline ({totalDialer})
          </button>
        </div>
      </div>

      {/* CRM Pipeline Dashboard Tab Content */}
      {activeTab === "crm" && (
        <div className="space-y-6 relative z-10">
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Converted/Closed */}
            <div className="bg-[#05070B]/60 border border-slate-900 p-4 rounded-xl flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="text-left">
                <span className="block text-[9px] text-slate-500 uppercase font-bold tracking-widest font-sans">Closed / Converted</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base font-bold font-mono text-white">{crmClosed}</span>
                  <span className="text-[10px] text-slate-500 font-mono">({activeCRMTotal > 0 ? crmWinRate.toFixed(0) : 0}% active)</span>
                </div>
              </div>
            </div>

            {/* Interested */}
            <div className="bg-[#05070B]/60 border border-slate-900 p-4 rounded-xl flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div className="text-left">
                <span className="block text-[9px] text-slate-500 uppercase font-bold tracking-widest font-sans">Interested Leads</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base font-bold font-mono text-white">{crmInterested}</span>
                  <span className="text-[10px] text-slate-500 font-mono">({totalCRM > 0 ? crmInterestRate.toFixed(0) : 0}% database)</span>
                </div>
              </div>
            </div>

            {/* Rejected */}
            <div className="bg-[#05070B]/60 border border-slate-900 p-4 rounded-xl flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                <XCircle className="w-5 h-5" />
              </div>
              <div className="text-left">
                <span className="block text-[9px] text-slate-500 uppercase font-bold tracking-widest font-sans">Rejected / Closed-Lost</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base font-bold font-mono text-white">{crmRejected}</span>
                  <span className="text-[10px] text-slate-500 font-mono">({activeCRMTotal > 0 ? ((crmRejected/activeCRMTotal)*100).toFixed(0) : 0}% active)</span>
                </div>
              </div>
            </div>

            {/* Fresh backlog */}
            <div className="bg-[#05070B]/60 border border-slate-900 p-4 rounded-xl flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-slate-500/10 border border-slate-500/20 flex items-center justify-center text-slate-400">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div className="text-left">
                <span className="block text-[9px] text-slate-500 uppercase font-bold tracking-widest font-sans">Uncategorized Backlog</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base font-bold font-mono text-white">{crmFresh}</span>
                  <span className="text-[10px] text-slate-500 font-mono">({totalCRM > 0 ? ((crmFresh/totalCRM)*100).toFixed(0) : 0}% database)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Visual Graph split */}
          <div className="bg-slate-950/40 border border-slate-900 p-5 rounded-2xl">
            {totalCRM === 0 ? (
              <div className="h-44 flex flex-col items-center justify-center text-center">
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">No CRM Pipeline Leads Registered</p>
                <p className="text-[11px] text-slate-650 mt-1 max-w-sm leading-normal">
                  Add custom prospects to the central pipeline tab on the right side of your dashboard to view distribution.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                
                {/* Visual Chart */}
                <div className="lg:col-span-8 w-full h-64 sm:h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={crmChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                      <defs>
                        <linearGradient id="g-crm-fresh" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#94a3b8" stopOpacity={0.9} />
                          <stop offset="100%" stopColor="#475569" stopOpacity={0.4} />
                        </linearGradient>
                        <linearGradient id="g-crm-interested" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.9} />
                          <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0.4} />
                        </linearGradient>
                        <linearGradient id="g-crm-rejected" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#f87171" stopOpacity={0.9} />
                          <stop offset="100%" stopColor="#b91c1c" stopOpacity={0.4} />
                        </linearGradient>
                        <linearGradient id="g-crm-closed" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10b981" stopOpacity={0.9} />
                          <stop offset="100%" stopColor="#047857" stopOpacity={0.4} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#0f172a" />
                      <XAxis dataKey="name" stroke="#475569" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                      <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} dx={-6} />
                      <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255, 255, 255, 0.02)", radius: [8, 8, 0, 0] }} />
                      <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={55}>
                        {crmChartData.map((entry, index) => (
                          <Cell key={`cell-crm-${index}`} fill={`url(#${entry.gradientId})`} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Vertical Segment Progress Bar list */}
                <div className="lg:col-span-4 bg-slate-950/65 border border-slate-900 rounded-xl p-4.5 space-y-4 text-left">
                  <h4 className="text-[11px] text-slate-400 font-bold uppercase font-mono tracking-widest border-b border-slate-900 pb-2">CRM Status Counts</h4>
                  {crmChartData.map((item, index) => {
                    const percent = totalCRM > 0 ? (item.count / totalCRM) * 100 : 0;
                    return (
                      <div key={item.name} className="space-y-1">
                        <div className="flex justify-between items-center text-[11px]">
                          <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                            {item.name}
                          </span>
                          <span className="font-mono font-bold text-white">
                            {item.count} <span className="text-[9px] text-slate-500 font-medium">({percent.toFixed(0)}%)</span>
                          </span>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className="h-full rounded-full transition-all duration-300" 
                            style={{ 
                              width: `${percent}%`, 
                              backgroundColor: item.color 
                            }} 
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}
          </div>
        </div>
      )}

      {/* Dialer Pipeline Dashboard Tab Content */}
      {activeTab === "dialer" && (
        <div className="space-y-6 relative z-10">
          {/* Dialer Quick Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Dialer Pending */}
            <div className="bg-[#05070B]/60 border border-slate-900 p-4 rounded-xl flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-slate-500/10 border border-slate-500/20 flex items-center justify-center text-slate-400">
                <Clock className="w-5 h-5" />
              </div>
              <div className="text-left">
                <span className="block text-[9px] text-slate-500 uppercase font-bold tracking-widest font-sans">Fresh dial pending</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base font-bold font-mono text-white">{dialPending}</span>
                  <span className="text-[10px] text-slate-500 font-mono">({totalDialer > 0 ? ((dialPending/totalDialer)*100).toFixed(0) : 0}%)</span>
                </div>
              </div>
            </div>

            {/* Dialer Connected */}
            <div className="bg-[#05070B]/60 border border-slate-900 p-4 rounded-xl flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <PhoneCall className="w-5 h-5" />
              </div>
              <div className="text-left">
                <span className="block text-[9px] text-slate-500 uppercase font-bold tracking-widest font-sans">Pitch Connected</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base font-bold font-mono text-white">{dialConnected}</span>
                  <span className="text-[10px] text-slate-500 font-mono">({dialConnectionRate > 0 ? dialConnectionRate.toFixed(0) : 0}% connect rate)</span>
                </div>
              </div>
            </div>

            {/* Dialer Interested */}
            <div className="bg-[#05070B]/60 border border-slate-900 p-4 rounded-xl flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div className="text-left">
                <span className="block text-[9px] text-slate-500 uppercase font-bold tracking-widest font-sans">Interested Buyer Found</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base font-bold font-mono text-white">{dialInterested}</span>
                  <span className="text-[10px] text-slate-500 font-mono">({totalDialer > 0 ? ((dialInterested/totalDialer)*100).toFixed(0) : 0}%)</span>
                </div>
              </div>
            </div>

            {/* Dialer Do Not Call */}
            <div className="bg-[#05070B]/60 border border-slate-900 p-4 rounded-xl flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700/60 flex items-center justify-center text-slate-500">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div className="text-left">
                <span className="block text-[9px] text-slate-505 uppercase font-bold tracking-widest font-sans">Do Not Call (DNC)</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base font-bold font-mono text-white">{dialDnc}</span>
                  <span className="text-[10px] text-slate-500 font-mono">({totalDialer > 0 ? ((dialDnc/totalDialer)*100).toFixed(0) : 0}%)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Visual Graph split */}
          <div className="bg-slate-950/40 border border-slate-900 p-5 rounded-2xl">
            {totalDialer === 0 ? (
              <div className="h-44 flex flex-col items-center justify-center text-center">
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">No Dialer Pipeline Leads Registered</p>
                <p className="text-[11px] text-slate-650 mt-1 max-w-sm leading-normal">
                  Add custom prospects to the outbound phone call list on the left side of your dashboard to view distributions in active streams.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                
                {/* Visual Chart */}
                <div className="lg:col-span-8 w-full h-64 sm:h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dialerChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                      <defs>
                        <linearGradient id="g-dial-pending" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#64748b" stopOpacity={0.9} />
                          <stop offset="100%" stopColor="#334155" stopOpacity={0.4} />
                        </linearGradient>
                        <linearGradient id="g-dial-busy" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.9} />
                          <stop offset="100%" stopColor="#b45309" stopOpacity={0.4} />
                        </linearGradient>
                        <linearGradient id="g-dial-no_answer" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#ef4444" stopOpacity={0.9} />
                          <stop offset="100%" stopColor="#991b1b" stopOpacity={0.4} />
                        </linearGradient>
                        <linearGradient id="g-dial-connected" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#818cf8" stopOpacity={0.9} />
                          <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.4} />
                        </linearGradient>
                        <linearGradient id="g-dial-interested" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.9} />
                          <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0.4} />
                        </linearGradient>
                        <linearGradient id="g-dial-converted" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10b981" stopOpacity={0.9} />
                          <stop offset="100%" stopColor="#047857" stopOpacity={0.4} />
                        </linearGradient>
                        <linearGradient id="g-dial-rejected" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.9} />
                          <stop offset="100%" stopColor="#be123c" stopOpacity={0.4} />
                        </linearGradient>
                        <linearGradient id="g-dial-dnc" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#475569" stopOpacity={0.9} />
                          <stop offset="100%" stopColor="#1e293b" stopOpacity={0.4} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#0f172a" />
                      <XAxis dataKey="name" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                      <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} dx={-6} />
                      <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255, 255, 255, 0.02)", radius: [8, 8, 0, 0] }} />
                      <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={40}>
                        {dialerChartData.map((entry, index) => (
                          <Cell key={`cell-dial-${index}`} fill={`url(#${entry.gradientId})`} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Vertical Segment Progress Bar list */}
                <div className="lg:col-span-4 bg-slate-950/65 border border-slate-900 rounded-xl p-4.5 space-y-3.5 text-left max-h-[300px] overflow-y-auto pr-1">
                  <h4 className="text-[11px] text-slate-400 font-bold uppercase font-mono tracking-widest border-b border-slate-900 pb-2">Active Dialer Counts</h4>
                  {dialerChartData.map((item, index) => {
                    const percent = totalDialer > 0 ? (item.count / totalDialer) * 100 : 0;
                    return (
                      <div key={item.name} className="space-y-1">
                        <div className="flex justify-between items-center text-[10.5px]">
                          <span className="font-semibold text-slate-350 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full mb-0.5" style={{ backgroundColor: item.color }} />
                            {item.name}
                          </span>
                          <span className="font-mono font-bold text-white">
                            {item.count} <span className="text-[8.5px] text-slate-500 font-medium">({percent.toFixed(0)}%)</span>
                          </span>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-1 overflow-hidden">
                          <div 
                            className="h-full rounded-full transition-all duration-300" 
                            style={{ 
                              width: `${percent}%`, 
                              backgroundColor: item.color 
                            }} 
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}
          </div>
        </div>
      )}

      {/* Synchronized Pipeline Comparison HUD Legend */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-5 border-t border-slate-900 leading-normal text-left relative z-10">
        <div className="bg-slate-950/25 border border-slate-900/60 p-4 rounded-xl flex items-start gap-3">
          <ArrowRightLeft className="w-4.5 h-4.5 text-indigo-400 shrink-0 mt-0.5" />
          <div>
            <h5 className="text-[11px] font-bold text-slate-350 uppercase tracking-wide">Sync State Indicators</h5>
            <p className="text-[10.5px] text-slate-500 mt-1">
              Marking a dialer prospect as <span className="text-emerald-400 font-semibold font-mono">"Converted"</span>, <span className="text-indigo-400 font-semibold font-mono">"Busy"</span>, or <span className="text-blue-400 font-semibold font-mono">"Interested"</span> automates logging dials, adding contacts, and booking callbacks, seamlessly bridging both state pipelines.
            </p>
          </div>
        </div>
        <div className="bg-slate-950/25 border border-slate-900/60 p-4 rounded-xl flex items-start gap-3">
          <CalendarCheck className="w-4.5 h-4.5 text-orange-400 shrink-0 mt-0.5" />
          <div>
            <h5 className="text-[11px] font-bold text-slate-350 uppercase tracking-wide font-sans">Active Target Metrics</h5>
            <p className="text-[10.5px] text-slate-500 mt-1">
              Keep your dialing backlog above <span className="text-white font-bold font-mono">5 Fresh Leads</span> to guarantee cold calling flow state. Closed deals trigger automated sound verify alerts and unlock ADHD Focus dopamine rewards!
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
