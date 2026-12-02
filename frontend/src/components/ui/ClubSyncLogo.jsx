export function ClubSyncLogo({ size = 36, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="clubsync-grad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#111827" />
          <stop offset="60%" stopColor="#0D9488" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#clubsync-grad)" />
      {/* Interlocking kinetic sync arcs */}
      <path
        d="M11.5 23.5C10.2 19.2 12.6 14.3 17 12.8C20.5 11.6 24.2 12.8 26.2 15.6"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M28.5 16.5C29.8 20.8 27.4 25.7 23 27.2C19.5 28.4 15.8 27.2 13.8 24.4"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeOpacity="0.92"
      />
      {/* Central 4-point campus spark */}
      <path
        d="M20 14.5L21.5 18.5L25.5 20L21.5 21.5L20 25.5L18.5 21.5L14.5 20L18.5 18.5L20 14.5Z"
        fill="#FFFFFF"
      />
      {/* Orbit nodes */}
      <circle cx="27.2" cy="14.2" r="2.1" fill="#A7F3D0" />
      <circle cx="12.8" cy="25.8" r="2.1" fill="#FDA4AF" />
    </svg>
  );
}

export function SgtLogoBadge({ className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#1A1A1F] border border-[#E5E7EB] dark:border-[#2E2E36] px-2.5 py-0.5 shadow-xs ${className}`}
    >
      <img
        src="/sgt-logo.jpg"
        alt="SGT University Gurugram crest"
        className="w-4 h-4 rounded-full object-contain bg-white"
      />
      <span className="text-[11px] font-semibold text-[#111827] dark:text-[#F9FAFB]">
        SGT University
      </span>
    </span>
  );
}
