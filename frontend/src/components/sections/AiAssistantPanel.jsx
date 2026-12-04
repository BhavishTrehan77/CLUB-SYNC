import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Send,
  Sparkles,
  ArrowUpRight,
  Check,
  Plus,
  Ticket,
  Calendar,
  MapPin,
  FileText,
  Wrench,
} from "lucide-react";
import { api } from "../../lib/api";
import { useApp } from "../../context/AppContext";
import { extractId, formatEventDate } from "../../lib/dateUtils";

const SUGGESTIONS = [
  "I love art, painting & photography",
  "Free events this week",
  "MUN, debate & poetry clubs",
  "Show my registered events",
];

const TOOL_LABELS = {
  searchClubs: "Searched Clubs",
  getClubDetails: "Club Details",
  searchEvents: "Searched Events",
  getEventDetails: "Event Details",
  getUpcomingEvents: "Upcoming Events",
  getMyRegistrations: "My Registrations",
  getMyMemberships: "My Memberships",
  registerForEvent: "Registered Event",
  cancelRegistration: "Cancelled Registration",
  searchKnowledgeBase: "PDF Knowledge Base",
};

function renderInlineMarkdown(line) {
  const segments = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return segments.map((seg, i) => {
    if (seg.startsWith("**") && seg.endsWith("**") && seg.length > 4) {
      return (
        <strong key={i} className="font-semibold text-[var(--ink-heading)]">
          {seg.slice(2, -2)}
        </strong>
      );
    }
    if (seg.startsWith("`") && seg.endsWith("`") && seg.length > 2) {
      return (
        <code
          key={i}
          className="px-1 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[12px]"
        >
          {seg.slice(1, -1)}
        </code>
      );
    }
    return seg;
  });
}

function FormattedMessageText({ text }) {
  if (!text) return null;
  const lines = String(text).split(/\r?\n/);
  return (
    <div className="space-y-1.5">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;
        const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--accent-highlight)] shrink-0" />
              <span>{renderInlineMarkdown(bulletMatch[1])}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInlineMarkdown(line)}</p>;
      })}
    </div>
  );
}

function StreamingText({ text }) {
  const [shown, setShown] = useState("");
  useEffect(() => {
    if (!text) {
      setShown("");
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(text);
      return;
    }
    let idx = 0;
    setShown("");
    const interval = setInterval(() => {
      idx += 6;
      setShown(text.slice(0, idx));
      if (idx >= text.length) clearInterval(interval);
    }, 12);
    return () => clearInterval(interval);
  }, [text]);
  return <FormattedMessageText text={shown} />;
}

