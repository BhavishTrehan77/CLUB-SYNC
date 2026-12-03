import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { api } from "../lib/api";

const AppContext = createContext(null);
const AUTH_SESSION_KEY = "clubsync_auth_session";

function readAuthSession() {
  try {
    const storedSession = window.sessionStorage.getItem(AUTH_SESSION_KEY);
    if (!storedSession) return null;

    const session = JSON.parse(storedSession);
    return session.accessToken && session.user ? session : null;
  } catch {
    window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    return null;
  }
}

export function AppProvider({ children }) {
  const [theme, setTheme] = useState("paper");
  const [authSession, setAuthSession] = useState(readAuthSession);
  const [user, setUser] = useState(() =>
    authSession ? api.setCurrentUser(authSession.user) : api.getCurrentUser()
  );
  const isAuthenticated = Boolean(authSession);
  const [clubs, setClubs] = useState(() => api.getClubs({ includePending: true }));
  const [events, setEvents] = useState(() => api.getEvents({ includeDrafts: true }));
  const [registrations, setRegistrations] = useState(() => api.getRegistrations());
  const [bookmarks, setBookmarks] = useState(() => api.getBookmarks());
  const [savedClubs, setSavedClubs] = useState(() => api.getSavedClubs());
  const [memberships, setMemberships] = useState(() => api.getMemberships());
  const [announcements, setAnnouncements] = useState(() => api.getAnnouncements());
  const [notifications, setNotifications] = useState(() => api.getNotifications());
  const [categories, setCategories] = useState(() => api.getCategories());
  const [moderationQueue, setModerationQueue] = useState(() => api.getModerationQueue());
  const [toasts, setToasts] = useState([]);
  const [confettiBurst, setConfettiBurst] = useState(0);
  const [aiWidgetOpen, setAiWidgetOpen] = useState(false);
  const [joinModalClub, setJoinModalClub] = useState(null);

  const applyThemeToDom = useCallback((nextTheme) => {
    document.documentElement.setAttribute("data-theme", nextTheme);
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute("content", nextTheme === "ink" ? "dark" : "light");
    }
  }, []);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("clubsync_theme") || "paper";
    setTheme(savedTheme);
    applyThemeToDom(savedTheme);

    const handleStorage = (e) => {
      if (e.key === "clubsync_theme" && e.newValue) {
        setTheme(e.newValue);
        applyThemeToDom(e.newValue);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [applyThemeToDom]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "paper" ? "ink" : "paper";
      applyThemeToDom(next);
      window.localStorage.setItem("clubsync_theme", next);
      return next;
    });
  }, [applyThemeToDom]);

  const addToast = useCallback((message, tone = "default") => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const syncAll = useCallback(() => {
    const current = api.getCurrentUser();
    setUser(current);
    setClubs([...api.getClubs({ includePending: true })]);
    setEvents([...api.getEvents({ includeDrafts: true })]);
    setRegistrations([...api.getRegistrations(current._id)]);
    setBookmarks([...api.getBookmarks(current._id)]);
    setSavedClubs([...api.getSavedClubs(current._id)]);
    setMemberships([...api.getMemberships(current._id)]);
    setAnnouncements([...api.getAnnouncements()]);
    setNotifications([...api.getNotifications()]);
    setCategories([...api.getCategories()]);
    setModerationQueue([...api.getModerationQueue()]);
  }, []);

  const establishSession = useCallback((session) => {
    const authenticatedUser = api.setCurrentUser(session.user);
    const nextSession = {
      accessToken: session.accessToken,
      user: authenticatedUser,
    };

    window.sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(nextSession));
    setAuthSession(nextSession);
    setUser(authenticatedUser);
    setRegistrations([...api.getRegistrations(authenticatedUser._id)]);
    setBookmarks([...api.getBookmarks(authenticatedUser._id)]);
    setSavedClubs([...api.getSavedClubs(authenticatedUser._id)]);
    setMemberships([...api.getMemberships(authenticatedUser._id)]);
    return authenticatedUser;
  }, []);

  const logout = useCallback(() => {
    window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    setAuthSession(null);
    setUser(api.resetCurrentUser());
  }, []);

  const switchRole = useCallback(
    (role) => {
      const nextUser = api.switchRole(role);
      syncAll();
      addToast(`Switched demo view → ${nextUser.name} (${role.replace("_", " ")})`, "lime");
      return nextUser;
    },
    [syncAll, addToast]
  );

  const toggleRegister = useCallback(
    (eventId) => {
      const { registered, event } = api.toggleRegister(eventId);
      syncAll();
      if (registered) {
        setConfettiBurst((c) => c + 1);
        addToast(`Pass confirmed for ${event?.title || "event"}!`, "accent");
      } else {
        addToast(`Cancelled registration for ${event?.title || "event"}.`, "default");
      }
      return registered;
    },
    [syncAll, addToast]
  );

  const toggleBookmark = useCallback(
    (eventId) => {
      const bookmarked = api.toggleBookmark(eventId);
      syncAll();
      addToast(bookmarked ? "Saved to your bookmarks" : "Removed from bookmarks", "default");
      return bookmarked;
    },
    [syncAll, addToast]
  );

  const toggleSaveClub = useCallback(
    (clubId) => {
      const saved = api.toggleSaveClub(clubId);
      syncAll();
      addToast(saved ? "Club saved to My Space" : "Removed from saved clubs", "default");
      return saved;
    },
    [syncAll, addToast]
  );

  const openJoinClubModal = useCallback((club) => {
    setJoinModalClub(club);
  }, []);

  const closeJoinClubModal = useCallback(() => {
    setJoinModalClub(null);
  }, []);

  const submitClubApplication = useCallback(
    async (clubId, applicationData) => {
      const { club } = await api.submitClubMembership(clubId, applicationData);
      syncAll();
      setJoinModalClub(null);
      addToast(
        `Application sent to ${club?.name || "club"} — awaiting Club Admin approval.`,
        "lime"
      );
      return true;
    },
    [syncAll, addToast]
  );

  const leaveOrWithdrawClub = useCallback(
    async (clubId) => {
      const { removed, wasPending, club } = await api.leaveOrWithdrawClub(clubId);
      syncAll();
      if (removed) {
        addToast(
          wasPending
            ? `Withdrew application for ${club?.name}`
            : `Left ${club?.name}`,
          "default"
        );
      }
      return removed;
    },
    [syncAll, addToast]
  );

  const reviewMembershipRequest = useCallback(
    (membershipId, decision) => {
      api.reviewMembershipRequest(membershipId, decision);
      syncAll();
      addToast(
        decision === "active"
          ? "Membership approved! Student added to club."
          : "Membership request declined.",
        decision === "active" ? "lime" : "default"
      );
    },
    [syncAll, addToast]
  );

  const toggleFollowClub = useCallback(
    (clubId) => {
      const existing = api.getMembershipForClub(clubId);
      if (existing && existing.status !== "rejected") {
        return leaveOrWithdrawClub(clubId);
      }
      const targetClub = clubs.find((c) => c._id === clubId);
      if (targetClub) {
        setJoinModalClub(targetClub);
      }
      return false;
    },
    [clubs, leaveOrWithdrawClub]
  );

  const markNotificationRead = useCallback(
    (id) => {
      api.markNotificationRead(id);
      syncAll();
    },
    [syncAll]
  );

  const markAllNotificationsRead = useCallback(() => {
    api.markAllNotificationsRead();
    syncAll();
    addToast("All notifications marked read", "default");
  }, [syncAll, addToast]);

  const approvedClubs = clubs.filter((c) => c.status === "approved");
  const pendingClubs = clubs.filter((c) => c.status === "pending");
  const publishedEvents = events.filter((e) => e.status === "published");
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        user,
        isAuthenticated,
        establishSession,
        logout,
        switchRole,
        clubs,
        approvedClubs,
        pendingClubs,
        events,
        publishedEvents,
        registrations,
        bookmarks,
        savedClubs,
        memberships,
        announcements,
        notifications,
        unreadCount,
        categories,
        moderationQueue,
        toasts,
        addToast,
        confettiBurst,
        aiWidgetOpen,
        setAiWidgetOpen,
        joinModalClub,
        openJoinClubModal,
        closeJoinClubModal,
        submitClubApplication,
        leaveOrWithdrawClub,
        reviewMembershipRequest,
        toggleRegister,
        toggleBookmark,
        toggleSaveClub,
        toggleFollowClub,
        markNotificationRead,
        markAllNotificationsRead,
        syncAll,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
