import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Send, Sparkles, ArrowUpRight, Check, Plus, Ticket, Calendar, MapPin } from "lucide-react";
import { api } from "../../lib/api";
import { useApp } from "../../context/AppContext";
import { extractId, formatEventDate } from "../../lib/dateUtils";

const SUGGESTIONS = [
  "I love art, painting & photography",
  "Free events this week",
  "MUN, debate & poetry clubs",
  "Music, dance & theatre auditions",
];

function StreamingText({ text }) {
  const [shown, setShown] = useState("");
  useEffect(() => {
    if (!text) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(text);
      return;
    }
    let idx = 0;
    setShown("");
    const interval = setInterval(() => {
      idx += 3;
      setShown(text.slice(0, idx));
      if (idx >= text.length) clearInterval(interval);
    }, 14);
    return () => clearInterval(interval);
  }, [text]);
  return <span>{shown}</span>;
}

export default function AiAssistantPanel({
  initialQuery = "",
  compact = false,
}) {
  const {
    user,
    approvedClubs,
    publishedEvents,
    memberships,
    registrations,
    openJoinClubModal,
    leaveOrWithdrawClub,
    toggleRegister,
  } = useApp();
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "msg_welcome",
      role: "assistant",
      text: "Hello! Ask me about SGT University clubs, upcoming workshops, auditions, or tell me what you're interested in.",
      clubs: [],
      events: [],
      animate: false,
    },
  ]);
  const endRef = useRef(null);

  const sendQuery = (queryText) => {
    const clean = queryText.trim();
    if (!clean) return;
    const userMsg = {
      id: `u_${Date.now()}`,
      role: "user",
      text: clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setThinking(true);

    setTimeout(() => {
      const res = api.queryAssistant(clean, {
        clubs: approvedClubs,
        events: publishedEvents,
        userInterests: user.interests || [],
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: "assistant",
          text: res.summary,
          clubs: res.clubs,
          events: res.events,
          animate: true,
        },
      ]);
      setThinking(false);
    }, 350);
  };

  useEffect(() => {
    if (initialQuery) {
      sendQuery(initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-wrap gap-1.5 pb-3 border-b border-[var(--border)]">
        {SUGGESTIONS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => sendQuery(chip)}
            className="rounded-full border border-[var(--border)] bg-[var(--surface-soft)] hover:border-[var(--accent)] hover:text-[var(--ink-heading)] px-3 py-1 text-xs font-medium text-[var(--ink-muted)] transition-colors cursor-pointer"
          >
            {chip}
          </button>
        ))}
      </div>

      <div
        className={`flex-1 overflow-y-auto py-4 space-y-4 pr-1 ${
          compact ? "max-h-[340px]" : "min-h-[380px] max-h-[520px]"
        }`}
      >
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${
              m.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`max-w-[92%] rounded-2xl border px-4 py-3 text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] shadow-xs"
                  : "bg-[var(--surface-soft)] text-[var(--ink)] border-[var(--border)]"
              }`}
            >
              {m.role === "assistant" && (
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--accent-highlight)] mb-1">
                  <Sparkles className="w-3.5 h-3.5" /> ClubSync Assistant
                </div>
              )}
              <p>
                {m.animate ? <StreamingText text={m.text} /> : m.text}
              </p>

              {m.clubs && m.clubs.length > 0 && (
                <div className="mt-3 space-y-2">
                  <div className="text-[11px] font-semibold text-[var(--ink-muted)]">
                    Matching SGT clubs
                  </div>
                  <div className={`grid gap-2 ${compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}>
                    {m.clubs.map((club) => {
                      const mem = memberships.find((item) => extractId(item.clubId) === club._id);
                      const status = mem?.status;
                      return (
                        <div
                          key={club._id}
                          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <Link
                              to={`/clubs/${club.slug}`}
                              className="font-display font-bold text-xs text-[var(--ink)] hover:text-[var(--accent-highlight)] flex items-center gap-1 truncate"
                            >
                              {club.name} <ArrowUpRight className="w-3 h-3 shrink-0" />
                            </Link>
                            <div className="text-[11px] text-[var(--ink-muted)] truncate">
                              {club.meetingSpot}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if (status === "active" || status === "pending") {
                                leaveOrWithdrawClub(club._id);
                              } else {
                                openJoinClubModal(club);
                              }
                            }}
                            className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
                              status === "active"
                                ? "bg-[var(--emerald)] text-white border-[var(--emerald)]"
                                : status === "pending"
                                ? "bg-[var(--amber-soft)] text-[var(--amber-ink)] border-[var(--amber)]/30"
                                : "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
                            }`}
                          >
                            {status === "active" ? (
                              <Check className="w-3 h-3" />
                            ) : (
                              <Plus className="w-3 h-3" />
                            )}
                            {status === "active"
                              ? "Joined"
                              : status === "pending"
                              ? "Pending"
                              : "Join"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {m.events && m.events.length > 0 && (
                <div className="mt-3 space-y-2">
                  <div className="text-[11px] font-semibold text-[var(--ink-muted)]">
                    Upcoming events
                  </div>
                  <div className={`grid gap-2 ${compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}>
                    {m.events.map((evt) => {
                      const reg = registrations.some(
                        (r) => extractId(r.eventId) === evt._id && r.status !== "cancelled"
                      );
                      return (
                        <div
                          key={evt._id}
                          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <Link
                              to={`/events/${evt.slug}`}
                              className="font-display font-bold text-xs text-[var(--ink)] hover:text-[var(--accent-highlight)] block truncate"
                            >
                              {evt.title}
                            </Link>
                            <div className="text-[11px] text-[var(--ink-muted)] flex items-center gap-2 mt-0.5">
                              <span className="inline-flex items-center gap-0.5">
                                <Calendar className="w-3 h-3" /> {formatEventDate(evt.startDate)}
                              </span>
                              <span className="inline-flex items-center gap-0.5 truncate">
                                <MapPin className="w-3 h-3" /> {evt.venue.split(",")[0]}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleRegister(evt._id)}
                            className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
                              reg
                                ? "bg-[var(--emerald)] text-white border-[var(--emerald)]"
                                : "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
                            }`}
                          >
                            {reg ? <Check className="w-3 h-3" /> : <Ticket className="w-3 h-3" />}
                            {reg ? "Registered" : "RSVP"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {thinking && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-muted)]">
            <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-ping" />
            Searching SGT clubs &amp; events...
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuery(input);
        }}
        className="pt-3 border-t border-[var(--border)] flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='Try: "I like design, what can I join?"'
          aria-label="Ask ClubSync AI Assistant"
          className="flex-1 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
        />
        <button
          type="submit"
          aria-label="Send message"
          className="editorial-btn rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Ask</span>
        </button>
      </form>
    </div>
  );
}
