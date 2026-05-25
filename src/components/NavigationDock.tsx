import React, { useEffect, useState } from "react";
import { 
  ArrowUp, 
  ArrowDown, 
  Home, 
  PhoneCall, 
  UserCheck, 
  BarChart3,
  Flame,
  MousePointerClick
} from "lucide-react";

export function NavigationDock() {
  const [activeSection, setActiveSection] = useState<string>("top");
  const [scrolledPercent, setScrolledPercent] = useState<number>(0);

  // Monitor scroll height to show visual indicators and current section
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setScrolledPercent(percent);

      // Determine which section is currently centered
      const sections = [
        { id: "app-top", key: "top" },
        { id: "phone-tracker-section", key: "dialer" },
        { id: "crm-pipeline-section", key: "crm" },
        { id: "pipeline-analytics-section", key: "analytics" }
      ];

      for (const section of sections) {
        const el = document.getElementById(section.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          // If the element's top is near the top half of the screen
          if (rect.top <= window.innerHeight * 0.45 && rect.bottom >= window.innerHeight * 0.3) {
            setActiveSection(section.key);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Smooth scroll handler
  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (id === "app-top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const scrollStep = (direction: "up" | "down") => {
    const viewportHeight = window.innerHeight;
    const currentScroll = window.scrollY;
    const targetScroll = direction === "up" 
      ? Math.max(0, currentScroll - viewportHeight * 0.65)
      : Math.min(document.documentElement.scrollHeight, currentScroll + viewportHeight * 0.65);
    
    window.scrollTo({
      top: targetScroll,
      behavior: "smooth"
    });
  };

  return (
    <>
      {/* 1. DESKTOP FLOATING SIDE NAVIGATION DOCK */}
      <nav 
        id="desktop-navigation-dock" 
        className="fixed right-6 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col items-center gap-3.5 bg-[#090C11]/92 backdrop-blur-md border border-slate-800/70 p-4 rounded-2xl shadow-2xl transition-all duration-300 w-16 select-none"
        aria-label="Desktop float navigation dock"
      >
        {/* Progress micro-ring or bar indicator */}
        <div className="w-full text-center space-y-1 border-b border-slate-900 pb-2.5">
          <span className="text-[9px] font-mono font-bold text-indigo-400 block tracking-wider">NAV</span>
          <div className="w-full bg-slate-950 rounded-full h-1 overflow-hidden relative">
            <div 
              className="h-full bg-indigo-500 rounded-full transition-all duration-150"
              style={{ height: "100%", width: `${scrolledPercent}%` }}
            />
          </div>
        </div>

        {/* Master UP scroll trigger */}
        <button
          type="button"
          onClick={() => scrollStep("up")}
          className="w-10 h-10 bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-indigo-500/30 text-slate-400 hover:text-white rounded-xl flex items-center justify-center cursor-pointer transition-all duration-150 active:scale-90 group relative"
          title="Increment scroll up target (ArrowUp)"
        >
          <ArrowUp className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors" />
          <span className="absolute right-12 scale-0 group-hover:scale-100 bg-[#06080C] border border-slate-800 text-white text-[10px] py-1 px-2.5 rounded-lg whitespace-nowrap transition-all duration-150 pointer-events-none font-mono">
            Scroll Page Up
          </span>
        </button>

        {/* Home / Top anchor */}
        <button
          type="button"
          onClick={() => scrollTo("app-top")}
          className={`w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-150 active:scale-90 group relative border ${
            activeSection === "top"
              ? "bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/10"
              : "bg-slate-950/45 border-slate-900 text-slate-500 hover:text-slate-350 hover:border-slate-800/80"
          }`}
        >
          <Home className="w-4 h-4" />
          <span className="absolute right-12 scale-0 group-hover:scale-100 bg-[#06080C] border border-slate-800 text-white text-[10px] py-1 px-2.5 rounded-lg whitespace-nowrap transition-all duration-150 pointer-events-none font-mono">
            Top Header
          </span>
        </button>

        {/* Phone Outbound Tracker section */}
        <button
          type="button"
          onClick={() => scrollTo("phone-tracker-section")}
          className={`w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-150 active:scale-90 group relative border ${
            activeSection === "dialer"
              ? "bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/10"
              : "bg-slate-950/45 border-slate-900 text-slate-500 hover:text-slate-350 hover:border-slate-800/80"
          }`}
        >
          <PhoneCall className="w-4 h-4" />
          <span className="absolute right-12 scale-0 group-hover:scale-100 bg-[#06080C] border border-slate-800 text-white text-[10px] py-1 px-2.5 rounded-lg whitespace-nowrap transition-all duration-150 pointer-events-none font-mono">
            Phone Dialer
          </span>
        </button>

        {/* CRM Leads Database sequence */}
        <button
          type="button"
          onClick={() => scrollTo("crm-pipeline-section")}
          className={`w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-150 active:scale-90 group relative border ${
            activeSection === "crm"
              ? "bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/10"
              : "bg-slate-950/45 border-slate-900 text-slate-500 hover:text-slate-350 hover:border-slate-800/80"
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span className="absolute right-12 scale-0 group-hover:scale-100 bg-[#06080C] border border-slate-800 text-white text-[10px] py-1 px-2.5 rounded-lg whitespace-nowrap transition-all duration-150 pointer-events-none font-mono">
            CRM Leads Pipeline
          </span>
        </button>

        {/* Analytical charts tab */}
        <button
          type="button"
          onClick={() => scrollTo("pipeline-analytics-section")}
          className={`w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-150 active:scale-90 group relative border ${
            activeSection === "analytics"
              ? "bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/10"
              : "bg-slate-950/45 border-slate-900 text-slate-500 hover:text-slate-350 hover:border-slate-800/80"
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span className="absolute right-12 scale-0 group-hover:scale-100 bg-[#06080C] border border-slate-800 text-white text-[10px] py-1 px-2.5 rounded-lg whitespace-nowrap transition-all duration-150 pointer-events-none font-mono">
            Pipeline Analytics
          </span>
        </button>

        {/* Master DOWN scroll trigger */}
        <button
          type="button"
          onClick={() => scrollStep("down")}
          className="w-10 h-10 bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-indigo-500/30 text-slate-400 hover:text-white rounded-xl flex items-center justify-center cursor-pointer transition-all duration-150 active:scale-90 group relative"
          title="Increment scroll down target (ArrowDown)"
        >
          <ArrowDown className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors" />
          <span className="absolute right-12 scale-0 group-hover:scale-100 bg-[#06080C] border border-slate-800 text-white text-[10px] py-1 px-2.5 rounded-lg whitespace-nowrap transition-all duration-150 pointer-events-none font-mono">
            Scroll Page Down
          </span>
        </button>
      </nav>

      {/* 2. MOBILE QUICK BOTTOM NAVIGATION BAR */}
      <nav 
        id="mobile-navigation-dock" 
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 md:hidden flex items-center justify-around gap-2 bg-[#080B10]/95 backdrop-blur-md border border-slate-900 px-4 py-2 rounded-2xl shadow-xl w-[90%] max-w-[340px] select-none"
        aria-label="Mobile adaptive quick scroll dock"
      >
        <button
          type="button"
          onClick={() => scrollStep("up")}
          className="p-2 bg-slate-950 border border-slate-900 rounded-lg text-slate-400 cursor-pointer active:bg-slate-900"
          title="Scroll up"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => scrollTo("app-top")}
          className={`p-2.5 rounded-lg cursor-pointer transition-all ${
            activeSection === "top" ? "bg-indigo-650 text-white" : "text-slate-500 hover:text-white"
          }`}
          title="Go to Top"
        >
          <Home className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => scrollTo("phone-tracker-section")}
          className={`p-2.5 rounded-lg cursor-pointer transition-all ${
            activeSection === "dialer" ? "bg-indigo-650 text-white" : "text-slate-500 hover:text-white"
          }`}
          title="Go to Dialer"
        >
          <PhoneCall className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => scrollTo("crm-pipeline-section")}
          className={`p-2.5 rounded-lg cursor-pointer transition-all ${
            activeSection === "crm" ? "bg-indigo-650 text-white" : "text-slate-500 hover:text-white"
          }`}
          title="Go to CRM"
        >
          <UserCheck className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => scrollTo("pipeline-analytics-section")}
          className={`p-2.5 rounded-lg cursor-pointer transition-all ${
            activeSection === "analytics" ? "bg-indigo-650 text-white" : "text-slate-500 hover:text-white"
          }`}
          title="Go to Analytics"
        >
          <BarChart3 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => scrollStep("down")}
          className="p-2 bg-slate-950 border border-slate-900 rounded-lg text-slate-400 cursor-pointer active:bg-slate-900"
          title="Scroll down"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
      </nav>
    </>
  );
}
