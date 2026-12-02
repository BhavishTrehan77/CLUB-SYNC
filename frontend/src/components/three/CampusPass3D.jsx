import { lazy, Suspense } from "react";
import { useDevicePerformance } from "../../hooks/useDevicePerformance";
import { Award } from "lucide-react";

const LazyPass = lazy(() => import("./CampusPassScene"));

export default function CampusPass3D({ user }) {
  const { canRender3D, dpr } = useDevicePerformance();

  return (
    <div className="relative h-48 sm:h-52 w-full rounded-2xl border border-[var(--border)] bg-[#F4F4F5] dark:bg-[#1A1A1F] overflow-hidden flex items-center justify-center">
      {canRender3D ? (
        <Suspense
          fallback={
            <div className="text-xs font-medium text-[var(--ink-muted)]">
              Loading 3D Pass...
            </div>
          }
        >
          <LazyPass accent="#18181B" dpr={dpr} />
        </Suspense>
      ) : (
        <div className="p-4 flex items-center gap-3 text-[var(--ink)]">
          <Award className="w-8 h-8 text-[#10B981]" />
          <div>
            <div className="font-display font-bold text-sm">{user?.name}</div>
            <div className="text-[11px] font-medium">{user?.rollNo} · Verified</div>
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-medium text-[#111827] bg-white/92 backdrop-blur-sm border border-[#E5E7EB] rounded-lg px-3 py-1">
        <span>{user?.rollNo || "SGT24CSE089"}</span>
        <span className="text-[#0D9488] font-semibold">Drag 3D Pass</span>
      </div>
    </div>
  );
}
