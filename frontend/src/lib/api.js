// Demo club/event data remains localStorage-backed; account authentication uses
// the Express/MongoDB API in /CLUB-SYNC/backend.

import { INITIAL_USERS, INTEREST_OPTIONS } from "../data/users";
import { INITIAL_CLUBS } from "../data/clubs";
import { INITIAL_EVENTS } from "../data/events";
import {
  INITIAL_REGISTRATIONS,
  INITIAL_BOOKMARKS,
  INITIAL_MEMBERSHIPS,
} from "../data/registrations";
import {
  INITIAL_ANNOUNCEMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_CATEGORIES,
  INITIAL_MODERATION_QUEUE,
} from "../data/notifications";

const STORAGE_KEY = "clubsync_sgt_store_v9";
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "/api/v1"
).replace(/\/$/, "");

async function requestAuthApi(path, body) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const responseText = await response.text();
  let payload = null;

  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch {
      payload = null;
    }
  }

  if (!response.ok || !payload || payload.success === false) {
    throw new Error(
      payload?.message || `Request failed with status ${response.status}.`
    );
  }

  return payload.data;
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function createInitialState() {
  return {
    users: clone(INITIAL_USERS),
    currentUserId: "usr_student_01",
    clubs: clone(INITIAL_CLUBS),
    events: clone(INITIAL_EVENTS),
    registrations: clone(INITIAL_REGISTRATIONS),
    bookmarks: clone(INITIAL_BOOKMARKS),
    savedClubs: [],
    memberships: clone(INITIAL_MEMBERSHIPS),
    announcements: clone(INITIAL_ANNOUNCEMENTS),
    notifications: clone(INITIAL_NOTIFICATIONS),
    categories: clone(INITIAL_CATEGORIES),
    moderationQueue: clone(INITIAL_MODERATION_QUEUE),
  };
}

let memoryStore = null;

function getStore() {
  if (typeof window === "undefined") {
    if (!memoryStore) memoryStore = createInitialState();
    return memoryStore;
  }
  if (!memoryStore) {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        memoryStore = JSON.parse(saved);
      } else {
        memoryStore = createInitialState();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryStore));
      }
    } catch {
      memoryStore = createInitialState();
    }
  }
  return memoryStore;
}

function saveStore(next) {
  memoryStore = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  }
  return memoryStore;
}

