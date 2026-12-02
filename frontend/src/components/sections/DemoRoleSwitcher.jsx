import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { GraduationCap, Wrench, ShieldAlert, ChevronUp, ChevronDown } from "lucide-react";
import { useApp } from "../../context/AppContext";

const ROLES = [
  { id: "student", label: "Student", route: "/home", icon: GraduationCap },
  { id: "club_admin", label: "Club Admin", route: "/club-admin", icon: Wrench },
  { id: "super_admin", label: "Super Admin", route: "/super-admin", icon: ShieldAlert },
];

export default function DemoRoleSwitcher() {
  const { user, switchRole } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [expanded, setExpanded] = useState(false);

  const isPublic =
    location.pathname === "/" ||
    location.pathname === "/auth" ||
    location.pathname.startsWith("/forgot-password") ||
    location.pathname.startsWith("/reset-password");

  const active = ROLES.find((r) => r.id === user.role) || ROLES[0];
  const ActiveIcon = active.icon;

  return (
    <div
      className={`fixed bottom-16 lg:bottom-5 z-[60] ${
        isPublic ? "left-4 lg:left-6" : "left-4 lg:left-[248px]"
      }`}
    >
      {expanded && (
        <div className="mb-2 editorial-card p-2 w-52 space-y-1">
          <div className="px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-muted)] border-b border-[var(--border)]">
            Preview Role View
          </div>
          {ROLES.map((r) => {
            const Icon = r.icon;
            const isCurrent = user.role === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  switchRole(r.id);
                  setExpanded(false);
                  navigate(r.route);
                }}
                className={`w-full px-2.5 py-2 rounded-xl text-left text-xs font-semibold flex items-center justify-between border cursor-pointer transition-colors ${
                  isCurrent
                    ? "bg-[var(--accent-soft)] text-[var(--ink-heading)] border-[var(--accent-soft-border)]"
                    : "border-transparent text-[var(--ink)] hover:border-[var(--border)] hover:bg-[var(--surface-soft)]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-3.5 h-3.5 text-[var(--accent-highlight)]" />
                  {r.label}
                </span>
                {isCurrent && (
                  <span className="text-[10px] font-bold text-[var(--accent-highlight)]">
                    Active
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        aria-expanded={expanded}
        className="editorial-btn bg-[var(--surface)] text-[var(--ink)] px-3.5 py-2 flex items-center gap-2 text-xs font-semibold cursor-pointer"
      >
        <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
        <ActiveIcon className="w-3.5 h-3.5 text-[var(--accent-highlight)]" />
        <span>Demo: {active.label}</span>
        {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}
