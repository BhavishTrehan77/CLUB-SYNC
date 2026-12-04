import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Sparkles, Upload, FileText, Database } from "lucide-react";
import AiAssistantPanel from "../components/sections/AiAssistantPanel";
import Footer from "../components/sections/Footer";
import { useApp } from "../context/AppContext";
import { api } from "../lib/api";

export default function AiScoutPage() {
  const [params] = useSearchParams();
  const initialQuery = params.get("q") || "";
  const { user, isAuthenticated, addToast } = useApp();

  const [mode, setMode] = useState("campus");
  const [docs, setDocs] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const isAdmin =
    isAuthenticated && (user.role === "club_admin" || user.role === "super_admin");

  const loadDocs = async () => {
    if (!isAdmin) return;
    try {
      const list = await api.getAiDocuments();
      setDocs(list);
    } catch {
      // Non-blocking
    }
  };

  useEffect(() => {
    loadDocs();
  }, [isAdmin]);

  const handleUploadPdf = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const res = await api.ingestAiPdf(file);
      addToast(res.message || "PDF indexed into AI knowledge base!", "lime");
      await loadDocs();
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to index PDF.", "default");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="stamp-badge bg-[var(--badge-beta-bg)] text-[var(--badge-beta-ink)] border-[var(--accent-soft-border)] mb-3">
              <Sparkles className="w-3 h-3" /> SGT AI Assistant · Tool Calling &amp; RAG
            </span>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-[var(--ink-heading)]">
              Ask anything about{" "}
              <span className="italic text-[var(--accent-highlight)]">
                SGT Campus.
              </span>
            </h1>
            <p className="text-sm text-[var(--ink-muted)] mt-2 max-w-xl leading-relaxed">
              Ask about SGT University clubs, live events, your registrations, or uploaded campus documents — powered by Gemini tool calling &amp; hybrid RAG.
            </p>
          </div>

          <div className="flex rounded-full overflow-hidden border border-[var(--border)] bg-[var(--surface-soft)] shrink-0">
            <button
              type="button"
              onClick={() => setMode("campus")}
              className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                mode === "campus"
                  ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              Campus Agent (Tools + RAG)
            </button>
            <button
              type="button"
              onClick={() => setMode("rag")}
              className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                mode === "rag"
                  ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              Document RAG Only
            </button>
          </div>
        </div>

        <div className="editorial-card p-5 sm:p-7 bg-[var(--surface)]">
          <AiAssistantPanel initialQuery={initialQuery} mode={mode} />
        </div>

        {isAdmin && (
          <div className="editorial-card p-5 sm:p-6 bg-[var(--surface)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--ink-heading)] flex items-center gap-2">
                  <Database className="w-4 h-4 text-[var(--accent-highlight)]" />
                  Campus Knowledge Base (PDF RAG)
                </h2>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  Upload club handbooks, event rules, or campus PDFs so the AI can search and cite them.
                </p>
              </div>
              <div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleUploadPdf}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="editorial-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border-[var(--accent)] px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? "Indexing PDF..." : "Upload & Index PDF"}
                </button>
              </div>
            </div>

            {docs.length === 0 ? (
              <div className="text-xs text-[var(--ink-muted)]">
                No indexed PDFs loaded yet.
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {docs.map((doc) => (
                  <span
                    key={doc.source}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1 text-xs font-medium text-[var(--ink)]"
                  >
                    <FileText className="w-3.5 h-3.5 text-[var(--accent-highlight)]" />
                    <span>{doc.source}</span>
                    <span className="text-[10.5px] text-[var(--ink-muted)]">
                      ({doc.chunksCount} chunks)
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