export const api = {
  // --- Auth & User ---
  getInterestOptions() {
    return INTEREST_OPTIONS;
  },

  loginAccount({ email, password }) {
    return requestAuthApi("/login", { email, password });
  },

  registerAccount({ name, email, password, registrationNumber }) {
    return requestAuthApi("/Register", { name, email, password, registrationNumber });
  },

  requestPasswordReset(email) {
    return requestAuthApi("/forgot", { email });
  },

  resetPassword(token, newPassword) {
    return requestAuthApi(`/reset/${encodeURIComponent(token)}`, {
      newPassword,
    });
  },

  getCurrentUser() {
    const store = getStore();
    return (
      store.users.find((u) => u._id === store.currentUserId) || store.users[0]
    );
  },

  setCurrentUser(user) {
    const store = getStore();
    const normalizedEmail = user.email ? String(user.email).trim().toLowerCase() : "";
    const existingIndex = store.users.findIndex(
      (storedUser) =>
        storedUser._id === user._id ||
        (normalizedEmail && storedUser.email?.toLowerCase() === normalizedEmail)
    );
    const existingUser = existingIndex >= 0 ? store.users[existingIndex] : null;
    let cachedRegNo = "";
    if (typeof window !== "undefined" && normalizedEmail) {
      try {
        const regMap = JSON.parse(window.localStorage.getItem("clubsync_regno_map") || "{}");
        cachedRegNo = regMap[normalizedEmail] || "";
      } catch {
        cachedRegNo = "";
      }
    }
    const regNo =
      user.registrationNumber ||
      user.rollNo ||
      existingUser?.registrationNumber ||
      existingUser?.rollNo ||
      cachedRegNo ||
      "";
    if (typeof window !== "undefined" && normalizedEmail && regNo) {
      try {
        const regMap = JSON.parse(window.localStorage.getItem("clubsync_regno_map") || "{}");
        regMap[normalizedEmail] = regNo;
        window.localStorage.setItem("clubsync_regno_map", JSON.stringify(regMap));
      } catch {
        // Ignore storage quota issues
      }
    }
    const currentUser = {
      ...existingUser,
      ...user,
      registrationNumber: regNo,
      rollNo: regNo,
      department: user.department || existingUser?.department || "SGT Student",
      year: user.year || existingUser?.year || "Campus Pass",
      interests: user.interests || existingUser?.interests || ["Photography", "Art", "Music"],
      avatarInitials:
        user.avatarInitials ||
        existingUser?.avatarInitials ||
        user.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
      avatarColor: user.avatarColor || existingUser?.avatarColor || "#EFE3DC",
    };

    if (existingIndex >= 0) {
      store.users[existingIndex] = currentUser;
    } else {
      store.users.push(currentUser);
    }

    store.currentUserId = currentUser._id;
    saveStore(store);
    return currentUser;
  },

  resetCurrentUser() {
    const store = getStore();
    store.currentUserId = "usr_student_01";
    saveStore(store);
    return this.getCurrentUser();
  },

  getUsers() {
    return getStore().users;
  },

  switchRole(role) {
    const store = getStore();
    const match = store.users.find((u) => u.role === role);
    if (match) {
      store.currentUserId = match._id;
      saveStore(store);
      return match;
    }
    return this.getCurrentUser();
  },

  loginDemo({ email, name, role = "student", interests = [] }) {
    const store = getStore();
    let user = store.users.find(
      (u) => u.email.toLowerCase() === String(email || "").toLowerCase()
    );
    if (!user) {
      if (name || email) {
        user = {
          _id: `usr_${Date.now()}`,
          name: name || email.split("@")[0].replace(/\./g, " "),
          email: email || "fresher.26@sgtuniversity.ac.in",
          role,
          isVerified: true,
          department: "B.Tech CSE",
          year: "1st Year (Fresher)",
          rollNo: "SGT26NEW01",
          interests: interests.length ? interests : ["Design", "Coding"],
          avatarInitials: (name || email || "SG").slice(0, 2).toUpperCase(),
          avatarColor: "#F4F4F5",
          createdAt: new Date().toISOString(),
        };
        store.users.push(user);
      } else {
        user = store.users.find((u) => u.role === role) || store.users[0];
      }
    } else if (interests.length) {
      user.interests = interests;
    }
    store.currentUserId = user._id;
    saveStore(store);
    return user;
  },

  updateUserInterests(interests) {
    const store = getStore();
    const user = store.users.find((u) => u._id === store.currentUserId);
    if (user) {
      user.interests = interests;
      saveStore(store);
    }
    return user;
  },

  // --- Clubs ---
  getClubs({ includePending = false } = {}) {
    const store = getStore();
    return includePending
      ? store.clubs
      : store.clubs.filter((c) => c.status === "approved");
  },

  getClubBySlug(slug) {
    return getStore().clubs.find((c) => c.slug === slug) || null;
  },

  getClubById(id) {
    return getStore().clubs.find((c) => c._id === id) || null;
  },

  updateClub(clubId, patch) {
    const store = getStore();
    const idx = store.clubs.findIndex((c) => c._id === clubId);
    if (idx === -1) return null;
    store.clubs[idx] = { ...store.clubs[idx], ...patch };
    saveStore(store);
    return store.clubs[idx];
  },

  reviewClubApplication(clubId, decision) {
    const store = getStore();
    const club = store.clubs.find((c) => c._id === clubId);
    if (!club) return null;
    club.status = decision; // "approved" | "rejected"
    store.notifications.unshift({
      _id: `not_${Date.now()}`,
      userId: store.currentUserId,
      type: "system",
      title: `Club ${decision}: ${club.name}`,
      message:
        decision === "approved"
          ? `${club.name} is now live in the SGT Club Directory.`
          : `${club.name} application marked rejected.`,
      link: decision === "approved" ? `/clubs/${club.slug}` : "/super-admin",
      read: false,
      createdAt: new Date().toISOString(),
    });
    saveStore(store);
    return club;
  },

  // --- Memberships / Join Application & Club Admin Approval ---
  getMemberships(userId) {
    const store = getStore();
    const uid = userId || store.currentUserId;
    return store.memberships.filter((m) => m.userId === uid);
  },

  getMembershipForClub(clubId, userId) {
    const store = getStore();
    const uid = userId || store.currentUserId;
    return (
      store.memberships.find((m) => m.userId === uid && m.clubId === clubId) ||
      null
    );
  },

  isFollowingClub(clubId) {
    const store = getStore();
    return store.memberships.some(
      (m) => m.userId === store.currentUserId && m.clubId === clubId && m.status === "active"
    );
  },

  async submitClubMembership(clubId, applicationData) {
    const store = getStore();
    const uid = store.currentUserId;
    const club = store.clubs.find((c) => c._id === clubId);
    if (!club) throw new Error("Club not found.");

    const cleanRegNo = String(applicationData.registrationNumber || "").trim();
    if (!/^\d{9}$/.test(cleanRegNo)) {
      throw new Error("Please enter a valid 9-digit college registration number.");
    }
    if (!applicationData.applicantName?.trim() || !applicationData.applicantEmail?.trim()) {
      throw new Error("Name and email are required.");
    }

    // If authenticated and clubId is a MongoDB ObjectId, sync to backend API
    if (typeof window !== "undefined" && /^[a-f\d]{24}$/i.test(clubId)) {
      try {
        const rawAuth = window.sessionStorage.getItem("clubsync_auth_session");
        const session = rawAuth ? JSON.parse(rawAuth) : null;
        if (session?.accessToken) {
          const res = await fetch(
            `${API_BASE_URL.replace(/\/v1$/, "")}/membership/${clubId}/join`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session.accessToken}`,
              },
              body: JSON.stringify({
                ...applicationData,
                registrationNumber: cleanRegNo,
              }),
            }
          );
          if (!res.ok) {
            const errJson = await res.json().catch(() => null);
            throw new Error(errJson?.message || "Failed to submit membership request.");
          }
        }
      } catch (err) {
        if (err instanceof Error && err.message !== "Failed to fetch") {
          throw err;
        }
      }
    }

    const existingIdx = store.memberships.findIndex(
      (m) => m.userId === uid && m.clubId === clubId
    );
    if (existingIdx >= 0 && store.memberships[existingIdx].status !== "rejected") {
      throw new Error("You have already applied to or joined this club.");
    }

    const membership = {
      _id: `mem_${Date.now()}`,
      userId: uid,
      clubId,
      requestedRole: applicationData.requestedRole || "member",
      role: null,
      status: "pending",
      applicantName: applicationData.applicantName.trim(),
      applicantEmail: applicationData.applicantEmail.trim().toLowerCase(),
      registrationNumber: cleanRegNo,
      department: applicationData.department?.trim() || "",
      year: applicationData.year?.trim() || "",
      phone: applicationData.phone?.trim() || "",
      preferredWing: applicationData.preferredWing?.trim() || "",
      motivation: applicationData.motivation?.trim() || "",
      portfolioUrl: applicationData.portfolioUrl?.trim() || "",
      joinedAt: new Date().toISOString(),
    };

    if (existingIdx >= 0) {
      store.memberships[existingIdx] = membership;
    } else {
      store.memberships.push(membership);
    }

    store.notifications.unshift({
      _id: `not_${Date.now()}`,
      userId: uid,
      type: "system",
      title: `Application submitted: ${club.name}`,
      message: `Your request as ${membership.requestedRole} is pending Club Admin approval.`,
      link: `/clubs/${club.slug}`,
      read: false,
      createdAt: new Date().toISOString(),
    });

    saveStore(store);
    return { membership, club };
  },

  async leaveOrWithdrawClub(clubId) {
    const store = getStore();
    const uid = store.currentUserId;
    const idx = store.memberships.findIndex(
      (m) => m.userId === uid && m.clubId === clubId
    );
    const club = store.clubs.find((c) => c._id === clubId);
    if (idx === -1) return { removed: false, club };

    const existing = store.memberships[idx];

    if (typeof window !== "undefined" && /^[a-f\d]{24}$/i.test(clubId)) {
      try {
        const rawAuth = window.sessionStorage.getItem("clubsync_auth_session");
        const session = rawAuth ? JSON.parse(rawAuth) : null;
        if (session?.accessToken) {
          await fetch(
            `${API_BASE_URL.replace(/\/v1$/, "")}/membership/${clubId}/leave`,
            {
              method: "DELETE",
              headers: { Authorization: `Bearer ${session.accessToken}` },
            }
          );
        }
      } catch {
        // Ignore network errors when backend is unavailable for local club IDs
      }
    }

    store.memberships.splice(idx, 1);
    if (existing.status === "active" && club && club.followersCount > 0) {
      club.followersCount -= 1;
    }
    saveStore(store);
    return { removed: true, wasPending: existing.status === "pending", club };
  },

  getPendingMembershipRequests(clubId) {
    const store = getStore();
    return store.memberships
      .filter((m) => m.status === "pending" && (!clubId || m.clubId === clubId))
      .map((m) => {
        const applicant = store.users.find((u) => u._id === m.userId);
        const club = store.clubs.find((c) => c._id === m.clubId);
        return {
          ...m,
          applicantName: m.applicantName || applicant?.name || "SGT Student",
          applicantEmail: m.applicantEmail || applicant?.email || "",
          registrationNumber:
            m.registrationNumber || applicant?.registrationNumber || applicant?.rollNo || "",
          department: m.department || applicant?.department || "",
          year: m.year || applicant?.year || "",
          clubName: club?.name || "SGT Club",
        };
      })
      .sort((a, b) => new Date(b.joinedAt) - new Date(a.joinedAt));
  },

  reviewMembershipRequest(membershipId, decision) {
    const store = getStore();
    const m = store.memberships.find((item) => item._id === membershipId);
    if (!m) return null;
    const club = store.clubs.find((c) => c._id === m.clubId);

    if (decision === "active") {
      m.status = "active";
      m.role = m.requestedRole || "member";
      m.reviewedAt = new Date().toISOString();
      if (club) club.followersCount += 1;
      store.notifications.unshift({
        _id: `not_${Date.now()}`,
        userId: m.userId,
        type: "match",
        title: `Approved: Welcome to ${club?.name || "the club"}!`,
        message: `Your membership request (${m.role}) has been approved by the Club Admin.`,
        link: club ? `/clubs/${club.slug}` : "/my-space",
        read: false,
        createdAt: new Date().toISOString(),
      });
    } else {
      m.status = "rejected";
      m.role = null;
      m.reviewedAt = new Date().toISOString();
      store.notifications.unshift({
        _id: `not_${Date.now()}`,
        userId: m.userId,
        type: "system",
        title: `Membership update: ${club?.name || "Club"}`,
        message: `Your application to ${club?.name || "the club"} was declined by the Club Admin.`,
        link: club ? `/clubs/${club.slug}` : "/clubs",
        read: false,
        createdAt: new Date().toISOString(),
      });
    }
    saveStore(store);
    return m;
  },

  toggleFollowClub(clubId) {
    const store = getStore();
    const uid = store.currentUserId;
    const idx = store.memberships.findIndex(
      (m) => m.userId === uid && m.clubId === clubId
    );
    const club = store.clubs.find((c) => c._id === clubId);
    let following = false;
    if (idx >= 0) {
      const existing = store.memberships[idx];
      store.memberships.splice(idx, 1);
      if (existing.status === "active" && club && club.followersCount > 0) {
        club.followersCount -= 1;
      }
      following = false;
    } else {
      store.memberships.push({
        _id: `mem_${Date.now()}`,
        userId: uid,
        clubId,
        requestedRole: "member",
        role: null,
        status: "pending",
        joinedAt: new Date().toISOString(),
      });
      following = false;
    }
    saveStore(store);
    return { following, club };
  },

  // --- Events ---
  getEvents({ includeDrafts = false } = {}) {
    const store = getStore();
    return (
      includeDrafts
        ? store.events
        : store.events.filter((e) => e.status === "published")
    ).sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
  },

  getEventBySlug(slug) {
    return getStore().events.find((e) => e.slug === slug) || null;
  },

  getEventsByClub(clubId) {
    return getStore().events.filter((e) => e.clubId === clubId);
  },

  createEvent(payload) {
    const store = getStore();
    const slug =
      payload.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      Math.floor(Math.random() * 90 + 10);
    const newEvt = {
      _id: `evt_${Date.now()}`,
      clubId: payload.clubId,
      createdBy: store.currentUserId,
      title: payload.title,
      slug,
      description: payload.description,
      category: payload.category || "Workshop",
      poster:
        payload.poster ||
        "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80",
      venue: payload.venue || "Seminar Hall 1, Block A",
      startDate: payload.startDate,
      endDate: payload.endDate || payload.startDate,
      registrationDeadline: payload.registrationDeadline || payload.startDate,
      registrationRequired: true,
      capacity: Number(payload.capacity) || 60,
      registrationsCount: 0,
      price: Number(payload.price) || 0,
      status: "published",
      tags: payload.tags || [payload.category || "Campus"],
      accentColor: payload.accentColor || "#F4F4F5",
    };
    store.events.unshift(newEvt);
    saveStore(store);
    return newEvt;
  },

  updateEvent(eventId, patch) {
    const store = getStore();
    const idx = store.events.findIndex((e) => e._id === eventId);
    if (idx === -1) return null;
    store.events[idx] = { ...store.events[idx], ...patch };
    saveStore(store);
    return store.events[idx];
  },

  deleteEvent(eventId) {
    const store = getStore();
    store.events = store.events.filter((e) => e._id !== eventId);
    saveStore(store);
  },

  // --- Registrations & Bookmarks ---
  getRegistrations(userId) {
    const store = getStore();
    const uid = userId || store.currentUserId;
    return store.registrations.filter((r) => r.userId === uid);
  },

  getEventRegistrants(eventId) {
    const store = getStore();
    return store.registrations
      .filter((r) => r.eventId === eventId)
      .map((r) => ({
        ...r,
        user: store.users.find((u) => u._id === r.userId) || {
          name: "SGT Student",
          email: "student@sgtuniversity.ac.in",
          department: "CSE",
          year: "2nd Year",
          rollNo: "SGT25XXX",
        },
      }));
  },

  isRegistered(eventId) {
    const store = getStore();
    return store.registrations.some(
      (r) =>
        r.userId === store.currentUserId &&
        r.eventId === eventId &&
        r.status !== "cancelled"
    );
  },

  toggleRegister(eventId) {
    const store = getStore();
    const uid = store.currentUserId;
    const idx = store.registrations.findIndex(
      (r) => r.userId === uid && r.eventId === eventId
    );
    const evt = store.events.find((e) => e._id === eventId);
    let registered = false;
    if (idx >= 0) {
      store.registrations.splice(idx, 1);
      if (evt && evt.registrationsCount > 0) evt.registrationsCount -= 1;
      registered = false;
    } else {
      store.registrations.push({
        _id: `reg_${Date.now()}`,
        userId: uid,
        eventId,
        status: "registered",
        registeredAt: new Date().toISOString(),
        checkedInAt: null,
      });
      if (evt) evt.registrationsCount += 1;
      if (evt) {
        store.notifications.unshift({
          _id: `not_${Date.now()}`,
          userId: uid,
          type: "registration",
          title: `Registered: ${evt.title}`,
          message: `Confirmed for ${evt.venue}. Pass added to My Events.`,
          link: `/events/${evt.slug}`,
          read: false,
          createdAt: new Date().toISOString(),
        });
      }
      registered = true;
    }
    saveStore(store);
    return { registered, event: evt };
  },

  getBookmarks(userId) {
    const store = getStore();
    const uid = userId || store.currentUserId;
    return store.bookmarks.filter((b) => b.userId === uid);
  },

  isBookmarked(eventId) {
    const store = getStore();
    return store.bookmarks.some(
      (b) => b.userId === store.currentUserId && b.eventId === eventId
    );
  },

  toggleBookmark(eventId) {
    const store = getStore();
    const uid = store.currentUserId;
    const idx = store.bookmarks.findIndex(
      (b) => b.userId === uid && b.eventId === eventId
    );
    let bookmarked = false;
    if (idx >= 0) {
      store.bookmarks.splice(idx, 1);
      bookmarked = false;
    } else {
      store.bookmarks.push({
        _id: `bmk_${Date.now()}`,
        userId: uid,
        eventId,
        createdAt: new Date().toISOString(),
      });
      bookmarked = true;
    }
    saveStore(store);
    return bookmarked;
  },

  getSavedClubs(userId) {
    const store = getStore();
    const uid = userId || store.currentUserId;
    return (store.savedClubs || []).filter((s) => s.userId === uid);
  },

  toggleSaveClub(clubId) {
    const store = getStore();
    if (!Array.isArray(store.savedClubs)) store.savedClubs = [];
    const uid = store.currentUserId;
    const idx = store.savedClubs.findIndex(
      (s) => s.userId === uid && s.clubId === clubId
    );
    let saved = false;
    if (idx >= 0) {
      store.savedClubs.splice(idx, 1);
      saved = false;
    } else {
      store.savedClubs.push({
        _id: `savc_${Date.now()}`,
        userId: uid,
        clubId,
        createdAt: new Date().toISOString(),
      });
      saved = true;
    }
    saveStore(store);
    return saved;
  },

  // --- Announcements ---
  getAnnouncements(clubId) {
    const list = getStore().announcements;
    const filtered = clubId ? list.filter((a) => a.clubId === clubId) : list;
    return [...filtered].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  },

  createAnnouncement({ clubId, title, body, tag = "Update", pinned = false }) {
    const store = getStore();
    const user = this.getCurrentUser();
    const ann = {
      _id: `ann_${Date.now()}`,
      clubId,
      authorName: user.name,
      title,
      body,
      tag,
      pinned,
      createdAt: new Date().toISOString(),
    };
    store.announcements.unshift(ann);
    const club = this.getClubById(clubId);
    store.notifications.unshift({
      _id: `not_${Date.now()}`,
      userId: store.currentUserId,
      type: "announcement",
      title: `${club ? club.name : "Club"} posted: ${title}`,
      message: body.slice(0, 90),
      link: club ? `/clubs/${club.slug}` : "/home",
      read: false,
      createdAt: new Date().toISOString(),
    });
    saveStore(store);
    return ann;
  },

  // --- Notifications ---
  getNotifications() {
    const store = getStore();
    return [...store.notifications].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  },

  markNotificationRead(id) {
    const store = getStore();
    const n = store.notifications.find((item) => item._id === id);
    if (n) n.read = true;
    saveStore(store);
    return this.getNotifications();
  },

  markAllNotificationsRead() {
    const store = getStore();
    store.notifications.forEach((n) => {
      n.read = true;
    });
    saveStore(store);
    return this.getNotifications();
  },

  // --- Super Admin Moderation & Categories ---
  getCategories() {
    return getStore().categories;
  },

  addCategory(name, color = "#ECFDF5") {
    const store = getStore();
    const cat = {
      id: `cat_${Date.now()}`,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      count: 0,
      color,
    };
    store.categories.push(cat);
    saveStore(store);
    return store.categories;
  },

  deleteCategory(id) {
    const store = getStore();
    store.categories = store.categories.filter((c) => c.id !== id);
    saveStore(store);
    return store.categories;
  },

  getModerationQueue() {
    return getStore().moderationQueue;
  },

  resolveModeration(id, status) {
    const store = getStore();
    const item = store.moderationQueue.find((m) => m._id === id);
    if (item) item.status = status;
    saveStore(store);
    return store.moderationQueue;
  },

  // --- AI ClubSync Assistant Mock Engine ---
  queryAssistant(promptText) {
    const store = getStore();
    const q = (promptText || "").toLowerCase();
    const approvedClubs = store.clubs.filter((c) => c.status === "approved");
    const publishedEvents = store.events.filter((e) => e.status === "published");

    // Keyword matcher across SGT's 20 official clubs & events
    const topicMap = [
      {
        keys: ["art", "paint", "craft", "sketch", "draw", "pottery", "photo", "camera", "film", "cinema", "chitradhar", "artsy", "alankar", "kala kutir", "shutterbugs", "film talkies"],
        clubTags: ["Art", "Painting", "Art & Craft", "Photography", "Filmmaking", "Expression"],
        headline: "For art, craft, photography & filmmaking at SGT University, explore these societies:",
        tip: "Chitradhar, Artsy, Alankar, Kala Kutir, Film Talkies, and Shutterbugs host weekly studio sessions and Golden Hour photowalks.",
      },
      {
        keys: ["music", "sing", "guitar", "band", "instrument", "swarsidhhi", "musicity", "jam"],
        clubTags: ["Music", "Singing", "Instrumental", "Band"],
        headline: "Hit the Central Lawn & Auditorium stages with SGT's music collectives:",
        tip: "Swarsidhhi (Music & Singing) and Musicity (Instrumental Music) host Unplugged Lawn Jam every week.",
      },
      {
        keys: ["dance", "bhangra", "giddha", "classical", "kathak", "western", "hip-hop", "nritya", "majesty", "virsa"],
        clubTags: ["Classical Dance", "Western Dance", "Bhangra", "Giddha", "Hip-Hop"],
        headline: "Ready to dance? Here are SGT University's official dance troupes:",
        tip: "Join Nritya Aangan for classical & traditional dance, The Majesty for western dance, or Virsa for Bhangra & Giddha.",
      },
      {
        keys: ["theatre", "drama", "act", "nukkad", "stage", "antarang"],
        clubTags: ["Theatre", "Drama", "Acting"],
        headline: "Step onto the stage with Antarang — SGT's official theatre society:",
        tip: "Antarang meets every Tue & Fri at 4:30 PM in Auditorium Stage Wing B and welcomes freshers with zero prior experience.",
      },
      {
        keys: ["mun", "debate", "poetry", "story", "write", "literary", "book", "mannthan", "dastaan", "linguasphere"],
        clubTags: ["MUN", "Debate", "Poetry", "Storytelling", "Literary", "Writing"],
        headline: "Explore public speaking, debate & storytelling across SGT:",
        tip: "Check out Mannthan (MUN & Debate), Dastaan (Poetry & Storytelling), and Linguasphere (Literary).",
      },
      {
        keys: ["social", "service", "rotaract", "pehchaan", "happy", "wellness", "well-being", "council", "prabhandhan", "anubhooti", "cultural"],
        clubTags: ["Social Service", "Social Awareness", "Well-being", "Student Council", "Cultural Diversity"],
        headline: "Make an impact on campus and in the community with these SGT collectives:",
        tip: "Prabhandhan leads the Student Council, Rotaract Club & Pehchaan drive social service, Anubhooti celebrates diversity, and Happy Club supports student well-being.",
      },
      {
        keys: ["free", "fresher", "this week", "weekend", "today", "tomorrow", "recommend"],
        clubTags: ["MUN", "Theatre", "Music", "Photography", "Art"],
        headline: "Top fresher-friendly clubs & free events happening at SGT this week:",
        tip: "Every event below can be reserved in one click from your dashboard.",
      },
    ];

    const matchedRule = topicMap.find((rule) =>
      rule.keys.some((k) => q.includes(k))
    );

    let clubs = [];
    let events = [];

    if (matchedRule) {
      clubs = approvedClubs.filter(
        (c) =>
          c.tags.some((t) => matchedRule.clubTags.includes(t)) ||
          matchedRule.keys.some(
            (k) =>
              c.name.toLowerCase().includes(k) ||
              c.description.toLowerCase().includes(k) ||
              c.category.toLowerCase().includes(k)
          )
      );
      events = publishedEvents.filter(
        (e) =>
          e.tags.some((t) => matchedRule.clubTags.includes(t)) ||
          matchedRule.keys.some(
            (k) =>
              e.title.toLowerCase().includes(k) ||
              e.description.toLowerCase().includes(k)
          )
      );
    } else {
      // Fallback: match against user interests or top recruiting
      const user = this.getCurrentUser();
      const userKeys = (user?.interests || []).map((i) => i.toLowerCase());
      clubs = approvedClubs.filter((c) =>
        c.tags.some((t) => userKeys.some((uk) => t.toLowerCase().includes(uk)))
      );
      if (clubs.length === 0) clubs = approvedClubs.filter((c) => c.isRecruiting);
      events = publishedEvents.filter((e) => e.price === 0);
    }

    if (q.includes("free")) {
      events = publishedEvents.filter((e) => e.price === 0);
    }

    return {
      summary: matchedRule
        ? `${matchedRule.headline} ${matchedRule.tip}`
        : "Based on your SGT profile and campus activity this week, here are the best clubs and open events to jump into:",
      clubs: clubs.slice(0, 3),
      events: events.slice(0, 3),
    };
  },

  resetDemoData() {
    const fresh = createInitialState();
    saveStore(fresh);
    return fresh;
  },
};
