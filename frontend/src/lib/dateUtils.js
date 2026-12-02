export function formatEventDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export function formatEventDay(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function formatEventTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function getDeadlineUrgency(deadlineIso) {
  const now = new Date("2026-12-02T10:00:00.000Z");
  const target = new Date(deadlineIso);
  const diffMs = target - now;
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));
  if (diffHours <= 0) return { label: "Closed", urgent: false };
  if (diffHours < 24) return { label: `Closes in ${diffHours}h`, urgent: true };
  const days = Math.ceil(diffHours / 24);
  if (days <= 3) return { label: `${days}d left`, urgent: true };
  return { label: `${days}d left`, urgent: false };
}

export function downloadEventIcs(event, clubName) {
  const formatIcsDate = (iso) =>
    new Date(iso).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ClubSync//SGT University//EN",
    "BEGIN:VEVENT",
    `UID:${event._id}@clubsync.sgtuniversity.ac.in`,
    `DTSTAMP:${formatIcsDate(new Date().toISOString())}`,
    `DTSTART:${formatIcsDate(event.startDate)}`,
    `DTEND:${formatIcsDate(event.endDate || event.startDate)}`,
    `SUMMARY:${event.title} (${clubName || "SGT Club"})`,
    `LOCATION:${event.venue}, SGT University, Gurugram`,
    `DESCRIPTION:${event.description.replace(/\n/g, " ")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${event.slug}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
