import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Check,
  CheckCheck,
  Clock,
  Sparkles,
  Megaphone,
  Ticket,
  Users,
  Building2,
  ArrowUpRight,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { EmptyState } from "../components/ui/EmptyState";
import { formatEventDate, formatEventTime } from "../lib/dateUtils";

const TYPE_META = {
  deadline: {
    icon: Clock,
    label: "Deadline",
    badge: "bg-[var(--amber-soft)] text-[var(--amber-ink)] border-[var(--amber)]/30",
    iconBox: "bg-[var(--amber-soft)] text-[var(--amber-ink)] border-[var(--amber)]/30",
  },
  announcement: {
    icon: Megaphone,
    label: "Announcement",
    badge: "bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)]",
    iconBox: "bg-[var(--accent-soft)] text-[var(--accent-highlight)] border-[var(--accent-soft-border)]",
  },
  registration: {
    icon: Ticket,
    label: "Event Pass",
    badge: "bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border-[var(--emerald)]/30",
    iconBox: "bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border-[var(--emerald)]/30",
  },
  membership: {
    icon: Users,
    label: "Membership",
    badge: "bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border-[var(--emerald)]/30",
    iconBox: "bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border-[var(--emerald)]/30",
  },
  club: {
    icon: Building2,
    label: "Club Update",
    badge: "bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)]",
    iconBox: "bg-[var(--accent-soft)] text-[var(--accent-highlight)] border-[var(--accent-soft-border)]",
  },
  match: {
    icon: Sparkles,
    label: "Match",
    badge: "bg-[var(--badge-beta-bg)] text-[var(--badge-beta-ink)] border-[var(--accent-soft-border)]",
    iconBox: "bg-[var(--badge-beta-bg)] text-[var(--badge-beta-ink)] border-[var(--accent-soft-border)]",
  },
  system: {
    icon: Bell,
    label: "Campus",
    badge: "bg-[var(--surface-soft)] text-[var(--ink-muted)] border-[var(--border)]",
    iconBox: "bg-[var(--surface-soft)] text-[var(--ink-muted)] border-[var(--border)]",
  },
};

function formatRelativeTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatEventDate(iso);
}

function getDayGroup(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Earlier";
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfItem = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOfToday - startOfItem) / 86400000);
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return "Earlier";
}

export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");

  const list = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === "unread") return !n.read;
      if (filter === "events") return n.type === "registration" || n.type === "deadline";
      if (filter === "clubs") return n.type === "club" || n.type === "membership" || n.type === "announcement";
      return true;
    });
  }, [notifications, filter]);

  const grouped = useMemo(() => {
    const groups = { Today: [], Yesterday: [], Earlier: [] };
    for (const item of list) {
      groups[getDayGroup(item.createdAt)].push(item);
    }
    return Object.entries(groups).filter(([, items]) => items.length > 0);
  }, [list]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16">
      <div className="editorial-card p-5 sm:p-6 bg-[var(--bg-elevated)] mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="stamp-badge bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)] mb-2">
              Campus Inbox
            </span>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink-heading)]">
              Notifications{" "}
              <span className="text-base font-sans font-semibold text-[var(--ink-muted)] align-middle ml-1">
                {unreadCount > 0 ? `(${unreadCount} unread)` : "· All caught up"}
              </span>
            </h1>
          </div>

          <button
            type="button"
            disabled={unreadCount === 0}
            onClick={markAllNotificationsRead}
            className="editorial-btn rounded-full bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border-[var(--emerald)]/30 px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed self-start sm:self-auto"
          >
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        </div>

        <div className="mt-5 pt-4 border-t border-[var(--border)] flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: `All (${notifications.length})` },
            { id: "unread", label: `Unread (${unreadCount})` },
            { id: "events", label: "Events & Passes" },
            { id: "clubs", label: "Clubs & Bulletins" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                filter === f.id
                  ? "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
                  : "bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState
          title={notifications.length === 0 ? "No notifications yet" : "All caught up!"}
          description={
            notifications.length === 0
              ? "Event registrations, club approvals, and announcements will appear here."
              : "No notifications match this filter right now."
          }
          actionLabel={filter === "all" ? "Explore Events" : "View all notifications"}
          onAction={() => (filter === "all" ? navigate("/events") : setFilter("all"))}
        />
      ) : (
        <div className="space-y-6">
          {grouped.map(([dayLabel, items]) => (
            <section key={dayLabel} className="space-y-2.5">
              <div className="px-1 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                {dayLabel}
              </div>

              <div className="space-y-2.5">
                {items.map((n) => {
                  const meta = TYPE_META[n.type] || TYPE_META.system;
                  const Icon = meta.icon;
                  return (
                    <div
                      key={n._id}
                      onClick={() => {
                        if (!n.read) markNotificationRead(n._id);
                        if (n.link && n.link !== "/notifications") navigate(n.link);
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          if (!n.read) markNotificationRead(n._id);
                          if (n.link && n.link !== "/notifications") navigate(n.link);
                        }
                      }}
                      className={`group relative w-full text-left editorial-card p-4 sm:p-5 flex items-start gap-3.5 sm:gap-4 cursor-pointer transition-all hover:-translate-y-0.5 ${
                        !n.read
                          ? "bg-[var(--surface)] border-[var(--accent-soft-border)] shadow-xs"
                          : "bg-[var(--surface)]/80 opacity-85 hover:opacity-100"
                      }`}
                    >
                      {!n.read && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-3.5 bottom-3.5 w-[3px] rounded-full bg-[var(--accent)]"
                        />
                      )}

                      <div
                        className={`w-10 h-10 rounded-xl shrink-0 border flex items-center justify-center ${
                          !n.read
                            ? "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
                            : meta.iconBox
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${meta.badge}`}
                            >
                              {meta.label}
                            </span>
                            {!n.read && (
                              <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[var(--accent-highlight)]">
                                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                                New
                              </span>
                            )}
                          </div>
                          <span
                            className="text-[11px] font-medium text-[var(--ink-muted)]"
                            title={`${formatEventDate(n.createdAt)} · ${formatEventTime(n.createdAt)}`}
                          >
                            {formatRelativeTime(n.createdAt)} · {formatEventTime(n.createdAt)}
                          </span>
                        </div>

                        <div className="font-display font-bold text-[15px] text-[var(--ink-heading)] leading-snug">
                          {n.title}
                        </div>
                        <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1 leading-relaxed">
                          {n.message}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 self-center">
                        {!n.read && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              markNotificationRead(n._id);
                            }}
                            title="Mark as read"
                            aria-label="Mark notification as read"
                            className="p-2 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] text-[var(--ink-muted)] hover:text-[var(--emerald-ink)] hover:border-[var(--emerald)]/40 cursor-pointer transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {n.link && n.link !== "/notifications" && (
                          <ArrowUpRight className="w-4 h-4 text-[var(--ink-muted)] group-hover:text-[var(--accent-highlight)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
