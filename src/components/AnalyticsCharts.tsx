import React, { useState } from "react";
import { CallLog, CallOutcome } from "../types";
import { BarChart3, PieChart, Info, RefreshCw, CalendarRange } from "lucide-react";

interface AnalyticsChartsProps {
  logs: CallLog[];
}

export function AnalyticsCharts({ logs }: AnalyticsChartsProps) {
  const [metricWindow, setMetricWindow] = useState<7 | 30>(7);

  // Group outcome stats
  const outcomeCounts = {
    connected: 0,
    voicemail: 0,
    no_answer: 0,
    busy: 0,
    dnc: 0,
  };

  logs.forEach((log) => {
    if (outcomeCounts[log.outcome] !== undefined) {
      outcomeCounts[log.outcome]++;
    }
  });

  const totalLogs = logs.length;

  const outcomeDetails = [
    { key: "connected" as CallOutcome, label: "Connected / Pitched", color: "bg-emerald-500", svgColor: "#10b981", count: outcomeCounts.connected },
    { key: "voicemail" as CallOutcome, label: "Left Voicemail", color: "bg-blue-500", svgColor: "#3b82f6", count: outcomeCounts.voicemail },
    { key: "no_answer" as CallOutcome, label: "No Answer", color: "bg-slate-500", svgColor: "#64748b", count: outcomeCounts.no_answer },
    { key: "busy" as CallOutcome, label: "Line Busy", color: "bg-amber-500", svgColor: "#f59e0b", count: outcomeCounts.busy },
    { key: "dnc" as CallOutcome, label: "Do Not Call", color: "bg-red-500", svgColor: "#ef4444", count: outcomeCounts.dnc },
  ];

  // Group logs by the last X days
  const getDailyCallsData = () => {
    const dailyMap: Record<string, number> = {};
    const dateLabels: string[] = [];

    // Initialize map with last X days
    for (let i = metricWindow - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const str = d.toISOString().split("T")[0];
      dailyMap[str] = 0;
      dateLabels.push(str);
    }

    // Populate counts
    logs.forEach((log) => {
      const dateStr = log.timestamp.split("T")[0];
      if (dailyMap[dateStr] !== undefined) {
        dailyMap[dateStr]++;
      }
    });

    return dateLabels.map((dateStr) => {
      // Format label as "May 24"
      const dateParts = dateStr.split("-");
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const displayLabel = `${months[parseInt(dateParts[1]) - 1]} ${dateParts[2]}`;
      return {
        dateStr,
        displayLabel,
        count: dailyMap[dateStr],
      };
    });
  };

  const dailyData = getDailyCallsData();
  const maxCountInWindow = Math.max(...dailyData.map((d) => d.count), 5); // Fallback height of at least 5 calls

  // Conversion calculations
  const connectionRate = totalLogs > 0 ? (outcomeCounts.connected / totalLogs) * 100 : 0;
  const reachedRate = totalLogs > 0 ? ((outcomeCounts.connected + outcomeCounts.voicemail) / totalLogs) * 100 : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Calls Histogram (Daily progression) */}
      <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
        <div className="flex justify-between items-center mb-6">
          <div>
            <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-wider block">TIMELINE METRICS</span>
            <h3 className="font-display text-base font-bold text-white flex items-center gap-1.5 mt-0.5">
              <BarChart3 className="w-4 h-4 text-slate-400" />
              Daily Calling Histogram
            </h3>
          </div>

          <div className="flex bg-slate-950 rounded-xl p-1 border border-slate-850">
            <button
              onClick={() => setMetricWindow(7)}
              id="window-7d"
              className={`px-3 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wider transition-all ${
                metricWindow === 7 ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              7 Days
            </button>
            <button
              onClick={() => setMetricWindow(30)}
              id="window-30d"
              className={`px-3 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wider transition-all ${
                metricWindow === 30 ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              30 Days
            </button>
          </div>
        </div>

        {/* Dynamic SVG Bar Chart */}
        <div className="relative h-48 w-full mt-2">
          {totalLogs === 0 ? (
            /* Empty state chart */
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className="text-xs text-slate-500">No calls registered in this window.</p>
              <p className="text-[10px] text-slate-650 mt-0.5">Start dialing to populate analytics.</p>
            </div>
          ) : (
            <div className="w-full h-full flex flex-col justify-between select-none">
              {/* Bars container */}
              <div className="flex-1 flex items-end gap-1.5 sm:gap-2.5 pb-2">
                {dailyData.map((d, index) => {
                  const barHeightPercent = (d.count / maxCountInWindow) * 100;
                  return (
                    <div key={index} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                      {/* Tooltip on hover */}
                      <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 text-white text-[10px] font-semibold px-2 py-1 rounded border border-slate-800 pointer-events-none z-10 whitespace-nowrap">
                        {d.count} call{d.count !== 1 ? "s" : ""} on {d.displayLabel}
                      </div>

                      {/* Bar segment */}
                      <div 
                        className={`w-full rounded-t-md transition-all duration-305 ${
                          d.count > 0 
                            ? "bg-gradient-to-t from-indigo-600 to-blue-500 hover:from-indigo-500 hover:to-blue-400 cursor-help" 
                            : "bg-slate-800/20"
                        }`}
                        style={{ height: `${Math.max(1, barHeightPercent)}%` }}
                      />

                      {/* Display count if > 0 */}
                      {d.count > 0 && (
                        <span className="absolute bottom-1 text-[9px] font-bold font-mono text-white/80 pointer-events-none group-hover:block hidden">
                          {d.count}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* X-Axis labels */}
              <div className="flex border-t border-slate-800 pt-1.5 justify-between">
                {/* Responsive conditional layout to avoid overlaps on 30-day view */}
                {dailyData.map((d, index) => {
                  const shouldShow = metricWindow === 7 || index % 5 === 0 || index === dailyData.length - 1;
                  return (
                    <div 
                      key={index} 
                      className={`flex-1 text-center font-mono text-[9px] text-slate-500 ${
                        shouldShow ? "opacity-100" : "opacity-0"
                      }`}
                    >
                      {shouldShow ? d.displayLabel : ""}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-slate-800/80 flex justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-slate-500" />
            <span>Hover on columns to trace historical ratios</span>
          </div>
          <span className="font-semibold text-slate-200">
            Total {totalLogs} Challenges Logged
          </span>
        </div>
      </div>

      {/* Outcome breakdowns Ring Chart */}
      <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
        <div>
          <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-wider block">OUTCOME BREAKDOWN</span>
          <h3 className="font-display text-base font-bold text-white flex items-center gap-1.5 mt-0.5 mb-5">
            <PieChart className="w-4 h-4 text-slate-400" />
            Calling Division Analytics
          </h3>
        </div>

        {totalLogs === 0 ? (
          <div className="h-44 flex flex-col items-center justify-center text-center">
            <p className="text-xs text-slate-500">Distribution analysis is empty.</p>
            <p className="text-[10px] text-slate-650 mt-0.5">Please add call outcomes to generate metrics.</p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Horizontal Percentage bar stacked block */}
            <div className="space-y-1.5 pt-1">
              <div className="text-[10px] uppercase font-bold text-slate-400 font-mono flex justify-between">
                <span>Distribution Split</span>
                <span>{totalLogs} Dialed</span>
              </div>
              <div className="h-4.5 w-full bg-slate-800/35 rounded-xl overflow-hidden flex">
                {outcomeDetails.map((od) => {
                  const itemPercent = (od.count / totalLogs) * 100;
                  if (od.count === 0) return null;
                  return (
                    <div
                      key={od.key}
                      className={`${od.color} h-full transition-all border-r border-slate-900/40 last:border-0 cursor-help relative group`}
                      style={{ width: `${itemPercent}%` }}
                    >
                      {/* Stack tip */}
                      <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 text-white text-[10px] px-2 py-1 rounded border border-slate-800 pointer-events-none whitespace-nowrap z-20">
                        {od.label}: {od.count} ({itemPercent.toFixed(1)}%)
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* List with counters */}
            <div className="space-y-2 pb-2">
              {outcomeDetails.map((od) => {
                const itemPercent = totalLogs > 0 ? (od.count / totalLogs) * 100 : 0;
                return (
                  <div key={od.key} className="flex justify-between items-center text-xs">
                    <div className="flex items-center gap-2 text-slate-300">
                      <span className={`w-2.5 h-2.5 rounded-full ${od.color}`} />
                      <span>{od.label}</span>
                    </div>
                    <div className="font-mono text-slate-400 flex items-center gap-1.5">
                      <span className="font-bold text-slate-250">{od.count}</span>
                      <span className="text-[10px] text-slate-550">({itemPercent.toFixed(0)}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Performance Ratios summary cards */}
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-800/80">
              <div className="bg-slate-950/40 p-2.5 border border-slate-850 rounded-xl text-center">
                <span className="text-[19px] font-bold font-mono text-emerald-400">{connectionRate.toFixed(1)}%</span>
                <span className="block text-[9px] text-slate-400 uppercase tracking-widest mt-0.5">PITCH RATE</span>
              </div>
              <div className="bg-slate-950/40 p-2.5 border border-slate-850 rounded-xl text-center">
                <span className="text-[19px] font-bold font-mono text-blue-400">{reachedRate.toFixed(1)}%</span>
                <span className="block text-[9px] text-slate-400 uppercase tracking-widest mt-0.5">REACH / ACTION RATE</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
