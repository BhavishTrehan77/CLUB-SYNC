import { INTEREST_OPTIONS } from "../data/users";
import { INITIAL_CATEGORIES } from "../data/notifications";
import { extractId } from "./dateUtils";

export const AUTH_SESSION_KEY = "clubsync_auth_session";
export const DATA_SYNC_CHANNEL = "clubsync_data_sync";
export const DATA_SYNC_STORAGE_KEY = "clubsync_data_sync_ts";

let syncBroadcastChannel = null;
function emitDataSyncSignal(path) {
  if (typeof window === "undefined") return;
  try {
    if (typeof BroadcastChannel !== "undefined") {
      if (!syncBroadcastChannel) {
        syncBroadcastChannel = new BroadcastChannel(DATA_SYNC_CHANNEL);
      }
      syncBroadcastChannel.postMessage({ type: "mutated", path, at: Date.now() });
    }
  } catch {
    // Ignore BroadcastChannel errors in restricted contexts
  }
  try {
    window.localStorage.setItem(DATA_SYNC_STORAGE_KEY, `${Date.now()}:${path}`);
  } catch {
    // Ignore storage quota / privacy errors
  }
}

// Support optional VITE_API_BASE_URL (/api/v1) or VITE_API_ORIGIN (https://api.example.com)
const RAW_BASE = (
  import.meta.env.VITE_API_ORIGIN ||
  import.meta.env.VITE_API_BASE_URL ||
  ""
).replace(/\/$/, "");

const API_ROOT = RAW_BASE.endsWith("/api/v1")
  ? RAW_BASE.slice(0, -3)
  : RAW_BASE.endsWith("/api")
  ? RAW_BASE
  : `${RAW_BASE}/api`;

export const API_ORIGIN = RAW_BASE
  ? RAW_BASE.replace(/\/api(\/v1)?$/, "")
  : "";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/gif",
]);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

const GUEST_USER = {
  _id: null,
  name: "Guest Student",
  email: "",
  role: "student",
  registrationNumber: "",
  department: "University Campus",
  year: "Visitor",
  interests: ["Art", "Photography", "Music"],
  avatarInitials: "GS",
  managedClubs: [],
};

export function getGuestUser() {
  return { ...GUEST_USER };
}

export function readStoredAuthSession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.accessToken && parsed?.user ? parsed : null;
  } catch {
    window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    return null;
  }
}

export function writeStoredAuthSession(session) {
  if (typeof window === "undefined") return;
  if (!session) {
    window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    return;
  }
  window.sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
}

let sessionExpiredHandler = null;
export function registerSessionExpiredHandler(handler) {
  sessionExpiredHandler = handler;
}

