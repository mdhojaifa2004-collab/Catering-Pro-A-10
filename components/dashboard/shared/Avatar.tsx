import { cn, initials } from "@/lib/utils";

interface AvatarProps {
  src?: string | null;
  name: string;
  size?: number;
  className?: string;
}

/** Round avatar that falls back to initials when no image is available. */
export function Avatar({ src, name, size = 40, className }: AvatarProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8E2D6] font-semibold text-[#4b5466]",
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.36)) }}
      aria-hidden="true"
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- avatars can be user-provided values from the local mock store
        <img src={src} alt={name} className="h-full w-full object-cover" />
      ) : (
        initials(name || "?")
      )}
    </span>
  );
}
