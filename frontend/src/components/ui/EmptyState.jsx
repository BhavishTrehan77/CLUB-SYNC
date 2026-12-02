export function SkeletonCard() {
  return (
    <div className="zine-card p-5 animate-pulse">
      <div className="h-36 rounded-lg bg-[var(--surface-alt)] border border-[var(--border)] mb-4" />
      <div className="h-4 w-24 rounded bg-[var(--surface-alt)] mb-3" />
      <div className="h-6 w-3/4 rounded bg-[var(--surface-alt)] mb-2" />
      <div className="h-4 w-full rounded bg-[var(--surface-alt)] mb-1.5" />
      <div className="h-4 w-2/3 rounded bg-[var(--surface-alt)]" />
    </div>
  );
}

export function EmptyState({
  title = "Nothing spotted on campus yet",
  description = "Try clearing a filter or ask the ClubSync AI scout for fresher-friendly recommendations.",
  actionLabel,
  onAction,
}) {
  return (
    <div className="zine-card p-8 md:p-12 text-center flex flex-col items-center justify-center max-w-lg mx-auto">
      <svg
        width="104"
        height="84"
        viewBox="0 0 104 84"
        fill="none"
        aria-hidden="true"
        className="mb-4"
      >
        <rect
          x="10"
          y="14"
          width="84"
          height="58"
          rx="12"
          fill="#F4F4F5"
          stroke="#E5E7EB"
          strokeWidth="2"
        />
        <rect
          x="18"
          y="8"
          width="68"
          height="58"
          rx="12"
          fill="#FFFFFF"
          stroke="#D1D5DB"
          strokeWidth="2"
        />
        <circle cx="52" cy="37" r="14" fill="#ECFDF5" stroke="#10B981" strokeWidth="2" />
        <path d="M62 47L73 58" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M46 37H58" stroke="#111827" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <h3 className="font-display text-xl font-bold tracking-tight mb-2">{title}</h3>
      <p className="text-sm text-[var(--ink-muted)] mb-5 max-w-sm">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="zine-btn bg-[var(--ink)] text-[var(--bg)] px-5 py-2.5 text-xs font-mono-label uppercase tracking-wider font-semibold cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
