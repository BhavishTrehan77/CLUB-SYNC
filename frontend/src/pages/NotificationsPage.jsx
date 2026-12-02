import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck, Clock, Sparkles, Megaphone, Ticket } from "lucide-react";
import { useApp } from "../context/AppContext";
import { EmptyState } from "../components/ui/EmptyState";
import { formatEventDate, formatEventTime } from "../lib/dateUtils";

const TYPE_ICON = {
  deadline: Clock,
  announcement: Megaphone,
  registration: Ticket,
  match: Sparkles,
  system: Bell,
};

export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");

  const list =
    filter === "unread"
      ? notifications.filter((n) => !n.read)
      : notifications;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="stamp-badge bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)] mb-2">
            Campus Inbox
          </span>
          <h1 className="font-editorial text-4xl font-semibold tracking-tight text-[var(--ink-heading)]">
            Notifications ({unreadCount} unread)
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-full overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
            {["all", "unread"].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3.5 py-1.5 text-xs font-semibold capitalize cursor-pointer transition-colors ${
                  filter === f
                    ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="editorial-btn rounded-full bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border-[var(--emerald)]/30 px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState
          title="All caught up!"
          description="No unread notifications left in your SGT Campus inbox."
          actionLabel="View all notifications"
          onAction={() => setFilter("all")}
        />
      ) : (
        <div className="space-y-3">
          {list.map((n) => {
            const Icon = TYPE_ICON[n.type] || Bell;
            return (
              <button
                key={n._id}
                type="button"
                onClick={() => {
                  markNotificationRead(n._id);
                  if (n.link) navigate(n.link);
                }}
                className={`w-full text-left editorial-card p-4 sm:p-5 flex items-start gap-4 cursor-pointer transition-transform hover:-translate-y-0.5 ${
                  !n.read ? "bg-[var(--surface)] border-[var(--accent-soft-border)]" : "bg-[var(--surface)] opacity-80"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl shrink-0 border flex items-center justify-center ${
                    !n.read
                      ? "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
                      : "bg-[var(--surface-soft)] text-[var(--ink-muted)] border-[var(--border)]"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-semibold text-[var(--accent-highlight)] capitalize">
                      {n.type} {!n.read && "· New"}
                    </span>
                    <span className="text-xs text-[var(--ink-muted)]">
                      {formatEventDate(n.createdAt)} · {formatEventTime(n.createdAt)}
                    </span>
                  </div>
                  <div className="font-display font-bold text-base text-[var(--ink-heading)]">
                    {n.title}
                  </div>
                  <p className="text-sm text-[var(--ink-muted)] mt-0.5">{n.message}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
