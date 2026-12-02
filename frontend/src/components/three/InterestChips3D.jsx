import { motion } from "framer-motion";
import {
  Code2,
  Cpu,
  Palette,
  Music,
  Sparkles,
  Drama,
  Camera,
  Rocket,
  Trophy,
  HeartHandshake,
  Feather,
  Check,
} from "lucide-react";

const ICON_MAP = {
  Coding: Code2,
  Robotics: Cpu,
  Design: Palette,
  Music: Music,
  Dance: Sparkles,
  Drama: Drama,
  Photography: Camera,
  Entrepreneurship: Rocket,
  Sports: Trophy,
  NSS: HeartHandshake,
  Literary: Feather,
};

export default function InterestChips3D({
  options = [],
  selected = [],
  onToggle,
}) {
  return (
    <div
      className="grid grid-cols-2 sm:grid-cols-3 gap-3 py-2"
      style={{ perspective: "900px" }}
    >
      {options.map((opt, idx) => {
        const active = selected.includes(opt.id);
        const Icon = ICON_MAP[opt.id] || Sparkles;

        return (
          <motion.button
            key={opt.id}
            type="button"
            onClick={() => onToggle(opt.id)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: idx * 0.025 }}
            whileHover={{
              scale: 1.03,
              rotateX: -5,
              rotateY: 5,
              z: 16,
            }}
            whileTap={{ scale: 0.97 }}
            style={{
              backgroundColor: active ? opt.color : "var(--surface)",
              color: active ? "#111827" : "var(--ink)",
              transformStyle: "preserve-3d",
            }}
            className={`zine-btn px-3.5 py-3 flex items-center gap-2.5 font-display font-bold text-sm cursor-pointer text-left ${
              active ? "ring-2 ring-[#111827]" : ""
            }`}
          >
            <span
              className={`w-7 h-7 rounded-lg border border-[var(--border)] flex items-center justify-center shrink-0 ${
                active ? "bg-white text-[#111827]" : "bg-[var(--surface-alt)] text-[#111827]"
              }`}
            >
              {active ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
            </span>
            <span className="truncate">{opt.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
