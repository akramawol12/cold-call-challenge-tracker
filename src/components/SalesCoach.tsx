import React, { useState } from "react";
import { Send, Key, Sparkles, AlertTriangle, ShieldCheck, HelpCircle } from "lucide-react";
import { ChallengeConfig } from "../types";

interface SalesCoachProps {
  config: ChallengeConfig;
}

export function SalesCoach({ config }: SalesCoachProps) {
  const [mode, setMode] = useState<"objection" | "script">("objection");
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [response, setResponse] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Quick suggestion chips
  const objectionChips = [
    "We don't have budget right now.",
    "We already use a competitor.",
    "Just send me an email.",
    "Not interested *click*",
    "We do this inhouse.",
  ];

  const scriptChips = [
    "High ticket web development services.",
    "B2B CRM software for real estate agencies.",
    "B2B accounting & tax services for startups.",
    "SEO consulting for local dental offices.",
  ];

  // Helper parser to render basic markdown elements beautifully with Tailwind CSS
  const renderMarkdown = (text: string) => {
    if (!text) return null;
    return text.split("\n").map((line, index) => {
      // Headers
      if (line.startsWith("### ")) {
        return (
          <h4 key={index} className="font-display text-sm font-bold text-white mt-4 mb-2 first:mt-0">
            {line.substring(4)}
          </h4>
        );
      }
      if (line.startsWith("## ")) {
        return (
          <h3 key={index} className="font-display text-base font-bold text-indigo-400 mt-4 mb-2 first:mt-1 border-b border-indigo-500/10 pb-1">
            {line.substring(3)}
          </h3>
        );
      }
      if (line.startsWith("# ")) {
        return (
          <h2 key={index} className="font-display text-lg font-bold text-white mt-5 mb-2 first:mt-1">
            {line.substring(2)}
          </h2>
        );
      }

      // Check bullet list
      if (line.startsWith("- ") || line.startsWith("* ")) {
        const lineContent = line.substring(2);
        return (
          <li key={index} className="text-xs text-slate-300 ml-4 list-disc pl-1.5 py-1">
            {parseBoldText(lineContent)}
          </li>
        );
      }

      // Ordered list
      const numMatch = line.match(/^(\d+)\.\s(.*)/);
      if (numMatch) {
        return (
          <div key={index} className="text-xs text-slate-300 pl-2 py-1.5 flex items-start gap-1">
            <span className="font-mono font-bold text-indigo-400 text-[11px] mt-0.5">{numMatch[1]}.</span>
            <span>{parseBoldText(numMatch[2])}</span>
          </div>
        );
      }

      // Default line or paragraph
      if (line.trim() === "") {
        return <div key={index} className="h-2.5" />;
      }

      return (
        <p key={index} className="text-xs text-slate-300 leading-relaxed mb-1">
          {parseBoldText(line)}
        </p>
      );
    });
  };

  // Internal helper to highlights text inside **bold** matches
  const parseBoldText = (txt: string) => {
    const parts = txt.split(/(\*\*.*?\*\*)/);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={idx} className="font-bold text-indigo-300">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  const handleQuery = async (queryInput: string) => {
    if (!queryInput || !queryInput.trim()) return;
    setLoading(true);
    setErrorMessage("");
    setResponse("");

    try {
      const res = await fetch("/api/sales-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          input: queryInput,
          context: config.pitchName || "General sales Outreach",
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed raw response from coaching service.");
      }

      const data = await res.json();
      setResponse(data.response);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "An error occurred. Check if GEMINI_API_KEY is configured.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col h-full">
      {/* Header Panel */}
      <div className="p-6 border-b border-slate-800 bg-slate-900/50 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-indigo-500 animate-pulse" />
            <h3 className="font-display text-lg font-bold text-white flex items-center gap-1.5">
              AI Sales Mentor <span className="text-[10px] bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded-full px-2 py-0.5">GEMINI 3.5</span>
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Analyze excuses, build rapid objection scripts, and generate high-converting call hooks.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850">
          <button
            onClick={() => {
              setMode("objection");
              setResponse("");
              setErrorMessage("");
            }}
            id="coach-objection-tab"
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
              mode === "objection" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            🥊 Objection Crusher
          </button>
          <button
            onClick={() => {
              setMode("script");
              setResponse("");
              setErrorMessage("");
            }}
            id="coach-script-tab"
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
              mode === "script" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            📜 Hook Generator
          </button>
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between gap-4">
        {/* Workspace details info */}
        {mode === "objection" && !response && !loading && (
          <div className="bg-slate-950/40 p-4 border border-slate-850 rounded-xl space-y-3">
            <p className="text-xs text-slate-400 text-left leading-relaxed">
              💡 <span className="font-semibold text-slate-300">How to use Objection Crusher:</span> When a prospect drops an excuse or hangs up, type their direct rejection statement. The sales coach will return tailored tactics to turn the conversation around instantly.
            </p>
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-mono text-indigo-400 uppercase tracking-widest font-semibold">
                Tap live scenarios to run:
              </span>
              <div className="flex flex-wrap gap-2 pt-1">
                {objectionChips.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setInput(chip);
                      handleQuery(chip);
                    }}
                    className="text-[11px] bg-slate-850 hover:bg-slate-800 text-slate-300 px-3 py-1.5 rounded-xl border border-slate-800/80 transition-all text-left"
                  >
                    "{chip}"
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {mode === "script" && !response && !loading && (
          <div className="bg-slate-950/40 p-4 border border-slate-850 rounded-xl space-y-3">
            <p className="text-xs text-slate-400 text-left leading-relaxed">
              ⚡ <span className="font-semibold text-slate-300">Hook Writer:</span> Enter your product domain, audience details, or USP. The coach will construct a high-converting script starting with a powerful pattern interrupt.
            </p>
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-mono text-indigo-400 uppercase tracking-widest font-semibold">
                Target niches:
              </span>
              <div className="flex flex-wrap gap-2 pt-1">
                {scriptChips.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setInput(chip);
                      handleQuery(chip);
                    }}
                    className="text-[11px] bg-slate-850 hover:bg-slate-800 text-slate-300 px-3 py-1.5 rounded-xl border border-slate-800/80 transition-all text-left"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Action input bar */}
        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-850 text-slate-200 text-sm focus:outline-none focus:border-indigo-500 rounded-xl px-4 py-3 placeholder-slate-650"
              placeholder={
                mode === "objection"
                  ? "Type the statement (e.g. 'We don't have budget for this right now')..."
                  : "Type targeted audience and category (e.g. 'SEO assistance for real estate agents')..."
              }
              onKeyDown={(e) => {
                if (e.key === "Enter" && !loading) {
                  handleQuery(input);
                }
              }}
              id="coach-main-input"
            />
            <button
              onClick={() => handleQuery(input)}
              id="coach-send-btn"
              disabled={loading || !input.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs px-5 py-3 transition-all disabled:opacity-45 flex items-center gap-1.5 group select-none shadow-lg shadow-indigo-600/10"
            >
              <span>{loading ? "Generating..." : "Generate AI"}</span>
              <Sparkles className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Response Feed Card */}
        {(loading || response || errorMessage) && (
          <div className="flex-1 border border-slate-800/80 bg-slate-950/70 rounded-xl p-5 overflow-auto max-h-[300px] flex flex-col justify-start">
            {loading && (
              <div className="py-8 flex flex-col items-center justify-center space-y-3 m-auto text-center">
                <span className="relative flex h-5 w-5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-5 w-5 bg-indigo-500"></span>
                </span>
                <p className="text-xs font-mono text-slate-400 animate-pulse uppercase tracking-wider">
                  Analyzing dialing psychology...
                </p>
                <p className="text-[11px] text-slate-500 max-w-xs leading-relaxed">
                  Tip: A perfect patterned intercept sounds natural and unhurried rather than pushy and sales-driven.
                </p>
              </div>
            )}

            {errorMessage && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl p-4 flex gap-3 text-xs items-start">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-400" />
                <div className="space-y-1">
                  <span className="font-semibold block text-slate-200">AI Service Offline</span>
                  <p className="leading-relaxed">
                    {errorMessage}
                  </p>
                </div>
              </div>
            )}

            {response && !loading && (
              <div className="space-y-4 text-left">
                <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                  <span className="text-[10px] font-mono uppercase font-bold text-indigo-400 tracking-wider">
                    {mode === "objection" ? "OBJECTION PLAYBOOK" : "CUSTOM COLD HOOK SCRIPT"}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Product Pitch: <span className="text-slate-300 font-medium">{config.pitchName || "General"}</span>
                  </span>
                </div>
                <div className="space-y-2 select-text selection:bg-indigo-500/30">
                  {renderMarkdown(response)}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
