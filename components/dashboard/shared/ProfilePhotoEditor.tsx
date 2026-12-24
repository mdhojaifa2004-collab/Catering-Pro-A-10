"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { CheckCircle2, ImageUp, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { validateProfileImageFile } from "@/lib/profile-validation";
import { cn } from "@/lib/utils";
import { Avatar } from "./Avatar";

type ProfileTheme = "admin" | "manager" | "customer";

const THEME: Record<
  ProfileTheme,
  {
    previewRing: string;
    avatar: string;
    button: string;
    hint: string;
    error: string;
    success: string;
    size: number;
  }
> = {
  admin: {
    previewRing: "rounded-full border-4 border-white bg-white shadow-[0_4px_16px_rgba(32,42,68,0.12)]",
    avatar: "bg-[#202A44] text-[19px] text-white",
    button:
      "inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-[#E4E8F0] bg-white px-3.5 text-[12px] font-semibold text-[#20263A] transition hover:bg-[#F3F5F9] disabled:cursor-not-allowed disabled:opacity-50",
    hint: "text-[11px] leading-relaxed text-[#8a93a6]",
    error: "text-[11px] leading-relaxed text-[#a32f27]",
    success: "text-[11px] leading-relaxed text-[#12744e]",
    size: 88,
  },
  manager: {
    previewRing: "rounded-2xl border-[3px] border-[#253D32] bg-[#253D32]",
    avatar: "rounded-xl bg-[#D69A62] text-[#253D32]",
    button:
      "inline-flex items-center justify-center gap-2 rounded-[10px] border border-[#253D32] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#253D32] transition hover:bg-[#253D32] hover:text-white disabled:cursor-not-allowed disabled:opacity-50",
    hint: "text-[11.5px] leading-relaxed text-[#8a8f88]",
    error: "text-[11.5px] leading-relaxed text-[#9a2c21]",
    success: "text-[11.5px] leading-relaxed text-[#1F6B43]",
    size: 76,
  },
  customer: {
    previewRing: "rounded-full border-[3px] border-[#C77B58]/60",
    avatar: "bg-[#727C58] text-[20px] text-[#F8F5EF]",
    button:
      "inline-flex items-center justify-center gap-2 rounded-full border border-[#242722] bg-transparent px-4 py-2 text-[13px] font-medium text-[#242722] transition hover:bg-[#242722] hover:text-white disabled:cursor-not-allowed disabled:opacity-50",
    hint: "text-[11.5px] leading-relaxed text-[#8d9088]",
    error: "text-[11.5px] leading-relaxed text-[#9a4f2f]",
    success: "text-[11.5px] leading-relaxed text-[#2f5a2b]",
    size: 78,
  },
};

interface ProfilePhotoEditorProps {
  value: string;
  name: string;
  theme: ProfileTheme;
  onChange: (url: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
  disabled?: boolean;
}

/**
 * Profile picture preview + upload control.
 *
 * Uses the existing authenticated `/api/upload` endpoint (ImgBB) through the
 * store. The selected file is previewed immediately, then the returned ImgBB
 * URL is passed to the parent form and persisted only when the profile is saved.
 */
export function ProfilePhotoEditor({
  value,
  name,
  theme,
  onChange,
  onUploadingChange,
  disabled = false,
}: ProfilePhotoEditorProps) {
  const { uploadImage } = useStore();
  const t = THEME[theme];
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastUploadedUrl, setLastUploadedUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, []);

  const preview = uploading && uploadPreview ? uploadPreview : value;
  const uploaded = Boolean(lastUploadedUrl && value === lastUploadedUrl);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset so selecting the same file again still triggers change.
    event.target.value = "";
    if (!file || uploading || disabled) return;

    const validationError = validateProfileImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    const objectUrl = URL.createObjectURL(file);
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = objectUrl;
    setUploadPreview(objectUrl);
    setUploading(true);
    onUploadingChange?.(true);

    try {
      const result = await uploadImage(file);
      if (!result.ok || !result.data?.url) {
        setError(result.ok ? "Image upload failed. Please try again." : result.error);
        return;
      }
      onChange(result.data.url);
      setLastUploadedUrl(result.data.url);
      toast.success("Photo uploaded. Save your profile to apply the change.");
    } catch {
      setError("Image upload failed. Please try again.");
    } finally {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
      setUploadPreview(null);
      setUploading(false);
      onUploadingChange?.(false);
    }
  };

  return (
    <div>
      <span className="mb-2 block text-[11px] font-semibold uppercase tracking-wide text-current opacity-80">
        {uploading ? "Previewing new photo" : "Profile photo"}
      </span>
      <div className="flex flex-wrap items-center gap-4">
        <span className={t.previewRing}>
          <Avatar src={preview || undefined} name={name || "Profile"} size={t.size} className={t.avatar} />
        </span>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              id={`profile-photo-${theme}`}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="sr-only"
              onChange={handleFileChange}
              disabled={disabled || uploading}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={disabled || uploading}
              className={t.button}
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageUp className="h-4 w-4" />}
              {uploading ? "Uploading…" : "Upload photo"}
            </button>
            <span className={t.hint}>JPG, PNG, WebP or GIF, up to 5 MB.</span>
          </div>
          <p className={t.hint}>
            Your photo is uploaded to ImgBB and saved to your MongoDB profile when you save changes.
          </p>
          {error ? (
            <p className={t.error} role="alert">
              {error}
            </p>
          ) : null}
          {uploaded ? (
            <p className={`flex items-center gap-1.5 ${t.success}`} role="status">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              New photo uploaded. Save your profile to apply the change.
            </p>
          ) : null}
        </div>
      </div>
      {preview !== value && uploading ? (
        <p className={cn(t.hint, "mt-2")}>Previewing the selected image before it is saved.</p>
      ) : null}
    </div>
  );
}
