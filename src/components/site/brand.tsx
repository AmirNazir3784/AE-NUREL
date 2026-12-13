import Image from "next/image";

function OfficialLogo({ className = "", decorative = false, priority = false }: { className?: string; decorative?: boolean; priority?: boolean }) {
  return <span className={`aen-official-logo ${className}`}><Image className="aen-logo-image" src="/brand.png" width={1774} height={887} sizes="160px" alt={decorative ? "" : "AENural"} aria-hidden={decorative || undefined} priority={priority} /></span>;
}
export function BrandMark({ className = "" }: { className?: string }) { return <OfficialLogo className={className} decorative />; }
export function Brand() { return <OfficialLogo priority />; }
