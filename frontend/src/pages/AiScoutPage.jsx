import { useSearchParams } from "react-router-dom";
import { Sparkles } from "lucide-react";
import AiAssistantPanel from "../components/sections/AiAssistantPanel";
import Footer from "../components/sections/Footer";

export default function AiScoutPage() {
  const [params] = useSearchParams();
  const initialQuery = params.get("q") || "";

  return (
    <div>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12">
        <div className="mb-6">
          <span className="stamp-badge bg-[var(--badge-beta-bg)] text-[var(--badge-beta-ink)] border-[var(--accent-soft-border)] mb-3">
            <Sparkles className="w-3 h-3" /> SGT AI Assistant · Beta
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-[var(--ink-heading)]">
            Ask anything about{" "}
            <span className="italic text-[var(--accent-highlight)]">
              SGT Campus.
            </span>
          </h1>
          <p className="text-sm text-[var(--ink-muted)] mt-2 max-w-xl leading-relaxed">
            Ask about SGT University clubs, joining procedures, fresher auditions, workshops, or campus venues — powered by ClubSync&apos;s live campus directory.
          </p>
        </div>

        <div className="editorial-card p-5 sm:p-7 bg-[var(--surface)]">
          <AiAssistantPanel initialQuery={initialQuery} />
        </div>
      </div>
      <Footer />
    </div>
  );
}
