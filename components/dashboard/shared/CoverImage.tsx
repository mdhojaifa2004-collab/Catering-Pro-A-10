import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface CoverImageProps {
  src?: string | null;
  alt: string;
  className?: string;
}

/**
 * Displays a saved MongoDB image URL, or a neutral placeholder when the
 * record has no image yet. This avoids rendering `<img src="">`, which makes
 * browsers log a warning and request the current page again.
 */
export function CoverImage({ src, alt, className }: CoverImageProps) {
  if (!src) {
    return (
      <span
        role="img"
        aria-label={alt}
        className={cn("flex items-center justify-center bg-[#EFEAE0] text-[#9a9d94]", className)}
      >
        <ImageOff className="h-4 w-4" aria-hidden="true" />
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- covers are saved URLs from MongoDB
    <img src={src} alt={alt} className={className} />
  );
}
