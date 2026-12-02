export function getEventTypePillStyle(category) {
  switch (category) {
    case "Workshop":
      return {
        backgroundColor: "var(--emerald-soft)",
        color: "var(--emerald-ink)",
        borderColor: "rgba(16, 185, 129, 0.24)",
      };
    case "Competition":
      return {
        backgroundColor: "var(--rose-soft)",
        color: "var(--rose-ink)",
        borderColor: "rgba(244, 63, 94, 0.24)",
      };
    case "Hackathon":
      return {
        backgroundColor: "var(--accent-soft)",
        color: "var(--ink)",
        borderColor: "var(--border-strong)",
      };
    case "Fest":
      return {
        backgroundColor: "var(--amber-soft)",
        color: "var(--amber-ink)",
        borderColor: "rgba(245, 158, 11, 0.26)",
      };
    case "Audition":
      return {
        backgroundColor: "var(--teal-soft)",
        color: "var(--teal-ink)",
        borderColor: "rgba(13, 148, 136, 0.24)",
      };
    default:
      return {
        backgroundColor: "var(--surface-alt)",
        color: "var(--ink)",
        borderColor: "var(--border)",
      };
  }
}
