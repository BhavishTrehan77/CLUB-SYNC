import { useEffect, useState } from "react";
import { motion, useSpring } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useDevicePerformance } from "../../hooks/useDevicePerformance";

export default function CustomCursor() {
  const { isMobile, reducedMotion } = useDevicePerformance();
  const [visible, setVisible] = useState(false);
  const [variant, setVariant] = useState("default"); // default | interactive | card

  const x = useSpring(-100, { stiffness: 450, damping: 34, mass: 0.4 });
  const y = useSpring(-100, { stiffness: 450, damping: 34, mass: 0.4 });

  useEffect(() => {
    if (isMobile || reducedMotion) return;

    const handleMove = (e) => {
      setVisible(true);
      x.set(e.clientX);
      y.set(e.clientY);

      const target = e.target;
      if (target?.closest?.("[data-cursor='card']")) {
        setVariant("card");
      } else if (
        target?.closest?.("a, button, input, select, textarea, [role='button']")
      ) {
        setVariant("interactive");
      } else {
        setVariant("default");
      }
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [isMobile, reducedMotion, x, y]);

  if (isMobile || reducedMotion || !visible) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[95] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
      style={{ x, y }}
      animate={{
        width: variant === "default" ? 12 : variant === "interactive" ? 30 : 38,
        height: variant === "default" ? 12 : variant === "interactive" ? 30 : 38,
        borderRadius: "999px",
        backgroundColor:
          variant === "default"
            ? "rgba(17, 24, 39, 0.85)"
            : variant === "interactive"
            ? "rgba(16, 185, 129, 0.14)"
            : "rgba(236, 253, 245, 0.92)",
        border:
          variant === "default"
            ? "1.5px solid rgba(255,255,255,0.85)"
            : "1.5px solid rgba(16, 185, 129, 0.65)",
      }}
      transition={{ type: "spring", stiffness: 360, damping: 26 }}
    >
      {variant === "card" && (
        <motion.div
          initial={{ scale: 0.5, rotate: -20, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          className="flex items-center justify-center text-[#0D9488]"
        >
          <Sparkles className="w-4 h-4 fill-[#10B981]/25" />
        </motion.div>
      )}
    </motion.div>
  );
}
