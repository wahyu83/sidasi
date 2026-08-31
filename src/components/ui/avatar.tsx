import { User } from "lucide-react";
import { cn } from "@/lib/utils";

export function Avatar({
  src,
  alt,
  className,
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- avatar foto siswa (mock, src lokal)
      <img
        src={src}
        alt={alt}
        className={cn("size-9 rounded-full object-cover", className)}
      />
    );
  }
  return (
    <div
      className={cn(
        "flex size-9 items-center justify-center rounded-full bg-primary-100 text-primary-700",
        className
      )}
      aria-label={alt}
    >
      <User className="size-4.5" />
    </div>
  );
}
