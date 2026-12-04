import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  Compass,
  Calendar,
  Users,
  Bookmark,
  Sparkles,
  ChevronRight,
  LayoutDashboard,
  CalendarPlus,
  ShieldCheck,
  LogOut,
  LogIn,
  X,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { ClubSyncLogo } from "../ui/ClubSyncLogo";

const NAV_ITEMS = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/discover", label: "Discover", icon: Compass },
  { to: "/events", label: "Events", icon: Calendar },
  { to: "/clubs", label: "Clubs", icon: Users },
  { to: "/my-space", label: "My Space", icon: Bookmark },
  { to: "/ai", label: "AI Assistant", icon: Sparkles, beta: true },
];

export default function Sidebar({ mobileOpen = false, onCloseMobile }) {
  const { user, isAuthenticated, logout, unreadCount } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (to) => {
    if (to === "/home") return location.pathname === "/home";
    if (to === "/club-admin?tab=events") {
      return location.pathname === "/club-admin" && location.search.includes("tab=events");
    }
    if (to === "/club-admin") {
      return location.pathname === "/club-admin" && !location.search.includes("tab=events");
    }
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  const roleItems = [];
  if (user.role === "club_admin" || user.role === "super_admin") {
    roleItems.push({ to: "/club-admin", label: "Club Studio", icon: LayoutDashboard });
    roleItems.push({ to: "/club-admin?tab=events", label: "Create Event", icon: CalendarPlus });
  }
  if (user.role === "super_admin") {
    roleItems.push({ to: "/super-admin", label: "DSW Admin", icon: ShieldCheck });
  }

  const sidebarBody = (
    <div className="flex flex-col h-full justify-between px-4 py-5 bg-[var(--sidebar-bg)] border-r border-[var(--border)] select-none">
      {/* Top Brand + Nav */}
      <div>
        <div className="flex items-center justify-between px-2 mb-7">
          <Link
            to="/home"
            onClick={onCloseMobile}
            className="flex items-center gap-3 group"
          >
            <ClubSyncLogo
              size={34}
              className="shrink-0 transition-transform duration-300 group-hover:scale-105"
            />
            <div className="leading-tight">
              <div className="font-display font-extrabold text-[17px] tracking-tight text-[var(--ink-heading)]">
                ClubSync
              </div>
              <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                SGT University
              </div>
            </div>
          </Link>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="lg:hidden p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <nav aria-label="Main navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                aria-current={active ? "page" : undefined}
                className={`relative flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all duration-200 ${
                  active
                    ? "bg-[var(--accent-soft)] text-[var(--ink-heading)] shadow-xs border border-[var(--accent-soft-border)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)]/65 border border-transparent"
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-[var(--accent)]"
                  />
                )}
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-[17px] h-[17px] shrink-0 ${
                      active ? "text-[var(--accent-highlight)]" : "text-[var(--ink-muted)]"
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>

                {item.beta && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--badge-beta-bg)] text-[var(--badge-beta-ink)] shrink-0">
                    Beta
                  </span>
                )}
                {item.to === "/my-space" && unreadCount > 0 && !item.beta && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] text-[10px] font-bold flex items-center justify-center shrink-0">
                    {unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {roleItems.length > 0 && (
          <div className="mt-5 pt-4 border-t border-[var(--border)]">
            <div className="px-3.5 mb-2 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              Workspace
            </div>
            <nav aria-label="Role navigation" className="space-y-1">
              {roleItems.map((item) => {
                const active = isActive(item.to);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={onCloseMobile}
                    className={`relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all ${
                      active
                        ? "bg-[var(--accent-soft)] text-[var(--ink-heading)] border border-[var(--accent-soft-border)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)]/65 border border-transparent"
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-[var(--accent)]"
                      />
                    )}
                    <Icon className="w-[17px] h-[17px] shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </div>

      {/* Bottom User Profile Section */}
      <div className="pt-4 space-y-2">
        <Link
          to="/my-space"
          onClick={onCloseMobile}
          className="flex items-center justify-between gap-2.5 p-2.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--border-strong)] transition-all shadow-xs group"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-bold flex items-center justify-center shrink-0">
              {user.avatarInitials || "SG"}
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-bold text-[var(--ink)] truncate leading-tight">
                {user.name}
              </div>
              <div className="text-[11px] text-[var(--ink-muted)] truncate mt-0.5">
                Reg. No: {user.registrationNumber || user.rollNo || "Not linked"}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--ink-muted)] group-hover:translate-x-0.5 transition-transform shrink-0" />
        </Link>

        <div className="flex items-center justify-between px-1">
          <Link
            to="/"
            onClick={onCloseMobile}
            className="text-[11px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
          >
            Platform Overview
          </Link>
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => {
                logout();
                onCloseMobile?.();
                navigate("/auth");
              }}
              className="text-[11px] font-semibold text-[var(--ink-muted)] hover:text-[var(--rose)] flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3 h-3" /> Sign out
            </button>
          ) : (
            <Link
              to="/auth"
              onClick={onCloseMobile}
              className="text-[11px] font-semibold text-[var(--accent-highlight)] hover:underline flex items-center gap-1"
            >
              <LogIn className="w-3 h-3" /> Sign in
            </Link>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Fixed Desktop Sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-[232px] z-40">
        {sidebarBody}
      </aside>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            aria-hidden="true"
          />
          <aside className="relative w-[256px] max-w-[82vw] h-full z-10 shadow-2xl">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
