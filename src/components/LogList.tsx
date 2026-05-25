import React, { useState } from "react";
import { CallLog, CallOutcome } from "../types";
import { Search, Trash2, Calendar, PhoneCall, ExternalLink, Filter, FileText } from "lucide-react";

interface LogListProps {
  logs: CallLog[];
  onDeleteLog: (id: string) => void;
  onClearLogs: () => void;
}

export function LogList({ logs, onDeleteLog, onClearLogs }: LogListProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | CallOutcome>("all");

  const outcomeMeta: Record<CallOutcome, { label: string; bg: string; text: string }> = {
    connected: { label: "Connected / Pitch", bg: "bg-emerald-500/10 border-emerald-500/20", text: "text-emerald-400" },
    voicemail: { label: "Voicemail Left", bg: "bg-blue-500/10 border-blue-500/20", text: "text-blue-400" },
    no_answer: { label: "No Answer", bg: "bg-slate-500/10 border-slate-500/20", text: "text-slate-400" },
    busy: { label: "Line Busy", bg: "bg-amber-500/10 border-amber-500/20", text: "text-amber-400" },
    dnc: { label: "Do Not Call (DNC)", bg: "bg-red-500/10 border-red-500/20", text: "text-red-400" },
  };

  const filteredLogs = logs
    .filter((log) => {
      // Search filter
      const term = search.toLowerCase();
      const matchesSearch =
        !term ||
        (log.contactName && log.contactName.toLowerCase().includes(term)) ||
        (log.companyName && log.companyName.toLowerCase().includes(term)) ||
        (log.notes && log.notes.toLowerCase().includes(term));

      // Category filter
      const matchesFilter = filter === "all" || log.outcome === filter;

      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()); // Sort newest first

  const formatTimestamp = (isoStr: string) => {
    const date = new Date(isoStr);
    const day = String(date.getDate()).padStart(2, "0");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const month = months[date.getMonth()];
    const hours = String(date.getHours()).padStart(2, "0");
    const mins = String(date.getMinutes()).padStart(2, "0");
    return `${day} ${month}, ${hours}:${mins}`;
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      {/* Filtering Header Panel */}
      <div className="p-6 border-b border-slate-800 bg-slate-900/50 flex flex-wrap justify-between items-center gap-4">
        <div>
          <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-wider block">DIAL ARCHIVES</span>
          <h3 className="font-display text-base font-bold text-white mt-0.5">
            Calling Activity History (Newest First)
          </h3>
        </div>

        {logs.length > 0 && (
          <button
            onClick={() => {
              if (window.confirm("Are you absolutely sure you want to reset and clear ALL logged calls? This cannot be undone.")) {
                onClearLogs();
              }
            }}
            id="clear-all-logs-btn"
            className="text-xs text-red-400 hover:text-red-300 font-semibold px-3 py-1.5 rounded-xl bg-red-500/5 border border-red-500/10 hover:border-red-500/20 transition-all cursor-pointer"
          >
            🚨 Reset Challenge History
          </button>
        )}
      </div>

      {logs.length === 0 ? (
        <div className="text-center py-16 px-4">
          <p className="text-sm text-slate-500 font-medium">No calls registered in your database yet.</p>
          <p className="text-xs text-slate-650 mt-1">Make calls using the Instant Session layout above to populate logs.</p>
        </div>
      ) : (
        <>
          {/* Inputs filters dashboard */}
          <div className="p-6 bg-slate-950/20 border-b border-slate-850/60 flex flex-col sm:flex-row gap-4 items-center">
            {/* Search Input bar */}
            <div className="w-full sm:flex-1 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 focus:outline-none text-xs rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-600 transition-all"
                placeholder="Search leads, companies, call log details..."
                id="search-logs-input"
              />
            </div>

            {/* Filter Category Select option */}
            <div className="w-full sm:w-auto flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-500 hidden sm:block" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="w-full sm:w-48 bg-slate-950 border border-slate-855 focus:border-indigo-500 focus:outline-none text-xs rounded-xl p-3 text-white transition-all font-semibold"
                id="filter-outcome-select"
              >
                <option value="all">🔍 Show All Outcomes</option>
                <option value="connected">📞 Connected / Pitch</option>
                <option value="voicemail">📠 Voicemail Left</option>
                <option value="no_answer">⏳ No Answer</option>
                <option value="busy">🚫 Line Busy</option>
                <option value="dnc">⚠️ Do Not Call (DNC)</option>
              </select>
            </div>
          </div>

          {/* List Content */}
          <div className="divide-y divide-slate-850 max-h-[380px] overflow-y-auto">
            {filteredLogs.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-xs text-slate-500">No calls match your filter criteria.</p>
              </div>
            ) : (
              filteredLogs.map((log) => {
                const meta = outcomeMeta[log.outcome] || { label: log.outcome, bg: "bg-slate-800", text: "text-slate-300" };
                return (
                  <div key={log.id} className="p-5 flex justify-between items-start gap-4 hover:bg-slate-950/20 transition-all block group">
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Outcome Tag badge */}
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${meta.bg} ${meta.text}`}>
                          {meta.label}
                        </span>

                        {log.contactId && (
                          <span className="text-[9px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/15 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider" title="Linked directly with lead contact profile">
                            CRM Linked
                          </span>
                        )}

                        {/* Timestamp tag display */}
                        <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatTimestamp(log.timestamp)}
                        </span>
                      </div>

                      {/* Lead / Company lines */}
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-200">
                            {log.contactName || (
                              <span className="text-slate-500 font-normal italic">Anonymous Lead</span>
                            )}
                          </span>
                          {log.companyName && (
                            <span className="text-xs text-indigo-400 font-medium">
                              @ {log.companyName}
                            </span>
                          )}
                        </div>

                        {/* Custom call logs detail */}
                        {log.notes && (
                          <p className="text-xs text-slate-400 leading-relaxed font-sans pt-1 flex items-start gap-1">
                            <FileText className="w-3.5 h-3.5 text-slate-650 flex-shrink-0 mt-0.5" />
                            <span>{log.notes}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Quick Trash delete log button */}
                    <button
                      onClick={() => onDeleteLog(log.id)}
                      id={`delete-log-${log.id}`}
                      className="opacity-0 group-hover:opacity-100 p-2 text-slate-500 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-all flex-shrink-0 cursor-pointer"
                      title="Delete log"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          <div className="p-4 bg-slate-950/45 border-t border-slate-850/80 text-center text-[10px] text-slate-500 font-mono">
            Displaying {filteredLogs.length} of {logs.length} logged call outcomes.
          </div>
        </>
      )}
    </div>
  );
}
