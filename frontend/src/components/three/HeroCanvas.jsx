import { lazy, Suspense } from "react";
import { useDevicePerformance } from "../../hooks/useDevicePerformance";
import { Calendar, Code2, Camera, Music, Megaphone, Paintbrush } from "lucide-react";

const LazyHeroScene = lazy(() => import("./HeroScene"));

function StaticCampusFallback() {
  const badges = [
    { icon: Code2, label: "ByteForge", bg: "#ECFDF5", pos: "top-8 right-8" },
    { icon: Megaphone, label: "Events", bg: "#FFF1F2", pos: "top-16 left-8" },
    { icon: Calendar, label: "Dec 2026", bg: "#FFFFFF", pos: "bottom-16 right-8" },
    { icon: Camera, label: "ShutterBug", bg: "#F4F4F5", pos: "bottom-8 left-8" },
    { icon: Music, label: "Rhythm", bg: "#F0FDFA", pos: "top-1/2 right-6" },
    { icon: Paintbrush, label: "Pixel&Ink", bg: "#FEF3C7", pos: "top-1/3 left-1/3" },
  ];

  return (
    <div
      aria-hidden="true"
      className="relative w-full h-full min-h-[340px] flex items-center justify-center overflow-hidden"
    >
      {badges.map((b, i) => {
        const Icon = b.icon;
        return (
          <div
            key={i}
            style={{ backgroundColor: b.bg }}
            className={`absolute ${b.pos} rounded-xl border border-[#E5E7EB] zine-shadow-sm px-3.5 py-2 flex items-center gap-2 text-xs font-semibold text-[#111827]`}
          >
            <Icon className="w-4 h-4 text-[#10B981]" />
            {b.label}
          </div>
        );
      })}
    </div>
  );
}

export default function HeroCanvas() {
  const { canRender3D, dpr } = useDevicePerformance();

  if (!canRender3D) {
    return <StaticCampusFallback />;
  }

  return (
    <Suspense fallback={<StaticCampusFallback />}>
      <LazyHeroScene dpr={dpr} />
    </Suspense>
  );
}
