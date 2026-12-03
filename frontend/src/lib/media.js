import { API_ORIGIN } from "./api";

export const DEFAULT_CLUB_COVER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2b1820"/>
          <stop offset="55%" stop-color="#6e283b"/>
          <stop offset="100%" stop-color="#d46a4c"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="600" fill="url(#g)"/>
      <circle cx="960" cy="140" r="180" fill="#ffffff" fill-opacity="0.08"/>
      <circle cx="240" cy="480" r="220" fill="#ffffff" fill-opacity="0.06"/>
    </svg>`
  );

export function isImageSource(value) {
  if (typeof value !== "string") return false;
  const v = value.trim();
  return (
    v.startsWith("http://") ||
    v.startsWith("https://") ||
    v.startsWith("/api/uploads/") ||
    v.startsWith("/uploads/") ||
    v.startsWith("data:image/")
  );
}

export function resolveMediaUrl(value) {
  if (typeof value !== "string") return "";
  const v = value.trim();
  if (!v) return "";
  if (
    v.startsWith("http://") ||
    v.startsWith("https://") ||
    v.startsWith("data:image/")
  ) {
    return v;
  }
  if (v.startsWith("/")) {
    return API_ORIGIN ? `${API_ORIGIN}${v}` : v;
  }
  return v;
}

export function getClubCoverUrl(coverImage) {
  const resolved = resolveMediaUrl(coverImage);
  return resolved || DEFAULT_CLUB_COVER;
}

export function getClubInitials(name, logo) {
  if (typeof logo === "string" && logo.trim() && !isImageSource(logo)) {
    return logo.trim().slice(0, 6);
  }
  const initials = (name || "CL")
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return initials || "CL";
}
