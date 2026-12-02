import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, Wrench, ShieldAlert, ChevronUp, ChevronDown } from "lucide-react";
import { useApp } from "../../context/AppContext";

const ROLES = [
  { id: "student", label: "Student", route: "/home", icon: GraduationCap, accent: "#F4F4F5", dot: "#111827" },
  { id: "club_admin", label: "Club Admin", route: "/club-admin", icon: Wrench, accent: "#F0FDFA", dot: "#0D9488" },
  { id: "super_admin", label: "Super Admin", route: "/super-admin", icon: ShieldAlert, accent: "#FFF1F2", dot: "#F43F5E" },
];

export default function DemoRoleSwitcher() {
  const { user, switchRole } = useApp();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  const active = ROLES.find((r) => r.id === user.role) || ROLES[0];
  const ActiveIcon = active.icon;

  return (
    <div className="fixed bottom-16 md:bottom-5 left-4 z-[70]">
      {expanded && (
        <div className="mb-2 zine-card p-2 w-52 space-y-1">
          <div className="px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-muted)] border-b border-[var(--border)]">
            Instant Demo Role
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
                style={isCurrent ? { backgroundColor: r.accent, color: "#111827" } : undefined}
                className={`w-full px-2.5 py-2 rounded-xl text-left text-xs font-semibold flex items-center justify-between border cursor-pointer transition-colors ${
                  isCurrent
                    ? "border-[var(--border)]"
                    : "border-transparent hover:border-[var(--border)] hover:bg-[var(--surface-alt)]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-3.5 h-3.5" style={{ color: r.dot }} />
                  {r.label}
                </span>
                {isCurrent && (
                  <span className="text-[10px] font-semibold text-[#111827]">Active</span>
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
        className="zine-btn bg-[var(--surface)] text-[var(--ink)] px-3.5 py-2 flex items-center gap-2 text-xs font-semibold cursor-pointer"
      >
        <span
          style={{ backgroundColor: active.dot }}
          className="w-2.5 h-2.5 rounded-full"
        />
        <ActiveIcon className="w-3.5 h-3.5" />
        <span>Demo: {active.label}</span>
        {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}