async function parseJsonSafe(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

let refreshInFlight = null;

async function tryRefreshSession() {
  const session = readStoredAuthSession();
  if (!session?.refreshToken) return null;

  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const res = await fetch(`${API_ROOT}/v1/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: session.refreshToken }),
        });
        const payload = await parseJsonSafe(res);
        if (!res.ok || !payload || payload.success === false || !payload.data?.accessToken) {
          return null;
        }
        const nextSession = {
          accessToken: payload.data.accessToken,
          refreshToken: payload.data.refreshToken || session.refreshToken,
          user: payload.data.user || session.user,
        };
        writeStoredAuthSession(nextSession);
        return nextSession;
      } catch {
        return null;
      } finally {
        refreshInFlight = null;
      }
    })();
  }

  return refreshInFlight;
}

async function httpRequest(path, { method = "GET", body, auth = false, retry = true } = {}) {
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const headers = {};
  if (body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  const session = auth ? readStoredAuthSession() : null;
  if (auth) {
    if (!session?.accessToken) {
      throw new Error("Please sign in to continue.");
    }
    headers.Authorization = `Bearer ${session.accessToken}`;
  }

  const response = await fetch(`${API_ROOT}${path}`, {
    method,
    headers,
    body: body !== undefined ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  if (response.status === 401 && auth && retry) {
    const refreshed = await tryRefreshSession();
    if (refreshed?.accessToken) {
      return httpRequest(path, { method, body, auth, retry: false });
    }
    writeStoredAuthSession(null);
    if (typeof sessionExpiredHandler === "function") {
      sessionExpiredHandler();
    }
  }

  const payload = await parseJsonSafe(response);
  if (!response.ok || !payload || payload.success === false) {
    throw new Error(
      payload?.message || `Request failed with status ${response.status}.`
    );
  }

  if (
    method !== "GET" &&
    !path.startsWith("/v1/login") &&
    !path.startsWith("/v1/Register") &&
    !path.startsWith("/v1/refresh") &&
    !path.startsWith("/v1/logout") &&
    !path.startsWith("/uploads")
  ) {
    emitDataSyncSignal(path);
  }

  return payload;
}

function buildQuery(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  });
  const str = searchParams.toString();
  return str ? `?${str}` : "";
}

export const api = {
  getInterestOptions() {
    return INTEREST_OPTIONS;
  },

  // --- Auth & Account ---
  async loginAccount({ email, password }) {
    const payload = await httpRequest("/v1/login", {
      method: "POST",
      body: { email, password },
    });
    return payload.data;
  },

  async registerAccount({ name, email, password, registrationNumber }) {
    const payload = await httpRequest("/v1/Register", {
      method: "POST",
      body: { name, email, password, registrationNumber },
    });
    return payload.data;
  },

  async requestPasswordReset(email) {
    const payload = await httpRequest("/v1/forgot", {
      method: "POST",
      body: { email },
    });
    return payload.data;
  },

  async resetPassword(token, newPassword) {
    const payload = await httpRequest(`/v1/reset/${encodeURIComponent(token)}`, {
      method: "POST",
      body: { newPassword },
    });
    return payload.data;
  },

  async getMe() {
    const payload = await httpRequest("/v1/me", { auth: true });
    return payload.data.user;
  },

  async updateMyInterests(interests) {
    const payload = await httpRequest("/v1/me/interests", {
      method: "PATCH",
      body: { interests },
      auth: true,
    });
    return payload.data.user;
  },

  async logoutAccount() {
    try {
      await httpRequest("/v1/logout", { method: "POST", auth: true, retry: false });
    } catch {
      // Ignore network/token errors during logout cleanup
    }
  },

  // --- Clubs ---
  async getClubs(params = {}) {
    const query = buildQuery({ limit: 50, ...params });
    const payload = await httpRequest(`/clubs/all${query}`);
    return payload.clubs || payload.response || [];
  },

  async getPendingClubs(params = {}) {
    const query = buildQuery({ limit: 50, ...params });
    const payload = await httpRequest(`/clubs/pending${query}`, { auth: true });
    return payload.clubs || [];
  },

  async getMyClubsOwnedOrManaged() {
    const payload = await httpRequest("/clubs", { auth: true });
    return payload.response || [];
  },

  async getClubBySlug(slug) {
    const payload = await httpRequest(`/clubs/slug/${encodeURIComponent(slug)}`);
    return payload.club;
  },

  async createClubApplication(data) {
    const payload = await httpRequest("/clubs", {
      method: "POST",
      body: data,
      auth: true,
    });
    return payload.club;
  },

  async updateClub(clubId, patch) {
    const payload = await httpRequest(`/clubs/${encodeURIComponent(clubId)}`, {
      method: "PATCH",
      body: patch,
      auth: true,
    });
    return payload.club;
  },

  async uploadImage(file) {
    if (!file) {
      throw new Error("Please choose an image file to upload.");
    }
    if (!ALLOWED_IMAGE_TYPES.has((file.type || "").toLowerCase())) {
      throw new Error("Please choose a PNG, JPG, WEBP, or GIF image.");
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error("Image must be 5 MB or smaller.");
    }
    const formData = new FormData();
    formData.append("image", file);
    const payload = await httpRequest("/uploads/image", {
      method: "POST",
      body: formData,
      auth: true,
    });
    return payload.data?.url || "";
  },

  // --- Super Admin: Club Approvals, Users & Club Admin Assignments ---
  async reviewClubApplication(clubId, decision, rejectionReason = "") {
    const endpoint =
      decision === "approved"
        ? `/admin/appClub/${encodeURIComponent(clubId)}`
        : `/admin/rejClub/${encodeURIComponent(clubId)}`;
    const payload = await httpRequest(endpoint, {
      method: "PATCH",
      body: decision === "rejected" ? { rejectionReason } : undefined,
      auth: true,
    });
    return payload.data;
  },

  async getAdminUsers(params = {}) {
    const query = buildQuery(params);
    const payload = await httpRequest(`/admin/users${query}`, { auth: true });
    return payload.data;
  },

  async updateAdminUserRole(userId, role) {
    const payload = await httpRequest(`/admin/users/${encodeURIComponent(userId)}/role`, {
      method: "PATCH",
      body: { role },
      auth: true,
    });
    return payload.data;
  },

  async getAdminAssignments(params = {}) {
    const query = buildQuery(params);
    const payload = await httpRequest(`/admin/assignments${query}`, { auth: true });
    return payload.data || [];
  },

  async assignClubAdmin(clubId, userId, autoPromote = false) {
    const payload = await httpRequest(`/admin/clubs/${encodeURIComponent(clubId)}/admins`, {
      method: "POST",
      body: { userId, autoPromote },
      auth: true,
    });
    return payload.data;
  },

  async removeClubAdmin(clubId, userId, demoteIfNoClubs = false) {
    const query = demoteIfNoClubs ? "?demoteIfNoClubs=true" : "";
    const payload = await httpRequest(
      `/admin/clubs/${encodeURIComponent(clubId)}/admins/${encodeURIComponent(userId)}${query}`,
      { method: "DELETE", auth: true }
    );
    return payload.data;
  },

  // --- Memberships ---
  async getMyMemberships() {
    const payload = await httpRequest("/membership/my-memberships", { auth: true });
    return payload.memberships || [];
  },

  async submitClubMembership(clubId, applicationData) {
    const payload = await httpRequest(`/membership/${encodeURIComponent(clubId)}/join`, {
      method: "POST",
      body: applicationData,
      auth: true,
    });
    return payload.membership;
  },

  async leaveOrWithdrawClub(clubId) {
    await httpRequest(`/membership/${encodeURIComponent(clubId)}/leave`, {
      method: "DELETE",
      auth: true,
    });
    return { removed: true };
  },

  async getPendingMembershipRequests(clubId = "") {
    const query = buildQuery({ clubId, limit: 50 });
    const payload = await httpRequest(`/membership/admin/membership-requests${query}`, {
      auth: true,
    });
    return payload.requests || [];
  },

  async getClubMembers(clubId, params = {}) {
    const query = buildQuery({ limit: 50, ...params });
    const payload = await httpRequest(
      `/membership/admin/clubs/${encodeURIComponent(clubId)}/members${query}`,
      { auth: true }
    );
    return payload.members || [];
  },

  async reviewMembershipRequest(membershipId, decision) {
    const action = decision === "active" ? "approve" : "reject";
    const payload = await httpRequest(
      `/membership/admin/membership-requests/${encodeURIComponent(membershipId)}/${action}`,
      { method: "PATCH", auth: true }
    );
    return payload.membership;
  },

  // --- Events ---
  async getEvents(params = {}) {
    const query = buildQuery({ limit: 50, ...params });
    const payload = await httpRequest(`/events${query}`);
    return payload.data || [];
  },

  async getMyEvents(params = {}) {
    const query = buildQuery({ limit: 50, ...params });
    const payload = await httpRequest(`/events/myEvents${query}`, { auth: true });
    return payload.data || [];
  },

  async getEventBySlug(slug) {
    const payload = await httpRequest(`/events/slug/${encodeURIComponent(slug)}`);
    return payload.data;
  },

  async createEvent(data) {
    const payload = await httpRequest("/events/createEvent", {
      method: "POST",
      body: data,
      auth: true,
    });
    return payload.data;
  },

  async updateEvent(eventId, patch) {
    const payload = await httpRequest(`/events/${encodeURIComponent(eventId)}`, {
      method: "PATCH",
      body: patch,
      auth: true,
    });
    return payload.data;
  },

  async deleteEvent(eventId) {
    const payload = await httpRequest(`/events/${encodeURIComponent(eventId)}`, {
      method: "DELETE",
      auth: true,
    });
    return payload.data;
  },

  // --- Registrations ---
  async getMyRegistrations() {
    const payload = await httpRequest("/register/my-registrations", { auth: true });
    return payload.data || [];
  },

  async registerForEvent(eventId) {
    const payload = await httpRequest(`/register/${encodeURIComponent(eventId)}/register`, {
      method: "POST",
      auth: true,
    });
    return payload.data;
  },

  async cancelEventRegistration(eventId) {
    const payload = await httpRequest(`/register/${encodeURIComponent(eventId)}/delete`, {
      method: "DELETE",
      auth: true,
    });
    return payload.data;
  },

  async getEventRegistrants(eventId, params = {}) {
    const query = buildQuery({ limit: 100, ...params });
    const payload = await httpRequest(
      `/register/${encodeURIComponent(eventId)}/registrations${query}`,
      { auth: true }
    );
    return payload.data || [];
  },

  async checkInRegistrant(eventId, registrationId) {
    const payload = await httpRequest(
      `/register/${encodeURIComponent(eventId)}/registrations/${encodeURIComponent(
        registrationId
      )}/checkin`,
      { method: "PATCH", auth: true }
    );
    return payload.data;
  },

  // --- Bookmarks (Events & Clubs) ---
  async getBookmarks() {
    const payload = await httpRequest("/bookmarks", { auth: true });
    return payload.data || { eventBookmarks: [], clubBookmarks: [] };
  },

  async addBookmark(targetType, targetId) {
    const payload = await httpRequest("/bookmarks", {
      method: "POST",
      body: { targetType, targetId },
      auth: true,
    });
    return payload.data;
  },

  async removeBookmark(targetType, targetId) {
    const payload = await httpRequest(
      `/bookmarks/${encodeURIComponent(targetType)}/${encodeURIComponent(targetId)}`,
      { method: "DELETE", auth: true }
    );
    return payload.data;
  },

  // --- Announcements, Notifications & Reports ---
  async getAnnouncements(params = {}) {
    const query = buildQuery({ limit: 30, ...params });
    const payload = await httpRequest(`/announcements${query}`);
    return payload.data || [];
  },

  async createAnnouncement(data) {
    const payload = await httpRequest("/announcements", {
      method: "POST",
      body: data,
      auth: true,
    });
    return payload.data;
  },

  async deleteAnnouncement(announcementId) {
    const payload = await httpRequest(`/announcements/${encodeURIComponent(announcementId)}`, {
      method: "DELETE",
      auth: true,
    });
    return payload.data;
  },

  async getNotifications(params = {}) {
    const query = buildQuery({ limit: 30, ...params });
    const payload = await httpRequest(`/notifications${query}`, { auth: true });
    return {
      notifications: payload.data || [],
      unreadCount: payload.unreadCount || 0,
    };
  },

  async markNotificationRead(notificationId) {
    const payload = await httpRequest(
      `/notifications/${encodeURIComponent(notificationId)}/read`,
      { method: "PATCH", auth: true }
    );
    return payload.data;
  },

  async markAllNotificationsRead() {
    const payload = await httpRequest("/notifications/read-all", {
      method: "PATCH",
      auth: true,
    });
    return payload.data;
  },

  async submitReport(data) {
    const payload = await httpRequest("/reports", {
      method: "POST",
      body: data,
      auth: true,
    });
    return payload.data;
  },

  async getReports(params = {}) {
    const query = buildQuery({ limit: 30, ...params });
    const payload = await httpRequest(`/reports${query}`, { auth: true });
    return payload.data || [];
  },

  async resolveReport(reportId, status) {
    const payload = await httpRequest(`/reports/${encodeURIComponent(reportId)}`, {
      method: "PATCH",
      body: { status },
      auth: true,
    });
    return payload.data;
  },

  getInitialClientExtras() {
    return {
      categories: INITIAL_CATEGORIES,
    };
  },

  // --- Backend Gemini AI (Campus Agent + RAG) ---
  async getAiStatus() {
    const payload = await httpRequest("/ai/status");
    return payload.data;
  },

  async getAiDocuments() {
    const payload = await httpRequest("/ai/documents", { auth: true });
    return payload.data || [];
  },

  async askCampusAI({ query, history = [] }) {
    const hasToken = Boolean(readStoredAuthSession()?.accessToken);
    const payload = await httpRequest("/ai/campus-ai", {
      method: "POST",
      body: { query, history },
      auth: hasToken,
    });
    return payload.data;
  },

  async askRagAI({ query, advanced = true }) {
    const endpoint = advanced ? "/ai/advanced-rag" : "/ai/ragAns";
    const payload = await httpRequest(endpoint, {
      method: "POST",
      body: { query },
    });
    return payload.data;
  },

  async ingestAiPdf(file) {
    if (!file) {
      throw new Error("Please select a PDF file.");
    }
    const formData = new FormData();
    formData.append("file", file);
    const payload = await httpRequest("/ai/ingest", {
      method: "POST",
      body: formData,
      auth: true,
    });
    return payload;
  },

  // --- AI Campus Assistant (local client-side emergency fallback) ---
  queryAssistant(promptText, { clubs = [], events = [], userInterests = [] } = {}) {
    const q = (promptText || "").toLowerCase();
    const approvedClubs = clubs.filter((c) => c.status === "approved");
    const publishedEvents = events.filter((e) => e.status === "published");

    const topicMap = [
      {
        keys: ["art", "paint", "craft", "sketch", "draw", "pottery", "photo", "camera", "film", "cinema"],
        clubTags: ["Art", "Painting", "Art & Craft", "Photography", "Filmmaking", "Expression"],
        headline: "For art, craft, photography & filmmaking, explore these clubs:",
        tip: "Check their upcoming studio sessions and photowalks below.",
      },
      {
        keys: ["music", "sing", "guitar", "band", "instrument", "jam"],
        clubTags: ["Music", "Singing", "Instrumental", "Band"],
        headline: "Explore campus music collectives & jam nights:",
        tip: "Look out for open mic and acoustic sessions this week.",
      },
      {
        keys: ["dance", "bhangra", "giddha", "classical", "kathak", "western", "hip-hop"],
        clubTags: ["Classical Dance", "Western Dance", "Bhangra", "Giddha", "Hip-Hop"],
        headline: "Here are the campus dance societies:",
        tip: "Most dance crews hold open beginner sessions and auditions.",
      },
      {
        keys: ["theatre", "drama", "act", "nukkad", "stage"],
        clubTags: ["Theatre", "Drama", "Acting"],
        headline: "Step onto the stage with campus theatre societies:",
        tip: "Auditions and improv warmups are open to freshers.",
      },
      {
        keys: ["mun", "debate", "poetry", "story", "write", "literary", "book"],
        clubTags: ["MUN", "Debate", "Poetry", "Storytelling", "Literary", "Writing"],
        headline: "Explore public speaking, debate & storytelling clubs:",
        tip: "Parliamentary debates and open mics run weekly.",
      },
      {
        keys: ["tech", "code", "coding", "hack", "ai", "cyber", "robot", "startup", "entrepreneur"],
        clubTags: ["Technology", "Coding", "Robotics", "Entrepreneurship"],
        headline: "Explore technology, robotics & startup communities:",
        tip: "Hackathons and hands-on workshops are open for registration.",
      },
      {
        keys: ["free", "fresher", "this week", "weekend", "today", "tomorrow", "recommend"],
        clubTags: ["MUN", "Theatre", "Music", "Photography", "Art"],
        headline: "Top recruiting clubs & free events open right now:",
        tip: "Reserve a spot in one click from any event card.",
      },
    ];

    const matchedRule = topicMap.find((rule) =>
      rule.keys.some((k) => q.includes(k))
    );

    let matchedClubs = [];
    let matchedEvents = [];

    if (matchedRule) {
      matchedClubs = approvedClubs.filter(
        (c) =>
          (c.tags || []).some((t) => matchedRule.clubTags.includes(t)) ||
          matchedRule.keys.some(
            (k) =>
              (c.name || "").toLowerCase().includes(k) ||
              (c.description || "").toLowerCase().includes(k) ||
              (c.category || "").toLowerCase().includes(k)
          )
      );
      matchedEvents = publishedEvents.filter(
        (e) =>
          (e.tags || []).some((t) => matchedRule.clubTags.includes(t)) ||
          matchedRule.keys.some(
            (k) =>
              (e.title || "").toLowerCase().includes(k) ||
              (e.description || "").toLowerCase().includes(k) ||
              (e.category || "").toLowerCase().includes(k)
          )
      );
    } else {
      const userKeys = userInterests.map((i) => i.toLowerCase());
      matchedClubs = approvedClubs.filter((c) =>
        (c.tags || []).some((t) => userKeys.some((uk) => t.toLowerCase().includes(uk))) ||
        userKeys.some((uk) => (c.category || "").toLowerCase().includes(uk))
      );
      if (matchedClubs.length === 0) {
        matchedClubs = approvedClubs.filter((c) => c.isRecruiting);
      }
      matchedEvents = publishedEvents.filter((e) => (e.price || 0) === 0);
    }

    if (q.includes("free")) {
      matchedEvents = publishedEvents.filter((e) => (e.price || 0) === 0);
    }

    const knownClubIds = new Set(approvedClubs.map((c) => extractId(c._id)));
    matchedEvents = matchedEvents.filter((e) => !e.clubId || knownClubIds.has(extractId(e.clubId)));

    return {
      summary: matchedRule
        ? `${matchedRule.headline} ${matchedRule.tip}`
        : "Based on your interests and live campus listings, here are matching clubs and upcoming events:",
      clubs: matchedClubs.slice(0, 3),
      events: matchedEvents.slice(0, 3),
    };
  },
};
