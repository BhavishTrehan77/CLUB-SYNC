import { Link, useLocation } from "react-router-dom";
import { Sparkles, X, Maximize2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../../context/AppContext";
import AiAssistantPanel from "./AiAssistantPanel";

export default function AiAssistantWidget() {
  const { aiWidgetOpen, setAiWidgetOpen } = useApp();
  const { pathname } = useLocation();

  if (
    pathname === "/" ||
    pathname === "/auth" ||
    pathname === "/ai" ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password")
  ) {
    return null;
  }

  return (
    <div className="fixed bottom-16 lg:bottom-5 right-4 lg:right-6 z-[60]">
      <AnimatePresence>
        {aiWidgetOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            className="mb-3 w-[calc(100vw-2rem)] sm:w-[410px] editorial-card p-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5 mb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div>
                  <div className="font-display font-bold text-sm leading-none text-[var(--ink-heading)]">
                    ClubSync AI Assistant
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                    SGT campus matchmaker
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Link
                  to="/ai"
                  onClick={() => setAiWidgetOpen(false)}
                  title="Open full AI Assistant"
                  className="p-1.5 rounded-lg border border-transparent hover:border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setAiWidgetOpen(false)}
                  aria-label="Close AI assistant"
                  className="p-1.5 rounded-lg border border-transparent hover:border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <AiAssistantPanel compact />
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setAiWidgetOpen((o) => !o)}
        className="rounded-full bg-[var(--surface)] border border-[var(--border-strong)] text-[var(--ink)] hover:border-[var(--accent)] shadow-lg px-4 py-2.5 text-xs font-semibold flex items-center gap-2 cursor-pointer ml-auto transition-all hover:-translate-y-0.5"
      >
        <Sparkles className="w-3.5 h-3.5 text-[var(--accent-highlight)]" />
        <span>{aiWidgetOpen ? "Close Assistant" : "Find your people."}</span>
      </button>
    </div>
  );
}
