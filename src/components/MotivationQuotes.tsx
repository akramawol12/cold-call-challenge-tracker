import React, { useState, useEffect } from "react";
import { Sparkles, RefreshCw, Quote, Clock } from "lucide-react";

interface QuoteItem {
  text: string;
  author: string;
}

const QUOTES: QuoteItem[] = [
  { text: "Every 'No' brings you closer to a 'Yes'. Cold calling is a numbers game; master the process.", author: "Zig Ziglar" },
  { text: "Success is the ability to go from one failure to another with no loss of enthusiasm.", author: "Winston Churchill" },
  { text: "The person who says it cannot be done should not interrupt the person who is doing it.", author: "Chinese Proverb" },
  { text: "Don't wish it were easier; wish you were better. Build the skill, conquer the phone.", author: "Jim Rohn" },
  { text: "Approach each phone call with the intent to help the person on the other end, not just make a sale.", author: "Sales Proverb" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { text: "Amateurs sit and wait for inspiration, the rest of us just get up and go to work.", author: "Stephen King" },
  { text: "90% of cold calling failure is purely in the first 5 seconds. Own your voice. Command respect.", author: "Sales Coach Axiom" },
  { text: "Fear of rejection is a hallucination. There is no danger on the other end of a 10-digit number.", author: "Psychology of Sales" },
  { text: "Consistency beats talent. The pipeline you build today is the commission you receive next quarter.", author: "Grant Cardone" },
  { text: "If you call 100 people a day, you are statistically guaranteed to find someone who needs your help.", author: "Outbound Legend" },
  { text: "The harder you work, the luckier you get. Keep dialing.", author: "Gary Player" },
  { text: "Patience and persistence have a magical effect before which difficulties disappear.", author: "John Quincy Adams" }
];

export function MotivationQuotes() {
  const [currentQuote, setCurrentQuote] = useState<QuoteItem>(QUOTES[0]);
  const [minutesToNextHour, setMinutesToNextHour] = useState<number>(60);

  useEffect(() => {
    // Select quote based on current hour of East Africa Time
    const updateHourlyQuote = () => {
      const now = new Date();
      // Get current hour in Addis Ababa (EAT)
      const eatHourStr = now.toLocaleTimeString("en-US", {
        timeZone: "Africa/Addis_Ababa",
        hour: "numeric",
        hour12: false
      });
      const currentHour = parseInt(eatHourStr, 10) || now.getHours();
      const index = currentHour % QUOTES.length;
      setCurrentQuote(QUOTES[index]);
      
      // Calculate remaining minutes to the next hour
      const currentMinutes = now.getMinutes();
      const mins = 60 - currentMinutes;
      setMinutesToNextHour(mins);
    };

    updateHourlyQuote();

    // Check/refresh every minute to keep time precise
    const timer = setInterval(updateHourlyQuote, 60000);
    return () => clearInterval(timer);
  }, []);

  const triggerNextQuote = () => {
    let nextIndex = Math.floor(Math.random() * QUOTES.length);
    while (QUOTES[nextIndex].text === currentQuote.text) {
      nextIndex = Math.floor(Math.random() * QUOTES.length);
    }
    setCurrentQuote(QUOTES[nextIndex]);
  };

  return (
    <div id="motivation-hourly-banner" className="bg-[#07090E]/60 border border-slate-900 rounded-2xl p-4 relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 backdrop-blur-md">
      {/* Background glow overlay */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

      <div className="flex items-start gap-3.5 flex-1 min-w-0">
        <div className="p-2.5 bg-orange-500/10 rounded-xl text-orange-400 border border-orange-500/15 flex-shrink-0">
          <Quote className="w-4 h-4 fill-orange-400/5" />
        </div>
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap text-[10px] font-mono font-bold tracking-widest text-slate-400 uppercase">
            <span className="flex items-center gap-1 text-orange-400">
              <Sparkles className="w-3 h-3 text-orange-400" />
              Hourly Focus Fuel
            </span>
            <span className="text-slate-600">•</span>
            <span className="flex items-center gap-1.5 text-slate-500 font-medium font-sans normal-case tracking-normal">
              <Clock className="w-3 h-3 text-slate-600" />
              hourly update in {minutesToNextHour} min
            </span>
          </div>
          <p className="text-xs italic text-slate-200 leading-relaxed font-sans font-medium">
            "{currentQuote.text}"
          </p>
          <p className="text-[9px] text-slate-500 font-bold font-mono">
            — {currentQuote.author}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 self-stretch sm:self-center justify-end">
        <button
          type="button"
          onClick={triggerNextQuote}
          id="trigger-next-quote-btn"
          className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-850 hover:border-slate-700 transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer"
          title="Roll a random alternative quote"
        >
          <RefreshCw className="w-3 h-3 text-slate-400" />
          <span>Surge Next</span>
        </button>
      </div>
    </div>
  );
}
