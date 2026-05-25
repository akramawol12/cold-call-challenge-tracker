export type CallOutcome = "connected" | "busy" | "no_answer" | "voicemail" | "dnc";

export interface CallLog {
  id: string;
  timestamp: string; // ISO String
  outcome: CallOutcome;
  contactName?: string;
  companyName?: string;
  contactId?: string; // links directly to a Contact id if selected
  notes?: string;
  duration?: number; // duration in seconds if tracked
}

export interface Contact {
  id: string;
  name: string;
  companyName?: string;
  phone?: string;
  email?: string;
  notes?: string;
  createdAt: string;
  status?: "interested" | "rejected" | "converted";
}

export interface Reminder {
  id: string;
  contactId: string;
  contactName: string;
  dueDate: string; // YYYY-MM-DD
  notes: string;
  completed: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: "volume" | "streak" | "appointments" | "ratio";
  targetValue: number;
  iconName: string;
}

export interface ChallengeConfig {
  totalTarget: number; // e.g. 10000
  startDate: string; // YYYY-MM-DD
  durationDays: number; // e.g. 90
  dailyTarget: number; // e.g. 111 (10,000 / 90)
  pitchName: string; // E.g., "SaaS Product Pitch", "Consulting Pitch"
}

export interface DailyStat {
  date: string; // YYYY-MM-DD
  callsCount: number;
  outcomeBreakdown: Record<CallOutcome, number>;
}

export interface ObjectionHelper {
  id: string;
  title: string;
  objection: string;
  handlingTips: string;
}

export interface TrackedProspect {
  id: string;
  phone: string;
  companyName: string;
  companyType: string;
  notes?: string;
  status: "pending" | "busy" | "no_answer" | "connected" | "dnc" | "converted" | "interested" | "rejected";
  updatedAt: string;
}

