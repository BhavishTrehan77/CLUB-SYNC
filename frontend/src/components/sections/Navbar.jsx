import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  Sun,
  Moon,
  Menu,
  CheckCheck,
  LogIn,
  LogOut,
  User,
  Home,
  Compass,
  Calendar,
  Users,
  Bookmark,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { formatEventDate } from "../../lib/dateUtils";
import { ClubSyncLogo, SgtLogoBadge } from "../ui/ClubSyncLogo";

export default function Navbar({ onOpenMobileNav }) {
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
  const [profileOpen, setProfileOpen] = useState(false);
  const bellRef = useRef(null);
  const profileRef = useRef(null);

  const isPublicPage =
    location.pathname === "/" ||
    location.pathname === "/auth" ||
    location.pathname.startsWith("/forgot-password") ||
    location.pathname.startsWith("/reset-password");

  useEffect(() => {
    const close = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setBellOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  // Public / Landing / Auth Top Header
  if (isPublicPage) {
    return (
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <ClubSyncLogo
              size={34}
              className="shrink-0 group-hover:scale-105 transition-transform"
            />
            <div className="leading-none">
              <div className="font-display font-extrabold text-lg tracking-tight flex items-center gap-2 text-[var(--ink-heading)]">
                ClubSync
                <SgtLogoBadge className="hidden sm:inline-flex" />
              </div>
              <div className="text-[11px] font-medium text-[var(--ink-muted)] hidden sm:block mt-0.5">
                SGT University, Gurugram
              </div>
            </div>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-1.5">
            <a
              href="/#problem"
              className="px-3.5 py-1.5 rounded-full text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)] transition-colors"
            >
              Why ClubSync
            </a>
            <a
              href="/#how-it-works"
              className="px-3.5 py-1.5 rounded-full text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)] transition-colors"
            >
              How it works
            </a>
            <a
              href="/#roles"
              className="px-3.5 py-1.5 rounded-full text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)] transition-colors"
            >
              Portals
            </a>
            <Link
              to="/home"
              className="px-3.5 py-1.5 rounded-full text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface)] transition-colors"
            >
              Open Dashboard
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "paper" ? "dark" : "light"} mode`}
              title={theme === "paper" ? "Switch to Dark Mode" : "Switch to Light Mode"}
              className="editorial-btn bg-[var(--surface)] text-[var(--ink)] p-2.5 cursor-pointer"
            >
              {theme === "paper" ? (
                <Moon className="w-4 h-4 text-[var(--ink-heading)]" />
              ) : (
                <Sun className="w-4 h-4 text-[var(--amber)]" />
              )}
            </button>

            <Link
              to="/auth?mode=login"
              className="editorial-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] px-4 py-2 text-xs font-semibold flex items-center gap-1.5"
            >
              <LogIn className="w-3.5 h-3.5" /> Sign In
            </Link>
          </div>
        </div>
      </header>
    );
  }

  // App Shell Top Utility Bar (matches reference image top-right utility strip)
  return (
    <>
      <header className="sticky top-0 z-30 h-16 px-4 sm:px-7 lg:px-8 flex items-center justify-between gap-3 bg-[var(--bg)]/80 backdrop-blur-md">
        {/* Mobile Brand + Hamburger */}
        <div className="flex items-center gap-3 lg:hidden">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="editorial-btn bg-[var(--surface)] text-[var(--ink)] p-2 cursor-pointer"
          >
            <Menu className="w-4 h-4" />
          </button>
          <Link to="/home" className="flex items-center gap-2">
            <ClubSyncLogo size={28} />
            <span className="font-display font-extrabold text-base text-[var(--ink-heading)]">
              ClubSync
            </span>
          </Link>
        </div>

        {/* Desktop spacer so utilities sit cleanly at top-right */}
        <div className="hidden lg:flex items-center gap-2" />

        {/* Right Utility Controls: Notifications, Theme Toggle, Profile */}
        <div className="flex items-center gap-2.5">
          {/* Notification Bell */}
          <div className="relative" ref={bellRef}>
            <button
              type="button"
              onClick={() => setBellOpen((o) => !o)}
              aria-label="Toggle notifications"
              aria-expanded={bellOpen}
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink)] hover:bg-[var(--surface)] border border-transparent hover:border-[var(--border)] transition-colors cursor-pointer"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1.5 w-2 h-2 rounded-full bg-[var(--rose)] ring-2 ring-[var(--bg)]" />
              )}
            </button>

            {bellOpen && (
              <div className="absolute right-0 mt-2.5 w-80 sm:w-96 editorial-card z-50 p-4">
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5 mb-3">
                  <span className="font-display font-bold text-sm text-[var(--ink-heading)]">
                    Campus Alerts ({unreadCount})
                  </span>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-semibold text-[var(--accent-highlight)] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" /> Mark all read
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
                          ? "border-transparent bg-[var(--surface-soft)]/50 opacity-75"
                          : "border-[var(--border)] bg-[var(--surface-soft)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[11px] font-semibold text-[var(--accent-highlight)] capitalize">
                          {n.type}
                        </span>
                        <span className="text-[11px] text-[var(--ink-muted)]">
                          {formatEventDate(n.createdAt)}
                        </span>
                      </div>
                      <div className="font-semibold text-xs leading-snug text-[var(--ink)]">
                        {n.title}
                      </div>
                      <div className="text-xs text-[var(--ink-muted)] line-clamp-2 mt-0.5">
                        {n.message}
                      </div>
                    </button>
                  ))}
                </div>
                <Link
                  to="/notifications"
                  onClick={() => setBellOpen(false)}
                  className="mt-3 block text-center rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] py-2 text-xs font-semibold hover:opacity-95 transition-opacity"
                >
                  View all notifications
                </Link>
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "paper" ? "dark" : "light"} mode`}
            title={theme === "paper" ? "Switch to Dark Mode" : "Switch to Light Mode"}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink)] hover:bg-[var(--surface)] border border-transparent hover:border-[var(--border)] transition-colors cursor-pointer"
          >
            {theme === "paper" ? (
              <Sun className="w-[18px] h-[18px] text-[var(--ink-heading)]" />
            ) : (
              <Moon className="w-[18px] h-[18px] text-[var(--accent-secondary)]" />
            )}
          </button>

          {/* Profile Pill + Popover */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((o) => !o)}
              aria-label="Open student profile"
              aria-expanded={profileOpen}
              className="flex items-center gap-2 rounded-full bg-[var(--surface)] border border-[var(--border-strong)] hover:border-[var(--accent)] pl-1 pr-3 py-1 transition-colors shadow-xs cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] text-[11px] font-bold flex items-center justify-center shrink-0">
                {user.avatarInitials || <User className="w-3.5 h-3.5" />}
              </span>
              <span className="hidden sm:flex flex-col text-left leading-tight">
                <span className="text-[11.5px] font-bold text-[var(--ink)] max-w-[110px] truncate">
                  {user.name.split(" ")[0]}
                </span>
                <span className="text-[10px] font-medium text-[var(--ink-muted)]">
                  {user.registrationNumber || user.rollNo || "Profile"}
                </span>
              </span>
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2.5 w-72 editorial-card z-50 p-4 space-y-3">
                <div className="flex items-center gap-3 pb-3 border-b border-[var(--border)]">
                  <div className="w-10 h-10 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-bold flex items-center justify-center shrink-0">
                    {user.avatarInitials || "SG"}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm text-[var(--ink-heading)] truncate">
                      {user.name}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] truncate">
                      {user.email}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2.5 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                    College Registration No.
                  </div>
                  <div className="font-display font-bold text-sm text-[var(--ink-heading)] tracking-wide">
                    {user.registrationNumber || user.rollNo || "Not linked"}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Link
                    to="/my-space"
                    onClick={() => setProfileOpen(false)}
                    className="flex-1 text-center rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] py-2 text-xs font-semibold hover:opacity-95 transition-opacity"
                  >
                    View Profile
                  </Link>
                  {isAuthenticated ? (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                        navigate("/auth");
                      }}
                      className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:text-[var(--rose)] cursor-pointer"
                    >
                      Sign out
                    </button>
                  ) : (
                    <Link
                      to="/auth?mode=login"
                      onClick={() => setProfileOpen(false)}
                      className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-xs font-semibold text-[var(--ink)]"
                    >
                      Sign in
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>

          {isAuthenticated && (
            <button
              type="button"
              onClick={() => {
                logout();
                navigate("/auth");
              }}
              aria-label="Log out"
              title="Log out"
              className="hidden sm:flex w-9 h-9 rounded-full items-center justify-center text-[var(--ink-muted)] hover:text-[var(--rose)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-md flex items-center justify-around py-1.5 px-2"
      >
        {[
          { to: "/home", label: "Home", icon: Home },
          { to: "/discover", label: "Discover", icon: Compass },
          { to: "/events", label: "Events", icon: Calendar },
          { to: "/clubs", label: "Clubs", icon: Users },
          { to: "/my-space", label: "My Space", icon: Bookmark, badge: unreadCount },
        ].map((item) => {
          const active =
            item.to === "/home"
              ? location.pathname === "/home"
              : location.pathname.startsWith(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`relative flex flex-col items-center justify-center px-3 py-1 text-[11px] font-semibold ${
                active ? "text-[var(--accent-highlight)]" : "text-[var(--ink-muted)]"
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              {item.label}
              {item.badge > 0 && (
                <span className="absolute top-0 right-1.5 w-3.5 h-3.5 rounded-full bg-[var(--rose)] text-white text-[9px] font-bold flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
