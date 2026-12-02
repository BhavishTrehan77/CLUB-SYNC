import { useId } from "react";

export function ClubSyncLogo({ size = 36, className = "" }) {
  const gradId = useId();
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
        <linearGradient
          id={gradId}
          x1="4"
          y1="4"
          x2="36"
          y2="36"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="var(--accent)" />
          <stop offset="100%" stopColor="var(--accent-secondary)" />
        </linearGradient>
      </defs>
      {/* Clean outer kinetic ring */}
      <path
        d="M8.5 23.5C6.8 17.8 10.1 11.4 15.8 9.2C20.2 7.5 25.1 8.8 28 12.2"
        stroke="var(--accent)"
        strokeOpacity="0.28"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M31.5 16.5C33.2 22.2 29.9 28.6 24.2 30.8C19.8 32.5 14.9 31.2 12 27.8"
        stroke="var(--accent-secondary)"
        strokeOpacity="0.45"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* 4-point editorial campus star emblem */}
      <path
        d="M20 4.5L23.6 16.4L35.5 20L23.6 23.6L20 35.5L16.4 23.6L4.5 20L16.4 16.4L20 4.5Z"
        fill={`url(#${gradId})`}
      />
      <circle cx="20" cy="20" r="2.2" fill="var(--bg)" />
    </svg>
  );
}

export function SgtLogoBadge({ className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] px-2.5 py-0.5 shadow-xs ${className}`}
    >
      <img
        src="/sgt-logo.jpg"
        alt="SGT University Gurugram crest"
        className="w-4 h-4 rounded-full object-contain bg-white"
      />
      <span className="text-[11px] font-semibold text-[var(--ink)]">
        SGT University
      </span>
    </span>
  );
}
