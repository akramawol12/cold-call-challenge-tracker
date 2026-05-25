import React, { useState } from "react";
import { Contact, Reminder, CallLog, CallOutcome } from "../types";
import { 
  Plus, 
  Search, 
  User, 
  Phone, 
  Mail, 
  Building2, 
  Calendar, 
  Trash2, 
  Clipboard, 
  BellRing, 
  CheckSquare, 
  Square, 
  BookOpen, 
  MessageSquareDiff,
  CheckCircle2,
  FileSpreadsheet
} from "lucide-react";

interface ContactManagerProps {
  contacts: Contact[];
  reminders: Reminder[];
  logs: CallLog[];
  onAddContact: (contact: Omit<Contact, "id" | "createdAt">) => void;
  onDeleteContact: (id: string) => void;
  onAddReminder: (reminder: Omit<Reminder, "id" | "completed">) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
}

export function ContactManager({
  contacts,
  reminders,
  logs,
  onAddContact,
  onDeleteContact,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder
}: ContactManagerProps) {
  const [managerTab, setManagerTab] = useState<"contacts" | "reminders" | "add_contact">("contacts");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [pipelineSection, setPipelineSection] = useState<"all" | "interested" | "converted" | "rejected" | "standard">("all");

  // Form states for creating contact
  const [cName, setCName] = useState("");
  const [cCompany, setCCompany] = useState("");
  const [cPhone, setCPhone] = useState("");
  const [cMail, setCMail] = useState("");
  const [cNotes, setCNotes] = useState("");
  const [contactSuccessMsg, setContactSuccessMsg] = useState("");
  const [contactErrorMsg, setContactErrorMsg] = useState("");

  const getCleanDigits = (num: string) => num.replace(/\D/g, "");

  const getDuplicateContactOwner = () => {
    if (!cPhone.trim()) return null;
    const cleanNum = getCleanDigits(cPhone);
    if (!cleanNum) return null;

    const match = contacts.find(c => c.phone && getCleanDigits(c.phone) === cleanNum);
    return match ? (match.name || "Untitled Contact") : null;
  };

  const duplicateOwner = getDuplicateContactOwner();

  // Form states for setting a Reminder
  const [rNotes, setRNotes] = useState("");
  const [rDate, setRDate] = useState("");
  const [rSuccessMsg, setRSuccessMsg] = useState("");

  const handleAddContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim()) return;

    const dupOwner = getDuplicateContactOwner();
    if (dupOwner) {
      setContactErrorMsg(`🚫 Phone belongs to '${dupOwner}'`);
      setTimeout(() => {
        setContactErrorMsg("");
      }, 5000);
      return;
    }

    onAddContact({
      name: cName,
      companyName: cCompany || undefined,
      phone: cPhone || undefined,
      email: cMail || undefined,
      notes: cNotes || undefined,
    });

    setContactSuccessMsg("Contact successfully added into dialing stream!");
    
    // Clear forms
    setCName("");
    setCCompany("");
    setCPhone("");
    setCMail("");
    setCNotes("");

    setTimeout(() => {
      setContactSuccessMsg("");
      setManagerTab("contacts");
    }, 2000);
  };

  const handleAddReminderSubmit = (e: React.FormEvent, cId: string, cName: string) => {
    e.preventDefault();
    if (!rDate || !rNotes.trim()) return;

    onAddReminder({
      contactId: cId,
      contactName: cName,
      dueDate: rDate,
      notes: rNotes,
    });

    setRSuccessMsg("Follow-up reminder set securely!");
    setRNotes("");
    setRDate("");

    setTimeout(() => {
      setRSuccessMsg("");
    }, 3000);
  };

  // Filters contacts by pipeline status classification and text search query
  const sectionFilteredContacts = contacts.filter((c) => {
    if (pipelineSection === "all") return true;
    if (pipelineSection === "interested") return c.status === "interested";
    if (pipelineSection === "converted") return c.status === "converted";
    if (pipelineSection === "rejected") return c.status === "rejected";
    if (pipelineSection === "standard") return !c.status;
    return true;
  });

  const filteredContacts = sectionFilteredContacts.filter((c) => {
    const query = searchQuery.toLowerCase();
    return (
      c.name.toLowerCase().includes(query) ||
      (c.companyName && c.companyName.toLowerCase().includes(query)) ||
      (c.phone && c.phone.toLowerCase().includes(query)) ||
      (c.email && c.email.toLowerCase().includes(query))
    );
  });

  const countCAll = contacts.length;
  const countCInterested = contacts.filter(c => c.status === "interested").length;
  const countCConverted = contacts.filter(c => c.status === "converted").length;
  const countCRejected = contacts.filter(c => c.status === "rejected").length;
  const countCStandard = contacts.filter(c => !c.status).length;

  const getContactLogs = (cId: string) => {
    return logs.filter((log) => log.contactId === cId);
  };

  const getContactReminders = (cId: string) => {
    return reminders.filter((rem) => rem.contactId === cId);
  };

  const outcomeColors: Record<CallOutcome, string> = {
    connected: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    voicemail: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    no_answer: "text-slate-400 bg-slate-500/10 border-slate-500/20",
    busy: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    dnc: "text-red-400 bg-red-400/15 border-red-500/20",
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
      {/* Tab select header */}
      <div className="flex border-b border-slate-800 bg-slate-900/50 flex-wrap">
        <button
          onClick={() => {
            setManagerTab("contacts");
            setSelectedContactId(null);
          }}
          className={`flex-1 py-4 text-center text-xs font-semibold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
            managerTab === "contacts"
              ? "border-indigo-500 text-indigo-400 bg-slate-950/20"
              : "border-transparent text-slate-400 hover:text-slate-300 hover:bg-slate-850/30"
          }`}
        >
          📖 Contacts Database ({contacts.length})
        </button>
        <button
          onClick={() => {
            setManagerTab("reminders");
            setSelectedContactId(null);
          }}
          className={`flex-1 py-4 text-center text-xs font-semibold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
            managerTab === "reminders"
              ? "border-indigo-500 text-indigo-400 bg-slate-950/20"
              : "border-transparent text-slate-400 hover:text-slate-300 hover:bg-slate-850/30"
          }`}
        >
          🔔 Follow-up Tasks ({reminders.filter((r) => !r.completed).length})
        </button>
        <button
          onClick={() => {
            setManagerTab("add_contact");
            setSelectedContactId(null);
          }}
          className={`flex-1 py-4 text-center text-xs font-semibold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
            managerTab === "add_contact"
              ? "border-indigo-500 text-indigo-400 bg-slate-950/20"
              : "border-transparent text-slate-400 hover:text-slate-300 hover:bg-slate-850/30"
          }`}
        >
          ➕ Rapid Add Lead
        </button>
      </div>

      <div className="p-6">
        {managerTab === "contacts" && (
          <div className="space-y-6">
            {!selectedContactId ? (
              // Contacts List and Search Panel
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 focus:outline-none text-xs rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-650 transition-all"
                    placeholder="Search contacts by name, company, phone, email..."
                  />
                </div>

                {/* Horizontal Category Pill Filter Bar */}
                <div className="flex flex-wrap gap-1 p-1 bg-slate-950/80 border border-slate-850 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setPipelineSection("all")}
                    className={`flex-1 min-w-[55px] py-1 px-1.5 text-center rounded-lg text-[9px] font-mono font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                      pipelineSection === "all"
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
                    }`}
                  >
                    <span>All</span>
                    <span className="text-[9px] opacity-60 bg-black/25 px-1 rounded">{countCAll}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPipelineSection("interested")}
                    className={`flex-1 min-w-[75px] py-1 px-1.5 text-center rounded-lg text-[9px] font-mono font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                      pipelineSection === "interested"
                        ? "bg-blue-600 text-white shadow-sm"
                        : "bg-transparent text-blue-400 hover:bg-blue-550/10 hover:text-blue-300"
                    }`}
                  >
                    <span>Interested 👍</span>
                    <span className="text-[9px] bg-black/25 text-white px-1 rounded">{countCInterested}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPipelineSection("converted")}
                    className={`flex-1 min-w-[70px] py-1 px-1.5 text-center rounded-lg text-[9px] font-mono font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                      pipelineSection === "converted"
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "bg-transparent text-emerald-400 hover:bg-emerald-555/10 hover:text-emerald-305"
                    }`}
                  >
                    <span>Closed 🎉</span>
                    <span className="text-[9px] bg-black/25 text-white px-1 rounded">{countCConverted}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPipelineSection("rejected")}
                    className={`flex-1 min-w-[75px] py-1 px-1.5 text-center rounded-lg text-[9px] font-mono font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                      pipelineSection === "rejected"
                        ? "bg-rose-600 text-white shadow-sm"
                        : "bg-transparent text-rose-400 hover:bg-rose-555/10 hover:text-rose-305"
                    }`}
                  >
                    <span>Rejected 👎</span>
                    <span className="text-[9px] bg-black/25 text-white px-1 rounded">{countCRejected}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPipelineSection("standard")}
                    className={`flex-1 min-w-[65px] py-1 px-1.5 text-center rounded-lg text-[9px] font-mono font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                      pipelineSection === "standard"
                        ? "bg-slate-700 text-white shadow-sm"
                        : "bg-transparent text-slate-400 hover:bg-slate-800/20"
                    }`}
                  >
                    <span>Unlisted 💡</span>
                    <span className="text-[9px] bg-black/25 text-white px-1 rounded">{countCStandard}</span>
                  </button>
                </div>

                {contacts.length === 0 ? (
                  <div className="text-center py-12 bg-slate-950/20 rounded-xl border border-dashed border-slate-800">
                    <BookOpen className="w-8 h-8 text-slate-600 mx-auto mb-3 animate-pulse" />
                    <p className="text-xs text-slate-400 font-medium">Your CRM log is empty.</p>
                    <p className="text-[11px] text-slate-500 mt-1 max-w-xs mx-auto">
                      Add a few potential target organizations to dial and organize notes inside follow-up pipelines.
                    </p>
                    <button
                      type="button"
                      onClick={() => setManagerTab("add_contact")}
                      className="mt-4 text-xs font-semibold text-indigo-400 hover:text-indigo-300 hover:underline inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Initialize First Contact
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[350px] overflow-y-auto pr-1">
                    {filteredContacts.map((contact) => {
                      const contactLogs = getContactLogs(contact.id);
                      const contactReminders = getContactReminders(contact.id);
                      return (
                        <div
                          key={contact.id}
                          className="bg-slate-950/40 p-4 border border-slate-850 rounded-xl hover:border-slate-800 transition-all flex flex-col justify-between"
                        >
                          <div className="space-y-2">
                            <div className="flex justify-between items-start gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <h4 className="text-xs font-bold leading-tight text-white flex items-center gap-1 hover:text-indigo-400 cursor-pointer min-w-0" onClick={() => setSelectedContactId(contact.id)}>
                                    <User className="w-3 h-3 text-indigo-400 flex-shrink-0" />
                                    <span className="truncate">{contact.name}</span>
                                  </h4>
                                  {contact.status && (
                                    <span className={`text-[8px] font-mono font-bold leading-none px-1 py-0.5 rounded flex-shrink-0 ${
                                      contact.status === "interested"
                                        ? "bg-blue-500/10 text-blue-300 border border-blue-500/15"
                                        : contact.status === "converted"
                                        ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/15"
                                        : "bg-rose-500/10 text-rose-300 border border-rose-500/15"
                                    }`}>
                                      {contact.status === "interested" ? "Interested" : contact.status === "converted" ? "Closed" : "Rejected"}
                                    </span>
                                  )}
                                </div>
                                {contact.companyName && (
                                  <p className="text-[10px] text-slate-400 font-medium mt-0.5 truncate flex items-center gap-1">
                                    <Building2 className="w-3 h-3 text-slate-600" />
                                    <span>{contact.companyName}</span>
                                  </p>
                                )}
                              </div>
                              <button
                                onClick={() => onDeleteContact(contact.id)}
                                className="text-slate-650 hover:text-red-400 p-1 rounded-md transition-all self-start ml-2"
                                title="Delete contacts"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Info Rows */}
                            <div className="space-y-1 font-mono text-[10px] text-slate-500">
                              {contact.phone && (
                                <p className="flex items-center gap-1.5">
                                  <Phone className="w-3 h-3 text-slate-700" /> {contact.phone}
                                </p>
                              )}
                              {contact.email && (
                                <p className="flex items-center gap-1.5">
                                  <Mail className="w-3 h-3 text-slate-700" /> {contact.email}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="border-t border-slate-850/60 mt-3 pt-3 flex flex-wrap justify-between items-center text-[10px] text-slate-500">
                            <div>
                              <span>Logged dials: </span>
                              <span className="font-mono text-slate-350 font-bold">{contactLogs.length}</span>
                            </div>
                            <div className="flex gap-2.5">
                              {contactReminders.some((r) => !r.completed) && (
                                <span className="text-[9px] text-amber-400 flex items-center gap-1 font-semibold">
                                  <BellRing className="w-2.5 h-2.5" /> Pending follow
                                </span>
                              )}
                              <button
                                onClick={() => setSelectedContactId(contact.id)}
                                className="text-indigo-400 hover:text-indigo-300 font-semibold uppercase tracking-wider text-[9px]"
                              >
                                CRM File →
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              // Specific Contact Profile File page
              (() => {
                const con = contacts.find((c) => c.id === selectedContactId);
                if (!con) return null;
                const associatedLogs = getContactLogs(con.id);
                const associatedReminders = getContactReminders(con.id);

                return (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                      <button
                        onClick={() => setSelectedContactId(null)}
                        className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
                      >
                        ← Back to List
                      </button>
                      <span className="text-[10px] font-mono uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 rounded px-2.5 py-0.5 font-bold">
                        Lead Fact-Sheet
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                      {/* Left Core Profile Data card */}
                      <div className="md:col-span-5 space-y-4">
                        <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 space-y-3">
                          <div>
                            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">LEAD NAME</span>
                            <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                              <User className="w-4 h-4 text-indigo-400" />
                              {con.name}
                            </h4>
                          </div>

                          <div>
                            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">pipeline sector</span>
                            <span className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded mt-0.5 ${
                              con.status === "interested"
                                ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                                : con.status === "converted"
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : con.status === "rejected"
                                ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                : "bg-slate-500/15 text-slate-400 border border-slate-500/20"
                            }`}>
                              {con.status === "interested" ? "👍 [Interested] Pipeline" : con.status === "converted" ? "🎉 [Deal Closed] Pipeline" : con.status === "rejected" ? "👎 [Rejected/Archived] Section" : "💡 [Unsorted Lead] Active List"}
                            </span>
                          </div>

                          {con.companyName && (
                            <div>
                              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">ORGANIZATION</span>
                              <p className="text-xs text-slate-300 font-medium flex items-center gap-1.5">
                                <Building2 className="w-3.5 h-3.5 text-slate-650" />
                                {con.companyName}
                              </p>
                            </div>
                          )}

                          {con.phone && (
                            <div>
                              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">PHONE NUMBER</span>
                              <p className="text-xs text-slate-350 font-medium font-mono flex items-center gap-1.5">
                                <Phone className="w-3.5 h-3.5 text-slate-650" />
                                {con.phone}
                              </p>
                            </div>
                          )}

                          {con.email && (
                            <div>
                              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">EMAIL ADDRESS</span>
                              <p className="text-xs text-slate-350 font-medium font-mono flex items-center gap-1.5 animate-pulse">
                                <Mail className="w-3.5 h-3.5 text-slate-650" />
                                {con.email}
                              </p>
                            </div>
                          )}

                          {con.notes && (
                            <div>
                              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">KEY RESIDUAL NOTES</span>
                              <p className="text-xs text-slate-400 leading-relaxed font-sans pt-1">
                                {con.notes}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Schedule Quick Reminder Form */}
                        <form
                          onSubmit={(e) => handleAddReminderSubmit(e, con.id, con.name)}
                          className="bg-slate-950/50 p-4 border border-slate-850 rounded-xl space-y-3"
                        >
                          <div className="flex justify-between items-center bg-slate-900/50 p-1.5 px-3 rounded-lg border border-slate-850">
                            <h5 className="text-[10px] uppercase font-bold text-amber-400 tracking-wider flex items-center gap-1">
                              <BellRing className="w-3.5 h-3.5" /> Book Follow-up
                            </h5>
                            {rSuccessMsg && (
                              <span className="text-[9px] text-emerald-400 font-semibold animate-pulse">{rSuccessMsg}</span>
                            )}
                          </div>

                          <div>
                            <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Target Action Date</label>
                            <input
                              type="date"
                              value={rDate}
                              required
                              onChange={(e) => setRDate(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 text-xs px-2.5 py-2 rounded-lg text-white font-semibold focus:outline-none focus:border-indigo-500"
                            />
                          </div>

                          <div>
                            <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Pending Reminder notes</label>
                            <input
                              type="text"
                              value={rNotes}
                              required
                              onChange={(e) => setRNotes(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 text-xs px-2.5 py-2 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                              placeholder="Callback after 2:00 PM about proposal details..."
                            />
                          </div>

                          <button
                            type="submit"
                            className="w-full py-1.5 text-center bg-indigo-600/25 hover:bg-indigo-600 text-indigo-300 hover:text-white font-bold text-[10px] uppercase tracking-wider rounded-lg border border-indigo-500/20 hover:border-indigo-600 transition-all active:scale-95 cursor-pointer"
                          >
                            Lock Follow-up Reminder
                          </button>
                        </form>
                      </div>

                      {/* Right Sub-List Logs on this contact */}
                      <div className="md:col-span-7 space-y-4">
                        {/* Pending Follow-up Lists */}
                        <div className="space-y-2">
                          <h5 className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-widest">
                            Pending Scheduled Tasks for {con.name}
                          </h5>
                          {associatedReminders.length === 0 ? (
                            <p className="text-[10px] text-slate-600 italic">No schedules or reminders are pending.</p>
                          ) : (
                            <div className="space-y-2 max-h-[140px] overflow-auto">
                              {associatedReminders.map((rem) => (
                                <div
                                  key={rem.id}
                                  className={`p-2.5 border rounded-lg flex justify-between items-center text-xs ${
                                    rem.completed
                                      ? "bg-slate-950/20 border-slate-900 opacity-45"
                                      : "bg-slate-950/40 border-slate-850"
                                  }`}
                                >
                                  <div className="flex items-start gap-2 max-w-[80%]">
                                    <button
                                      type="button"
                                      onClick={() => onToggleReminder(rem.id)}
                                      className="text-slate-500 hover:text-indigo-400 mt-0.5 flex-shrink-0 cursor-pointer"
                                    >
                                      {rem.completed ? (
                                        <CheckSquare className="w-4 h-4 text-indigo-400" />
                                      ) : (
                                        <Square className="w-4 h-4" />
                                      )}
                                    </button>
                                    <div className="space-y-0.5">
                                      <p className={`text-[11px] font-semibold text-slate-200 leading-normal ${rem.completed ? "line-through" : ""}`}>
                                        {rem.notes}
                                      </p>
                                      <p className="text-[9px] text-indigo-400 font-mono font-bold flex items-center gap-1">
                                        <Calendar className="w-2.5 h-2.5" /> Due: {rem.dueDate}
                                      </p>
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => onDeleteReminder(rem.id)}
                                    className="p-1 text-slate-650 hover:text-red-400 hover:bg-slate-900 rounded transition-all"
                                    title="Delete tasks item"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Dialogue Call History Table list */}
                        <div className="space-y-2">
                          <h5 className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-widest">
                            Phone logs timeline ({associatedLogs.length})
                          </h5>
                          {associatedLogs.length === 0 ? (
                            <p className="text-[10px] text-slate-600 italic">No telemarketing dials have been logged yet.</p>
                          ) : (
                            <div className="space-y-2 max-h-[180px] overflow-auto">
                              {associatedLogs.map((hLog) => (
                                <div
                                  key={hLog.id}
                                  className="p-3 bg-slate-950/45 border border-slate-850 rounded-xl space-y-1 text-xs"
                                >
                                  <div className="flex justify-between items-center text-[10px]">
                                    <span className={`px-2 py-0.5 font-bold uppercase tracking-wider rounded text-[9px] border ${outcomeColors[hLog.outcome]}`}>
                                      {hLog.outcome.toUpperCase().replace("_", " ")}
                                    </span>
                                    <span className="text-slate-550 font-mono">
                                      {new Date(hLog.timestamp).toLocaleString("en-US", {
                                        timeZone: "Africa/Addis_Ababa",
                                        month: "short",
                                        day: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit"
                                      })} EAT
                                    </span>
                                  </div>
                                  {hLog.notes && (
                                    <p className="text-[11px] text-slate-300 leading-relaxed pl-1 italic">
                                      "{hLog.notes}"
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                      </div>
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        )}

        {managerTab === "reminders" && (
          // General reminders list
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest block">
                GENERAL REMINDERS PANEL
              </span>
              <span className="text-[10px] bg-slate-950 px-3 py-1 text-slate-400 rounded-full border border-slate-850">
                Total outstanding: <strong className="text-amber-400">{reminders.filter((r) => !r.completed).length}</strong>
              </span>
            </div>

            {reminders.length === 0 ? (
              <div className="text-center py-12 bg-slate-950/20 rounded-xl border border-dashed border-slate-800">
                <BellRing className="w-8 h-8 text-slate-600 mx-auto mb-3 animate-pulse" />
                <p className="text-xs text-slate-450">Everything caught up!</p>
                <p className="text-[10px] text-slate-550 mt-1">Reminders scheduled on contact profile directories will lock in here.</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {reminders.map((rem) => (
                  <div
                    key={rem.id}
                    className={`p-3.5 border rounded-xl flex justify-between items-center transition-all ${
                      rem.completed
                        ? "bg-slate-950/10 border-slate-900 opacity-45"
                        : "bg-slate-950/40 border-slate-850"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleReminder(rem.id)}
                        className="text-slate-500 hover:text-indigo-400 mt-0.5 flex-shrink-0 cursor-pointer"
                      >
                        {rem.completed ? (
                          <CheckSquare className="w-4.5 h-4.5 text-indigo-400" />
                        ) : (
                          <Square className="w-4.5 h-4.5" />
                        )}
                      </button>

                      <div className="space-y-1 select-text">
                        <span className="text-[10px] bg-slate-850 hover:bg-slate-800 border border-slate-800/80 px-2.5 py-0.5 rounded-full text-slate-300 font-semibold cursor-help" onClick={() => {
                          setManagerTab("contacts");
                          setSelectedContactId(rem.contactId);
                        }}>
                          👤 {rem.contactName}
                        </span>
                        <p className={`text-xs text-slate-200 font-medium leading-relaxed ${rem.completed ? "line-through text-slate-500" : ""}`}>
                          {rem.notes}
                        </p>
                        <p className="text-[9px] text-indigo-405 font-mono font-bold flex items-center gap-1">
                          <Calendar className="w-2.5 h-2.5" /> Scheduled action: {rem.dueDate}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => onDeleteReminder(rem.id)}
                      className="p-1.5 text-slate-650 hover:text-red-400 hover:bg-slate-900 rounded-lg transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {managerTab === "add_contact" && (
          // Add Contact Form Segment
          <form onSubmit={handleAddContactSubmit} className="space-y-4 max-w-xl mx-auto">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-1">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                ADD POTENTIAL TARGET ACCOUNT
              </span>
              {contactSuccessMsg && (
                <span className="text-xs text-emerald-400 font-medium flex items-center gap-1 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/10 animate-pulse">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {contactSuccessMsg}
                </span>
              )}
              {contactErrorMsg && (
                <span className="text-xs text-rose-400 font-medium flex items-center gap-1 bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/10 animate-pulse">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500" /> {contactErrorMsg}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-350 mb-1.5">Direct Name / Buyer *</label>
                <input
                  type="text"
                  required
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 focus:outline-none text-xs rounded-xl px-3.5 py-3 text-white transition-all"
                  placeholder="e.g. John Doe"
                  id="crm-add-name"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-350 mb-1.5">Company Name</label>
                <input
                  type="text"
                  value={cCompany}
                  onChange={(e) => setCCompany(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 focus:outline-none text-xs rounded-xl px-3.5 py-3 text-white transition-all"
                  placeholder="e.g. Skyline Real Estate"
                  id="crm-add-company"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-350 mb-1.5 flex justify-between">
                  <span>Phone Number (Dial String)</span>
                  {duplicateOwner && (
                    <span className="text-[10px] text-amber-400 font-bold animate-pulse">⚠️ Matches: {duplicateOwner}</span>
                  )}
                </label>
                <input
                  type="tel"
                  value={cPhone}
                  onChange={(e) => {
                    setCPhone(e.target.value);
                    setContactErrorMsg("");
                  }}
                  className={`w-full bg-slate-950 border focus:outline-none text-xs rounded-xl px-3.5 py-3 text-white transition-all font-mono ${
                    duplicateOwner ? "border-amber-500/50 focus:border-amber-400" : "border-slate-850 focus:border-indigo-500"
                  }`}
                  placeholder="e.g. +1 (555) 304-4592"
                  id="crm-add-phone"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-350 mb-1.5">Email address</label>
                <input
                  type="email"
                  value={cMail}
                  onChange={(e) => setCMail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 focus:outline-none text-xs rounded-xl px-3.5 py-3 text-white transition-all font-mono"
                  placeholder="e.g. buyer@skyline.re"
                  id="crm-add-email"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-350 mb-1.5">Prospect Pain points / Background</label>
              <textarea
                value={cNotes}
                onChange={(e) => setCNotes(e.target.value)}
                rows={3}
                className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 focus:outline-none text-xs rounded-xl px-3.5 py-3 text-white transition-all"
                placeholder="Requested design optimization services. Uses competitor XYZ CRM. Set next week schedule targets..."
                id="crm-add-notes"
              />
            </div>

            <button
              type="submit"
              id="crm-save-lead-btn"
              className="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-3.5 rounded-xl border border-indigo-500/10 shadow-lg shadow-indigo-600/15 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageSquareDiff className="w-4 h-4" /> Save prospect to active dialer stream
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
