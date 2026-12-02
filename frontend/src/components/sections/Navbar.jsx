import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  Sun,
  Moon,
  Sparkles,
  Compass,
  Calendar,
  Users,
  ShieldCheck,
  LayoutDashboard,
  CheckCheck,
  Home,
  LogIn,
  LogOut,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { formatEventDate } from "../../lib/dateUtils";
import { ClubSyncLogo, SgtLogoBadge } from "../ui/ClubSyncLogo";

export default function Navbar() {
  const {
    theme,
    toggleTheme,
    user,
    isAuthenticated,
    logout,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef(null);

  const isLanding =
    location.pathname === "/" ||
    location.pathname === "/auth" ||
    location.pathname.startsWith("/forgot-password") ||
    location.pathname.startsWith("/reset-password");

  useEffect(() => {
    const close = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setBellOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const navItems = [
    { to: "/home", label: "Hub", icon: Home },
    { to: "/clubs", label: "Clubs", icon: Users },
    { to: "/events", label: "Events", icon: Calendar },
    { to: "/ai", label: "AI Scout", icon: Sparkles },
  ];

  if (user.role === "club_admin") {
    navItems.push({ to: "/club-admin", label: "Club Studio", icon: LayoutDashboard });
  }
  if (user.role === "super_admin") {
    navItems.push({ to: "/super-admin", label: "DSW Admin", icon: ShieldCheck });
  }

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand: ClubSync Mark + SGT University Crest */}
          <Link
            to={isLanding ? "/" : "/home"}
            className="flex items-center gap-2.5 group shrink-0"
          >
            <ClubSyncLogo
              size={36}
              className="shrink-0 shadow-sm group-hover:scale-105 transition-transform"
            />
            <div className="leading-none">
              <div className="font-display font-extrabold text-lg tracking-tight flex items-center gap-2">
                ClubSync
                <SgtLogoBadge className="hidden sm:inline-flex" />
              </div>
              <div className="text-[11px] font-medium text-[var(--ink-muted)] hidden sm:block mt-0.5">
                SGT University, Gurugram
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-1.5">
            {isLanding ? (
              <>
                <a
                  href="#problem"
                  className="px-3.5 py-1.5 rounded-full text-sm font-medium hover:bg-[var(--surface)] transition-colors"
                >
                  Why ClubSync
                </a>
                <a
                  href="#how-it-works"
                  className="px-3.5 py-1.5 rounded-full text-sm font-medium hover:bg-[var(--surface)] transition-colors"
                >
                  How it works
                </a>
                <a
                  href="#roles"
                  className="px-3.5 py-1.5 rounded-full text-sm font-medium hover:bg-[var(--surface)] transition-colors"
                >
                  Portals
                </a>
                <Link
                  to="/home"
                  className="px-3.5 py-1.5 rounded-full text-sm font-medium hover:bg-[var(--surface)] transition-colors"
                >
                  Explore Hub
                </Link>
              </>
            ) : (
              navItems.map((item) => {
                const active =
                  location.pathname === item.to ||
                  (item.to !== "/home" && location.pathname.startsWith(item.to));
                const Icon = item.icon;
                const isAi = item.to === "/ai";
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`px-4 py-1.5 rounded-full text-sm font-semibold flex items-center gap-1.5 border transition-all ${
                      active
                        ? isAi
                          ? "bg-[#0D9488] text-white border-[#0D9488] zine-shadow-sm"
                          : "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] zine-shadow-sm"
                        : "border-transparent hover:border-[var(--border)] hover:bg-[var(--surface)]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                  </Link>
                );
              })
            )}
          </nav>

          {/* Right Utilities */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "paper" ? "dark" : "light"} theme`}
              title={theme === "paper" ? "Dark Mode" : "Light Mode"}
              className="zine-btn bg-[var(--surface)] text-[var(--ink)] px-3 py-2 flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
            >
              {theme === "paper" ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#111827]" />
                  <span className="hidden lg:inline">Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span className="hidden lg:inline">Light</span>
                </>
              )}
            </button>

            {!isLanding && (
              <div className="relative" ref={bellRef}>
                <button
                  type="button"
                  onClick={() => setBellOpen((o) => !o)}
                  aria-label="Toggle notifications"
                  aria-expanded={bellOpen}
                  className="zine-btn relative bg-[var(--surface)] text-[var(--ink)] p-2.5 cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F43F5E] text-white border border-[var(--surface)] text-[10px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {bellOpen && (
                  <div className="absolute right-0 mt-3 w-80 sm:w-96 zine-card z-50 p-4">
                    <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5 mb-3">
                      <span className="font-display font-bold text-sm">
                        Campus alerts ({unreadCount})
                      </span>
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-semibold text-[#111827] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" /> Mark all
                      </button>
                    </div>
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                      {notifications.slice(0, 5).map((n) => (
                        <button
                          key={n._id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n._id);
                            setBellOpen(false);
                            if (n.link) navigate(n.link);
                          }}
                          className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                            n.read
                              ? "border-transparent bg-[var(--surface-alt)]/50 opacity-80"
                              : "border-[#E5E7EB] bg-[#F4F4F5]/70 dark:bg-[#1A1A1F]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[11px] font-semibold text-[#F43F5E] capitalize">
                              {n.type}
                            </span>
                            <span className="text-[11px] text-[var(--ink-muted)]">
                              {formatEventDate(n.createdAt)}
                            </span>
                          </div>
                          <div className="font-semibold text-xs leading-snug">{n.title}</div>
                          <div className="text-xs text-[var(--ink-muted)] line-clamp-2 mt-0.5">
                            {n.message}
                          </div>
                        </button>
                      ))}
                    </div>
                    <Link
                      to="/notifications"
                      onClick={() => setBellOpen(false)}
                      className="mt-3 block text-center zine-btn bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] py-2 text-xs font-semibold"
                    >
                      View all notifications
                    </Link>
                  </div>
                )}
              </div>
            )}

            {isLanding ? (
              <Link
                to="/auth"
                className="zine-btn bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] px-4 py-2 text-xs font-semibold flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" /> Join / Sign In
              </Link>
            ) : isAuthenticated ? (
              <div className="flex items-center gap-2">
                <span
                  title={`Signed in as ${user.name}`}
                  className="zine-btn bg-[#F4F4F5] text-[#111827] dark:bg-[#1A1A1F] dark:text-[#F4F4F5] px-3 py-1.5 flex items-center gap-2 text-xs font-semibold"
                >
                  <span className="w-5 h-5 rounded-full bg-[#111827] text-white text-[10px] font-bold flex items-center justify-center">
                    {user.avatarInitials}
                  </span>
                  <span className="hidden sm:inline max-w-[100px] truncate">
                    {user.name.split(" ")[0]}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate("/auth");
                  }}
                  aria-label="Log out"
                  title="Log out"
                  className="zine-btn bg-[var(--surface)] text-[var(--ink)] p-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                className="zine-btn bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] px-4 py-2 text-xs font-semibold flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" /> Log in
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      {!isLanding && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-md flex items-center justify-around py-1.5 px-2"
        >
          {[
            { to: "/home", label: "Hub", icon: Compass },
            { to: "/clubs", label: "Clubs", icon: Users },
            { to: "/events", label: "Events", icon: Calendar },
            { to: "/notifications", label: "Alerts", icon: Bell, badge: unreadCount },
            { to: "/ai", label: "AI", icon: Sparkles },
          ].map((item) => {
            const active = location.pathname === item.to;
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative flex flex-col items-center justify-center px-3 py-1 text-[11px] font-semibold ${
                  active
                    ? item.to === "/ai"
                      ? "text-[#0D9488]"
                      : "text-[#111827]"
                    : "text-[var(--ink-muted)]"
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                {item.label}
                {item.badge > 0 && (
                  <span className="absolute top-0 right-1.5 w-3.5 h-3.5 rounded-full bg-[#F43F5E] text-white text-[9px] font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      )}
    </>
  );
}
