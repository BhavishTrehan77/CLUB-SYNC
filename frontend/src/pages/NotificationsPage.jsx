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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="stamp-badge bg-[#FFF1F2] text-[#F43F5E] border-[#FECDD3] mb-2">
            Campus Inbox
          </span>
          <h1 className="font-display text-4xl font-extrabold tracking-tight">
            Notifications ({unreadCount} unread)
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
            {["all", "unread"].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3.5 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
                  filter === f ? "bg-[#111827] text-white" : ""
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="zine-btn bg-[#ECFDF5] text-[#047857] border-[#A7F3D0] px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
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
                className={`w-full text-left zine-card p-4 sm:p-5 flex items-start gap-4 cursor-pointer transition-transform hover:-translate-y-0.5 ${
                  !n.read ? "bg-[#F4F4F5]/60 dark:bg-[#1A1A1F]" : "bg-[var(--surface)] opacity-85"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl shrink-0 border border-[var(--border)] flex items-center justify-center ${
                    !n.read
                      ? "bg-[#F43F5E] text-white border-[#F43F5E]"
                      : "bg-[var(--surface-alt)] text-[var(--ink)]"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-semibold text-[#F43F5E] capitalize">
                      {n.type} {!n.read && "· New"}
                    </span>
                    <span className="text-xs text-[var(--ink-muted)]">
                      {formatEventDate(n.createdAt)} · {formatEventTime(n.createdAt)}
                    </span>
                  </div>
                  <div className="font-display font-bold text-base">{n.title}</div>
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
