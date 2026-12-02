export function SkeletonCard() {
  return (
    <div className="editorial-card p-5 animate-pulse">
      <div className="h-36 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] mb-4" />
      <div className="h-4 w-24 rounded bg-[var(--surface-alt)] mb-3" />
      <div className="h-6 w-3/4 rounded bg-[var(--surface-alt)] mb-2" />
      <div className="h-4 w-full rounded bg-[var(--surface-alt)] mb-1.5" />
      <div className="h-4 w-2/3 rounded bg-[var(--surface-alt)]" />
    </div>
  );
}

export function EmptyState({
  title = "Nothing spotted on campus yet",
  description = "Try clearing a filter or ask the ClubSync AI Assistant for fresher-friendly recommendations.",
  actionLabel,
  onAction,
}) {
  return (
    <div className="editorial-card p-8 md:p-12 text-center flex flex-col items-center justify-center max-w-lg mx-auto">
      <div className="w-14 h-14 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-soft-border)] flex items-center justify-center mb-4">
        <svg
          width="28"
          height="28"
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="12.5" cy="12.5" r="7.5" stroke="var(--accent-highlight)" strokeWidth="2" />
          <path d="M18 18L23.5 23.5" stroke="var(--accent-highlight)" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </div>
      <h3 className="font-display text-xl font-bold tracking-tight text-[var(--ink-heading)] mb-2">
        {title}
      </h3>
      <p className="text-sm text-[var(--ink-muted)] mb-5 max-w-sm leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="editorial-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] px-5 py-2.5 text-xs font-semibold cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
