import { useSearchParams } from "react-router-dom";
import { Sparkles } from "lucide-react";
import AiAssistantPanel from "../components/sections/AiAssistantPanel";
import Footer from "../components/sections/Footer";

export default function AiScoutPage() {
  const [params] = useSearchParams();
  const initialQuery = params.get("q") || "";

  return (
    <div>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-6">
          <span className="stamp-badge bg-[#F0FDFA] text-[#0D9488] border-[#99F6E4] mb-3">
            <Sparkles className="w-3 h-3" /> SGT AI Matchmaker
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight">
            Tell Scout what you{" "}
            <span className="font-serif-accent font-normal text-[#0D9488]">
              love doing.
            </span>
          </h1>
          <p className="text-sm text-[var(--ink-muted)] mt-2 max-w-xl">
            Ask anything about SGT University, Gurugram clubs, fresher auditions, free workshops, or venues—replies include instant Join and Quick RSVP cards.
          </p>
        </div>

        <div className="zine-card p-5 sm:p-7 bg-[var(--surface)]">
          <AiAssistantPanel initialQuery={initialQuery} />
        </div>
      </div>
      <Footer />
    </div>
  );
}
