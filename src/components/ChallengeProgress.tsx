import React from "react";
import { ChallengeConfig, CallLog } from "../types";
import { Flame, Calendar, Trophy, Percent, HelpCircle } from "lucide-react";

interface ChallengeProgressProps {
  config: ChallengeConfig;
  logs: CallLog[];
}

export function ChallengeProgress({ config, logs }: ChallengeProgressProps) {
  const totalCalls = logs.length;
  const callsRemaining = Math.max(0, config.totalTarget - totalCalls);
  const totalProgressPercent = Math.min(100, (totalCalls / config.totalTarget) * 100);

  // Date Calculations
  const start = new Date(config.startDate);
  const now = new Date();
  // Clear times to compare dates accurately
  start.setHours(0, 0, 0, 0);
  const todayDate = new Date(now);
  todayDate.setHours(0, 0, 0, 0);

  // Time elapsed in MS
  const diffTime = todayDate.getTime() - start.getTime();
  const daysElapsed = Math.max(1, Math.min(config.durationDays, Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1));
  const daysRemaining = Math.max(0, config.durationDays - daysElapsed);

  // Target Calculations
  // Standard daily rate required to hit 10,000 in 90 days from scratch: 111 calls/day
  // Adjusted current daily rate required to hit target based on remaining days and calls:
  const pacingRequired = daysRemaining > 0 ? Math.ceil(callsRemaining / daysRemaining) : callsRemaining;
  
  // Calculate today's logged calls
  const todayStr = now.toISOString().split("T")[0];
  const todayCalls = logs.filter(log => log.timestamp.split("T")[0] === todayStr);
  const todayProgressPercent = Math.min(100, (todayCalls.length / config.dailyTarget) * 100);

  // Streak calculations (consecutive days with at least 1 call or hits daily target)
  const getStreak = () => {
    const activeDays = new Set<string>();
    logs.forEach(log => {
      activeDays.add(log.timestamp.split("T")[0]);
    });

    let currentStreak = 0;
    let checkDate = new Date(todayDate);

    // If no calls today, check if they did calls yesterday to preserve the streak
    const hasCallsToday = activeDays.has(todayStr);
    if (!hasCallsToday) {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    while (true) {
      const checkStr = checkDate.toISOString().split("T")[0];
      if (activeDays.has(checkStr)) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    return currentStreak;
  };

  const streak = getStreak();

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* 10,000 Calls Overall Progress */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">Overall progress</span>
            <h3 className="font-display text-2xl font-bold text-white mt-1">
              {totalCalls.toLocaleString()} <span className="text-sm font-sans font-normal text-slate-400">/ {config.totalTarget.toLocaleString()}</span>
            </h3>
          </div>
          <div className="p-2.5 bg-blue-500/10 rounded-xl text-blue-400 border border-blue-500/10">
            <Trophy className="w-5 h-5" />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Progress Rate</span>
            <span className="font-mono text-blue-400 font-semibold">{totalProgressPercent.toFixed(1)}%</span>
          </div>
          <div className="h-2.5 w-full bg-slate-850 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500 transition-all duration-500 ease-out"
              style={{ width: `${totalProgressPercent}%` }}
            />
          </div>
          <p className="text-xs text-slate-400 pt-1">
            <span className="font-semibold text-slate-200">{callsRemaining.toLocaleString()}</span> calls left to hit ultimate goal.
          </p>
        </div>
      </div>

      {/* Modern Day Status & Pace */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">Challenge timeline</span>
            <h3 className="font-display text-2xl font-bold text-white mt-1">
              Day {daysElapsed} <span className="text-sm font-sans font-normal text-slate-400">/ {config.durationDays}</span>
            </h3>
          </div>
          <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-400 border border-amber-500/10">
            <Calendar className="w-5 h-5" />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Timeline Elapsed</span>
            <span className="font-mono text-amber-400 font-semibold">
              {((daysElapsed / config.durationDays) * 100).toFixed(0)}%
            </span>
          </div>
          <div className="h-2 w-full bg-slate-850 rounded-full overflow-hidden">
            <div 
              className="h-full bg-amber-500 transition-all duration-500 ease-out"
              style={{ width: `${(daysElapsed / config.durationDays) * 100}%` }}
            />
          </div>
          
          <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-800/60">
            <span className="text-slate-400">Pace required to finish:</span>
            <span className="p-1 px-2.5 font-mono text-xs rounded-full bg-slate-800 text-emerald-400 font-bold">
              {pacingRequired} calls / day
            </span>
          </div>
        </div>
      </div>

      {/* Streak and Current Daily Target Progress */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">Today's target</span>
            <h3 className="font-display text-2xl font-bold text-white mt-1">
              {todayCalls.length} <span className="text-sm font-sans font-normal text-slate-400">/ {config.dailyTarget} calls</span>
            </h3>
          </div>
          <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/10 flex items-center gap-1">
            <span className="text-xs font-mono font-bold text-emerald-400">{streak}d</span>
            <Flame className="w-5 h-5 fill-emerald-400/20" />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Daily Goal Progress</span>
            <span className="font-mono text-emerald-400 font-semibold">{todayProgressPercent.toFixed(0)}%</span>
          </div>
          <div className="h-2 w-full bg-slate-850 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-500 transition-all duration-500 ease-out"
              style={{ width: `${todayProgressPercent}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-xs pt-1">
            <p className="text-slate-400">
              {todayCalls.length >= config.dailyTarget ? (
                <span className="text-emerald-400 font-medium">Daily goal achieved! 🎉</span>
              ) : (
                <span>
                  Needs <span className="font-semibold text-slate-200">{Math.max(0, config.dailyTarget - todayCalls.length)}</span> more today.
                </span>
              )}
            </p>
            {streak > 0 && (
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/10">
                Streak Active
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
