import React from "react";
import { CallLog, Achievement } from "../types";
import { Trophy, Shield, Award, Medal, CheckCircle2, Flame, Percent } from "lucide-react";

interface AchievementsGridProps {
  logs: CallLog[];
  streak: number;
}

const ALL_ACHIEVEMENTS: Achievement[] = [
  { id: "first_blood", title: "First Blood", description: "Log your first cold call of the 10,000 challenge.", category: "volume", targetValue: 1, iconName: "Medal" },
  { id: "century_mark", title: "Century Dialer", description: "Log 100 cold calls made.", category: "volume", targetValue: 100, iconName: "Award" },
  { id: "milestone_dialer", title: "Heavyweight Outbound", description: "Break 1,000 calls logged overall.", category: "volume", targetValue: 1000, iconName: "Shield" },
  { id: "apex_prospector", title: "Apex Prospector", description: "Log 5,000 cold calls overall.", category: "volume", targetValue: 5000, iconName: "Trophy" },
  { id: "ultimate_closer", title: "The 10K Summit", description: "Complete the ultimate milestone of 10,000 cold calls.", category: "volume", targetValue: 10000, iconName: "Trophy" },
  { id: "habit_hustler", title: "Habitual Hustler", description: "Achieve a hot 3-day calling streak.", category: "streak", targetValue: 3, iconName: "Flame" },
  { id: "apex_habit", title: "Consistency Emperor", description: "Achieve an elite 7-day calling streak.", category: "streak", targetValue: 7, iconName: "Flame" },
  { id: "double_digit_session", title: "Blitzkrieg Mode", description: "Log 15 calls in a single calendar day.", category: "volume", targetValue: 15, iconName: "Award" },
  { id: "pitch_master", title: "Perfect Connection", description: "Connect and complete your first pitch.", category: "appointments", targetValue: 1, iconName: "Shield" },
  { id: "b2b_appointment", title: "Appointment Landed", description: "Schedule a calendar meeting or discovery session. (Log an appointment/meeting/interest note)", category: "appointments", targetValue: 1, iconName: "Trophy" }
];

