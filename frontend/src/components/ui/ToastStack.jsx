import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Sparkles } from "lucide-react";
import { useApp } from "../../context/AppContext";

export function ToastStack() {
  const { toasts } = useApp();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-[85] flex flex-col gap-2.5 max-w-xs w-full pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const bg =
            toast.tone === "accent"
              ? "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
              : toast.tone === "lime"
              ? "bg-[var(--emerald-soft)] text-[var(--emerald-ink)] border-[var(--emerald)]/30"
              : "bg-[var(--surface)] text-[var(--ink)] border-[var(--border)]";

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 20, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 16, scale: 0.95 }}
              className={`pointer-events-auto rounded-xl border zine-shadow-sm px-4 py-3 flex items-center gap-2.5 text-sm font-medium ${bg}`}
            >
              {toast.tone === "accent" ? (
                <Sparkles className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span className="leading-snug">{toast.message}</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

const CONFETTI_COLORS = ["#4A1525", "#8B5CF6", "#C87965", "#C4B5FD", "#10B981"];

export function ConfettiBurst() {
  const { confettiBurst } = useApp();
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    if (!confettiBurst) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const batch = Array.from({ length: 24 }).map((_, i) => ({
      id: `${confettiBurst}_${i}`,
      x: (Math.random() - 0.5) * 300,
      y: -(Math.random() * 210 + 50),
      rot: Math.random() * 480 - 240,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      size: Math.random() * 6 + 6,
    }));
    setParticles(batch);
    const timer = setTimeout(() => setParticles([]), 1200);
    return () => clearTimeout(timer);
  }, [confettiBurst]);

  if (!particles.length) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[98] flex items-center justify-center overflow-hidden"
    >
      {particles.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 30, opacity: 1, rotate: 0, scale: 1 }}
          animate={{
            x: p.x,
            y: p.y + 160,
            opacity: 0,
            rotate: p.rot,
            scale: 0.65,
          }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: "4px",
          }}
          className="absolute"
        />
      ))}
    </div>
  );
}