export default function AiAssistantPanel({
  initialQuery = "",
  compact = false,
  mode = "campus",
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
    refreshData,
  } = useApp();

  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [aiStatus, setAiStatus] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: "msg_welcome",
      role: "assistant",
      text: "Hello! Ask me about SGT University clubs, upcoming workshops, auditions, your registrations, or uploaded campus documents.",
      clubs: [],
      events: [],
      toolsUsed: [],
      ragSources: [],
      animate: false,
    },
  ]);

  const endRef = useRef(null);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;
  const lastAutoQueryRef = useRef("");

  useEffect(() => {
    api
      .getAiStatus()
      .then((status) => setAiStatus(status))
      .catch(() => setAiStatus(null));
  }, []);

  const sendQuery = useCallback(
    async (queryText) => {
      const clean = (queryText || "").trim();
      if (!clean || thinking) return;

      const userMsg = {
        id: `u_${Date.now()}`,
        role: "user",
        text: clean,
      };

      const history = messagesRef.current
        .filter((m) => m.id !== "msg_welcome" && (m.role === "user" || m.role === "assistant"))
        .slice(-8)
        .map((m) => ({ role: m.role, text: m.text }));

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setThinking(true);

      try {
        if (mode === "rag") {
          const answerText = await api.askRagAI({ query: clean, advanced: true });
          setMessages((prev) => [
            ...prev,
            {
              id: `a_${Date.now()}`,
              role: "assistant",
              text: answerText,
              clubs: [],
              events: [],
              toolsUsed: ["searchKnowledgeBase"],
              ragSources: [],
              animate: true,
            },
          ]);
        } else {
          const res = await api.askCampusAI({ query: clean, history });
          const toolsUsed = Array.isArray(res?.toolsUsed) ? res.toolsUsed : [];

          if (
            toolsUsed.includes("registerForEvent") ||
            toolsUsed.includes("cancelRegistration")
          ) {
            refreshData().catch(() => {});
          }

          setMessages((prev) => [
            ...prev,
            {
              id: `a_${Date.now()}`,
              role: "assistant",
              text: res?.reply || "Here is what I found.",
              clubs: Array.isArray(res?.clubs) ? res.clubs : [],
              events: Array.isArray(res?.events) ? res.events : [],
              toolsUsed,
              ragSources: Array.isArray(res?.ragSources) ? res.ragSources : [],
              responseMode: res?.mode || "gemini",
              animate: true,
            },
          ]);
        }
      } catch (err) {
        const fallback = api.queryAssistant(clean, {
          clubs: approvedClubs,
          events: publishedEvents,
          userInterests: user.interests || [],
        });
        const errMsg = err instanceof Error ? err.message : "";
        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: "assistant",
            text:
              mode === "rag"
                ? errMsg || "Could not query the campus knowledge base right now. Please try again."
                : fallback.summary,
            clubs: mode === "rag" ? [] : fallback.clubs,
            events: mode === "rag" ? [] : fallback.events,
            toolsUsed: [],
            ragSources: [],
            responseMode: "fallback_error",
            animate: true,
          },
        ]);
      } finally {
        setThinking(false);
      }
    },
    [thinking, mode, approvedClubs, publishedEvents, user.interests, refreshData]
  );

  useEffect(() => {
    if (initialQuery && initialQuery !== lastAutoQueryRef.current) {
      lastAutoQueryRef.current = initialQuery;
      sendQuery(initialQuery);
    }
  }, [initialQuery, sendQuery]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={thinking}
              onClick={() => sendQuery(chip)}
              className="rounded-full border border-[var(--border)] bg-[var(--surface-soft)] hover:border-[var(--accent)] hover:text-[var(--ink-heading)] px-3 py-1 text-xs font-medium text-[var(--ink-muted)] transition-colors cursor-pointer disabled:opacity-60"
            >
              {chip}
            </button>
          ))}
        </div>

        {aiStatus && (
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold shrink-0 ${
              aiStatus.geminiConfigured
                ? "bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border-[var(--emerald)]/30"
                : "bg-[var(--amber-soft)] text-[var(--amber-ink)] border-[var(--amber)]/30"
            }`}
            title={
              aiStatus.geminiConfigured
                ? `Connected to ${aiStatus.model}`
                : "Add GEMINI_API_KEY in backend/.env for live Gemini reasoning"
            }
          >
            {aiStatus.geminiConfigured
              ? `${aiStatus.model} · Live`
              : "Fallback · Set GEMINI_API_KEY"}
          </span>
        )}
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
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[var(--accent-highlight)] mb-1">
                  <Sparkles className="w-3.5 h-3.5" /> ClubSync Assistant
                  {(m.responseMode === "fallback_no_api_key" ||
                    m.responseMode === "fallback_error") && (
                    <span className="ml-1 rounded-full bg-[var(--amber-soft)] text-[var(--amber-ink)] px-2 py-0.5 text-[10px]">
                      Smart Search Fallback
                    </span>
                  )}
                </div>
              )}

              <div>
                {m.animate ? (
                  <StreamingText text={m.text} />
                ) : (
                  <FormattedMessageText text={m.text} />
                )}
              </div>

              {(m.toolsUsed?.length > 0 || m.ragSources?.length > 0) && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {m.toolsUsed?.map((tool) => (
                    <span
                      key={tool}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-muted)]"
                    >
                      <Wrench className="w-2.5 h-2.5" />
                      {TOOL_LABELS[tool] || tool}
                    </span>
                  ))}
                  {m.ragSources?.map((src) => (
                    <span
                      key={src}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-heading)]"
                    >
                      <FileText className="w-2.5 h-2.5" />
                      {src}
                    </span>
                  ))}
                </div>
              )}

              {m.clubs && m.clubs.length > 0 && (
                <div className="mt-3 space-y-2">
                  <div className="text-[11px] font-semibold text-[var(--ink-muted)]">
                    Matching SGT clubs
                  </div>
                  <div
                    className={`grid gap-2 ${
                      compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
                    }`}
                  >
                    {m.clubs.map((club) => {
                      const mem = memberships.find(
                        (item) => extractId(item.clubId) === club._id
                      );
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
                              {club.meetingSpot || club.specialty || club.category}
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
                  <div
                    className={`grid gap-2 ${
                      compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
                    }`}
                  >
                    {m.events.map((evt) => {
                      const reg = registrations.some(
                        (r) =>
                          extractId(r.eventId) === evt._id && r.status !== "cancelled"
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
                                <Calendar className="w-3 h-3" />{" "}
                                {formatEventDate(evt.startDate)}
                              </span>
                              <span className="inline-flex items-center gap-0.5 truncate">
                                <MapPin className="w-3 h-3" />{" "}
                                {(evt.venue || "Campus").split(",")[0]}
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
                            {reg ? (
                              <Check className="w-3 h-3" />
                            ) : (
                              <Ticket className="w-3 h-3" />
                            )}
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
            Thinking &amp; running campus tools...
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
          disabled={thinking}
          placeholder='Try: "Which dance clubs are recruiting?" or "Register me for..."'
          aria-label="Ask ClubSync AI Assistant"
          className="flex-1 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={thinking || !input.trim()}
          aria-label="Send message"
          className="editorial-btn rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Ask</span>
        </button>
      </form>
    </div>
  );
}
