import { useRef, useState } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { api } from "../../lib/api";
import {
  DEFAULT_CLUB_COVER,
  getClubInitials,
  isImageSource,
  resolveMediaUrl,
} from "../../lib/media";

export function ClubLogo({
  club,
  logo,
  name,
  className = "",
  fallbackText = "CL",
}) {
  const rawLogo = logo !== undefined ? logo : club?.logo;
  const clubName = name !== undefined ? name : club?.name;
  const resolvedLogo = resolveMediaUrl(rawLogo);
  const [failedSrc, setFailedSrc] = useState("");

  if (isImageSource(rawLogo) && failedSrc !== resolvedLogo) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <img
          src={resolvedLogo}
          alt={`${clubName || "Club"} logo`}
          onError={() => setFailedSrc(resolvedLogo)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className={className}>
      {getClubInitials(clubName, rawLogo) || fallbackText}
    </div>
  );
}

export function ImageUploadField({
  label,
  value,
  onChange,
  placeholder = "Paste image URL or upload from device",
  previewAspect = "banner",
  helperText = "",
  onError,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const uploadedUrl = await api.uploadImage(file);
      onChange(uploadedUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to upload image.";
      if (typeof onError === "function") {
        onError(msg);
      }
    } finally {
      setUploading(false);
    }
  };

  const showPreview = isImageSource(value);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-[var(--ink)]">
          {label}
        </label>
        <div className="flex items-center gap-1.5">
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="text-[11px] font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center gap-0.5 cursor-pointer"
            >
              <X className="w-3 h-3" /> Clear
            </button>
          )}
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="editorial-btn bg-[var(--surface-soft)] hover:bg-[var(--accent-soft)] text-[var(--ink)] px-2.5 py-1 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
          >
            <Upload className="w-3 h-3" />
            {uploading ? "Uploading..." : "Upload Photo"}
          </button>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
      />

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
      />

      {helperText && (
        <p className="text-[11px] text-[var(--ink-muted)]">{helperText}</p>
      )}

      {showPreview ? (
        <div
          className={`relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] ${
            previewAspect === "square" ? "w-20 h-20" : "w-full h-32"
          }`}
        >
          <img
            src={resolveMediaUrl(value)}
            alt={`${label} preview`}
            onError={(e) => {
              if (previewAspect === "banner") {
                e.currentTarget.src = DEFAULT_CLUB_COVER;
              }
            }}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        previewAspect === "banner" && (
          <div className="w-full h-20 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-soft)]/50 flex items-center justify-center gap-2 text-xs text-[var(--ink-muted)]">
            <ImageIcon className="w-4 h-4" /> No picture selected yet (default banner will be used)
          </div>
        )
      )}
    </div>
  );
}
