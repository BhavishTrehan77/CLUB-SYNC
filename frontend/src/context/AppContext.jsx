import { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  api,
  getGuestUser,
  readStoredAuthSession,
  writeStoredAuthSession,
  registerSessionExpiredHandler,
} from "../lib/api";
import { extractId } from "../lib/dateUtils";

const AppContext = createContext(null);

function formatClientUser(rawUser) {
  if (!rawUser) return getGuestUser();
  const initials = (rawUser.name || "SG")
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return {
    ...getGuestUser(),
    ...rawUser,
    rollNo: rawUser.registrationNumber || rawUser.rollNo || "",
    avatarInitials: rawUser.avatarInitials || initials || "SG",
    managedClubs: Array.isArray(rawUser.managedClubs) ? rawUser.managedClubs : [],
  };
}

export function AppProvider({ children }) {
  const [theme, setTheme] = useState("paper");
  const [authSession, setAuthSession] = useState(readStoredAuthSession);
  const [user, setUser] = useState(() =>
    authSession ? formatClientUser(authSession.user) : getGuestUser()
  );
  const isAuthenticated = Boolean(authSession?.accessToken);

  const [clubs, setClubs] = useState([]);
  const [pendingClubs, setPendingClubs] = useState([]);
  const [events, setEvents] = useState([]);
  const [managedEvents, setManagedEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [savedClubs, setSavedClubs] = useState([]);
  const [memberships, setMemberships] = useState([]);

  const extras = api.getInitialClientExtras();
  const [announcements, setAnnouncements] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [categories, setCategories] = useState(extras.categories);
  const [moderationQueue, setModerationQueue] = useState([]);

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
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

  const clearAuthClientState = useCallback(() => {
    writeStoredAuthSession(null);
    setAuthSession(null);
    setUser(getGuestUser());
    setRegistrations([]);
    setBookmarks([]);
    setSavedClubs([]);
    setMemberships([]);
    setPendingClubs([]);
    setManagedEvents([]);
    setNotifications([]);
    setModerationQueue([]);
  }, []);

  useEffect(() => {
    registerSessionExpiredHandler(() => {
      clearAuthClientState();
      addToast("Your session expired. Please sign in again.", "default");
    });
    return () => registerSessionExpiredHandler(null);
  }, [clearAuthClientState, addToast]);

  const refreshData = useCallback(
    async (explicitSession = undefined) => {
      const activeSession =
        explicitSession !== undefined ? explicitSession : readStoredAuthSession();
      setLoading(true);
      setApiError("");

      try {
        const [publicClubs, publicEvents, publicAnnouncements] = await Promise.all([
          api.getClubs(),
          api.getEvents(),
          api.getAnnouncements().catch(() => []),
        ]);
        setClubs(publicClubs);
        setEvents(publicEvents);
        setAnnouncements(publicAnnouncements);

        if (!activeSession?.accessToken) {
          setUser(getGuestUser());
          setRegistrations([]);
          setBookmarks([]);
          setSavedClubs([]);
          setMemberships([]);
          setPendingClubs([]);
          setManagedEvents([]);
          setNotifications([]);
          setModerationQueue([]);
          return;
        }

        const freshUser = await api.getMe();
        const formattedUser = formatClientUser(freshUser);
        setUser(formattedUser);

        const updatedSession = {
          ...activeSession,
          user: formattedUser,
        };
        writeStoredAuthSession(updatedSession);
        setAuthSession(updatedSession);

        const [myRegs, myBookmarks, myMemberships, myNotifs] = await Promise.all([
          api.getMyRegistrations().catch(() => []),
          api.getBookmarks().catch(() => ({ eventBookmarks: [], clubBookmarks: [] })),
          formattedUser.role === "super_admin"
            ? Promise.resolve([])
            : api.getMyMemberships().catch(() => []),
          api.getNotifications().catch(() => ({ notifications: [] })),
        ]);

        setRegistrations(myRegs);
        setBookmarks(myBookmarks.eventBookmarks || []);
        setSavedClubs(myBookmarks.clubBookmarks || []);
        setMemberships(myMemberships);
        setNotifications(myNotifs.notifications || []);

        if (formattedUser.role === "super_admin") {
          const [pending, adminEvents, reportsList] = await Promise.all([
            api.getPendingClubs().catch(() => []),
            api.getMyEvents().catch(() => []),
            api.getReports().catch(() => []),
          ]);
          setPendingClubs(pending);
          setManagedEvents(adminEvents);
          setModerationQueue(reportsList);
        } else if (formattedUser.role === "club_admin") {
          const adminEvents = await api.getMyEvents().catch(() => []);
          setPendingClubs([]);
          setManagedEvents(adminEvents);
          setModerationQueue([]);
        } else {
          setPendingClubs([]);
          setManagedEvents([]);
          setModerationQueue([]);
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to load campus data.";
        setApiError(message);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const establishSession = useCallback(
    (session) => {
      const formattedUser = formatClientUser(session.user);
      const nextSession = {
        accessToken: session.accessToken,
        refreshToken: session.refreshToken || "",
        user: formattedUser,
      };
      writeStoredAuthSession(nextSession);
      setAuthSession(nextSession);
      setUser(formattedUser);
      refreshData(nextSession);
      return formattedUser;
    },
    [refreshData]
  );

  const logout = useCallback(async () => {
    await api.logoutAccount();
    clearAuthClientState();
  }, [clearAuthClientState]);

  // Kept only for optional dev-flag DemoRoleSwitcher
  const switchRole = useCallback(
    (role) => {
      if (isAuthenticated) return user;
      setUser((prev) => ({ ...prev, role }));
      addToast(`Previewing ${role.replace("_", " ")} view`, "lime");
      return user;
    },
    [isAuthenticated, user, addToast]
  );

  const requireAuthAction = useCallback(() => {
    if (!isAuthenticated) {
      addToast("Please sign in with your account first.", "default");
      return false;
    }
    return true;
  }, [isAuthenticated, addToast]);

  const toggleRegister = useCallback(
    async (eventId) => {
      if (!requireAuthAction()) return false;
      const existing = registrations.find(
        (r) => extractId(r.eventId) === eventId && r.status !== "cancelled"
      );

      try {
        if (existing) {
          await api.cancelEventRegistration(eventId);
          addToast("Cancelled event registration.", "default");
          await refreshData();
          return false;
        }
        await api.registerForEvent(eventId);
        setConfettiBurst((c) => c + 1);
        addToast("Event registration confirmed!", "accent");
        await refreshData();
        return true;
      } catch (err) {
        addToast(err instanceof Error ? err.message : "Registration update failed.", "default");
        return Boolean(existing);
      }
    },
    [requireAuthAction, registrations, addToast, refreshData]
  );

  const toggleBookmark = useCallback(
    async (eventId) => {
      if (!requireAuthAction()) return false;
      const existing = bookmarks.some((b) => extractId(b.targetId || b.eventId) === eventId);

      try {
        if (existing) {
          await api.removeBookmark("event", eventId);
          addToast("Removed from event bookmarks", "default");
        } else {
          await api.addBookmark("event", eventId);
          addToast("Saved to your bookmarks", "default");
        }
        await refreshData();
        return !existing;
      } catch (err) {
        addToast(err instanceof Error ? err.message : "Failed to update bookmark.", "default");
        return existing;
      }
    },
    [requireAuthAction, bookmarks, addToast, refreshData]
  );

  const toggleSaveClub = useCallback(
    async (clubId) => {
      if (!requireAuthAction()) return false;
      const existing = savedClubs.some((s) => extractId(s.targetId || s.clubId) === clubId);

      try {
        if (existing) {
          await api.removeBookmark("club", clubId);
          addToast("Removed from saved clubs", "default");
        } else {
          await api.addBookmark("club", clubId);
          addToast("Club saved to My Space", "default");
        }
        await refreshData();
        return !existing;
      } catch (err) {
        addToast(err instanceof Error ? err.message : "Failed to save club.", "default");
        return existing;
      }
    },
    [requireAuthAction, savedClubs, addToast, refreshData]
  );

  const openJoinClubModal = useCallback(
    (club) => {
      if (!requireAuthAction()) return;
      setJoinModalClub(club);
    },
    [requireAuthAction]
  );

  const closeJoinClubModal = useCallback(() => {
    setJoinModalClub(null);
  }, []);

  const submitClubApplication = useCallback(
    async (clubId, applicationData) => {
      if (!requireAuthAction()) return false;
      await api.submitClubMembership(clubId, applicationData);
      setJoinModalClub(null);
      addToast("Membership application submitted for Club Admin approval.", "lime");
      await refreshData();
      return true;
    },
    [requireAuthAction, addToast, refreshData]
  );

  const leaveOrWithdrawClub = useCallback(
    async (clubId) => {
      if (!requireAuthAction()) return false;
      try {
        await api.leaveOrWithdrawClub(clubId);
        addToast("Membership updated.", "default");
        await refreshData();
        return true;
      } catch (err) {
        addToast(err instanceof Error ? err.message : "Failed to leave club.", "default");
        return false;
      }
    },
    [requireAuthAction, addToast, refreshData]
  );

  const reviewMembershipRequest = useCallback(
    async (membershipId, decision) => {
      await api.reviewMembershipRequest(membershipId, decision);
      addToast(
        decision === "active"
          ? "Membership approved! Student added to club."
          : "Membership request declined.",
        decision === "active" ? "lime" : "default"
      );
      await refreshData();
    },
    [addToast, refreshData]
  );

  const toggleFollowClub = useCallback(
    (clubId) => {
      if (!requireAuthAction()) return false;
      const existing = memberships.find((m) => extractId(m.clubId) === clubId);
      if (existing && existing.status !== "rejected") {
        return leaveOrWithdrawClub(clubId);
      }
      const targetClub = clubs.find((c) => c._id === clubId);
      if (targetClub) {
        setJoinModalClub(targetClub);
      }
      return false;
    },
    [requireAuthAction, memberships, clubs, leaveOrWithdrawClub]
  );

  const updateUserInterests = useCallback(
    async (interests) => {
      setUser((prev) => ({ ...prev, interests }));
      if (!isAuthenticated) return;
      try {
        await api.updateMyInterests(interests);
      } catch (err) {
        addToast(err instanceof Error ? err.message : "Failed to save interests.", "default");
      }
    },
    [isAuthenticated, addToast]
  );

  const markNotificationRead = useCallback(
    async (id) => {
      setNotifications((prev) =>
        prev.map((item) => (item._id === id ? { ...item, read: true } : item))
      );
      if (!isAuthenticated) return;
      try {
        await api.markNotificationRead(id);
      } catch {
        // Non-blocking
      }
    },
    [isAuthenticated]
  );

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    if (isAuthenticated) {
      try {
        await api.markAllNotificationsRead();
      } catch {
        // Non-blocking
      }
    }
    addToast("All notifications marked read", "default");
  }, [isAuthenticated, addToast]);

  const createAnnouncementLocal = useCallback(
    async ({ clubId, title, body, tag = "Update" }) => {
      const created = await api.createAnnouncement({ clubId, title, body, tag });
      await refreshData();
      return created;
    },
    [refreshData]
  );

  const deleteAnnouncement = useCallback(
    async (announcementId) => {
      await api.deleteAnnouncement(announcementId);
      await refreshData();
    },
    [refreshData]
  );

  const submitReport = useCallback(
    async ({ targetType, targetId, reason }) => {
      if (!requireAuthAction()) return null;
      const created = await api.submitReport({ targetType, targetId, reason });
      addToast("Report submitted for Super Admin review.", "lime");
      return created;
    },
    [requireAuthAction, addToast]
  );

  const addCategoryLocal = useCallback((name, color = "#EFE3DC") => {
    setCategories((prev) => [
      ...prev,
      {
        id: `cat_${Date.now()}`,
        name,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        count: 0,
        color,
      },
    ]);
  }, []);

  const deleteCategoryLocal = useCallback((id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const resolveModerationLocal = useCallback(
    async (id, status) => {
      await api.resolveReport(id, status);
      await refreshData();
    },
    [refreshData]
  );

  const approvedClubs = clubs.filter((c) => c.status === "approved");
  const publishedEvents = events.filter((e) => e.status === "published");
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        user,
        isAuthenticated,
        loading,
        apiError,
        refreshData,
        syncAll: refreshData,
        establishSession,
        logout,
        switchRole,
        clubs,
        approvedClubs,
        pendingClubs,
        events,
        publishedEvents,
        managedEvents,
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
        updateUserInterests,
        markNotificationRead,
        markAllNotificationsRead,
        createAnnouncementLocal,
        deleteAnnouncement,
        submitReport,
        addCategoryLocal,
        deleteCategoryLocal,
        resolveModerationLocal,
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