export function AchievementsGrid({ logs, streak }: AchievementsGridProps) {
  const totalCalls = logs.length;

  // Compute daily calling logs max in any single day
  const getMaxCallsInOneDay = (): number => {
    const dailyMap: Record<string, number> = {};
    logs.forEach(log => {
      const dateStr = log.timestamp.split("T")[0];
      dailyMap[dateStr] = (dailyMap[dateStr] || 0) + 1;
    });
    return Math.max(0, ...Object.values(dailyMap));
  };

  const maxCallsInDay = getMaxCallsInOneDay();

  // Determine if they scheduled an appointment (check if "meet", "schedule", "interest", "appointment", "booked" exists in log notes)
  const hasAppointmentSucceeded = (): boolean => {
    return logs.some(log => {
      const notesLower = (log.notes || "").toLowerCase();
      return (
        notesLower.includes("appoint") ||
        notesLower.includes("schedule") ||
        notesLower.includes("meeting") ||
        notesLower.includes("booked") ||
        notesLower.includes("interest") ||
        notesLower.includes("discover")
      );
    });
  };

  const hasConnected = logs.some(l => l.outcome === "connected");

  // Check achievement unlock status
  const isUnlocked = (ach: Achievement): boolean => {
    switch (ach.id) {
      case "first_blood":
        return totalCalls >= 1;
      case "century_mark":
        return totalCalls >= 100;
      case "milestone_dialer":
        return totalCalls >= 1000;
      case "apex_prospector":
        return totalCalls >= 5000;
      case "ultimate_closer":
        return totalCalls >= 10000;
      case "habit_hustler":
        return streak >= 3;
      case "apex_habit":
        return streak >= 7;
      case "double_digit_session":
        return maxCallsInDay >= 15;
      case "pitch_master":
        return hasConnected;
      case "b2b_appointment":
        return hasAppointmentSucceeded();
      default:
        return false;
    }
  };

  // Helper render matching badge icons
  const renderIcon = (name: string, unlocked: boolean) => {
    const iconClass = `w-6 h-6 ${unlocked ? "text-indigo-400" : "text-slate-650"}`;
    switch (name) {
      case "Trophy":
        return <Trophy className={iconClass} />;
      case "Shield":
        return <Shield className={iconClass} />;
      case "Flame":
        return <Flame className={`${iconClass} ${unlocked ? "fill-orange-500/10 text-orange-400" : ""}`} />;
      case "Award":
      default:
        return <Award className={iconClass} />;
    }
  };

  const unlockedCount = ALL_ACHIEVEMENTS.filter(isUnlocked).length;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-wider block">GAMIFIED STRETCH GOALS</span>
          <h3 className="font-display text-base font-bold text-white mt-0.5">
            Outbound Badges & Achievements
          </h3>
        </div>
        <div className="flex items-center gap-2 bg-slate-950 px-4 py-2 rounded-xl border border-slate-850">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-mono font-bold text-white">
            {unlockedCount} / {ALL_ACHIEVEMENTS.length} Unlocked
          </span>
        </div>
      </div>

      {/* Grid of badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {ALL_ACHIEVEMENTS.map((ach) => {
          const unlocked = isUnlocked(ach);
          return (
            <div
              key={ach.id}
              className={`p-4 rounded-xl relative overflow-hidden flex flex-col justify-between border transition-all ${
                unlocked
                  ? "bg-[#0C0F16] border-indigo-500/25 shadow-md shadow-indigo-500/5 hover:-translate-y-0.5"
                  : "bg-slate-950/40 border-slate-850 opacity-60"
              }`}
            >
              {/* Unlock Indicator */}
              {unlocked && (
                <div className="absolute top-2 right-2 text-indigo-400 bg-indigo-500/10 p-0.5 rounded-full border border-indigo-500/15">
                  <CheckCircle2 className="w-3 h-3" />
                </div>
              )}

              <div className="space-y-2 mb-4">
                <div className="flex justify-between items-center">
                  <div className={`p-2.5 rounded-xl border ${
                    unlocked 
                      ? "bg-indigo-600/10 border-indigo-500/20" 
                      : "bg-slate-900 border-slate-800"
                  }`}>
                    {renderIcon(ach.iconName, unlocked)}
                  </div>
                </div>

                <div>
                  <h4 className={`text-xs font-bold leading-tight ${unlocked ? "text-slate-100" : "text-slate-400"}`}>
                    {ach.title}
                  </h4>
                  <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                    {ach.description}
                  </p>
                </div>
              </div>

              {/* Fractional indicators */}
              <div className="text-[10px] font-medium font-mono text-slate-500 border-t border-slate-850/60 pt-2 flex justify-between">
                <span>Progress:</span>
                <span className={unlocked ? "text-indigo-400 font-bold" : "text-slate-400"}>
                  {ach.id === "first_blood" && `${Math.min(1, totalCalls)}/1`}
                  {ach.id === "century_mark" && `${Math.min(100, totalCalls)}/100`}
                  {ach.id === "milestone_dialer" && `${Math.min(1000, totalCalls)}/1000`}
                  {ach.id === "apex_prospector" && `${Math.min(5000, totalCalls)}/5000`}
                  {ach.id === "ultimate_closer" && `${Math.min(10000, totalCalls)}/10000`}
                  {ach.id === "habit_hustler" && `${Math.min(3, streak)}/3`}
                  {ach.id === "apex_habit" && `${Math.min(7, streak)}/7`}
                  {ach.id === "double_digit_session" && `${Math.min(15, maxCallsInDay)}/15`}
                  {ach.id === "pitch_master" && `${hasConnected ? 1 : 0}/1`}
                  {ach.id === "b2b_appointment" && `${hasAppointmentSucceeded() ? 1 : 0}/1`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
