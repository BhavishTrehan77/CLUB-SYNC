export function extractId(value) {
  if (!value) return "";
  if (typeof value === "object") {
    return value._id ? String(value._id) : "";
  }
  return String(value);
}

export function formatEventDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export function formatEventDay(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function formatEventTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function toLocalDatetimeInputValue(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function getDeadlineUrgency(deadlineIso) {
  if (!deadlineIso) return { label: "Open", urgent: false };
  const now = new Date();
  const target = new Date(deadlineIso);
  if (Number.isNaN(target.getTime())) return { label: "Open", urgent: false };
  const diffMs = target - now;
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));
  if (diffHours <= 0) return { label: "Closed", urgent: false, closed: true };
  if (diffHours < 24) return { label: `Closes in ${diffHours}h`, urgent: true, closed: false };
  const days = Math.ceil(diffHours / 24);
  if (days <= 3) return { label: `${days}d left`, urgent: true, closed: false };
  return { label: `${days}d left`, urgent: false, closed: false };
}

export function downloadEventIcs(event, clubName) {
  const formatIcsDate = (iso) =>
    new Date(iso).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//UniVibe//Campus//EN",
    "BEGIN:VEVENT",
    `UID:${event._id}@univibe.campus`,
    `DTSTAMP:${formatIcsDate(new Date().toISOString())}`,
    `DTSTART:${formatIcsDate(event.startDate)}`,
    `DTEND:${formatIcsDate(event.endDate || event.startDate)}`,
    `SUMMARY:${event.title} (${clubName || "Campus Club"})`,
    `LOCATION:${event.venue}`,
    `DESCRIPTION:${(event.description || "").replace(/\n/g, " ")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${event.slug || "event"}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
