export function getEventTypePillStyle(category) {
  switch (category) {
    case "Workshop":
      return {
        backgroundColor: "var(--emerald-soft)",
        color: "var(--emerald-ink)",
        borderColor: "rgba(16, 185, 129, 0.25)",
      };
    case "Competition":
      return {
        backgroundColor: "var(--rose-soft)",
        color: "var(--rose-ink)",
        borderColor: "rgba(190, 18, 60, 0.24)",
      };
    case "Hackathon":
      return {
        backgroundColor: "var(--accent-soft)",
        color: "var(--ink-heading)",
        borderColor: "var(--accent-soft-border)",
      };
    case "Fest":
      return {
        backgroundColor: "var(--amber-soft)",
        color: "var(--amber-ink)",
        borderColor: "rgba(217, 119, 6, 0.26)",
      };
    case "Audition":
      return {
        backgroundColor: "var(--teal-soft)",
        color: "var(--teal-ink)",
        borderColor: "var(--accent-soft-border)",
      };
    default:
      return {
        backgroundColor: "var(--surface-alt)",
        color: "var(--ink)",
        borderColor: "var(--border)",
      };
  }
}
