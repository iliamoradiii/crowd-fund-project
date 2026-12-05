import type { RealEstateProject } from "@/types/platform";
import { cn } from "@/lib/utils";

interface ProjectArtworkProps {
  variant: RealEstateProject["artworkVariant"];
  className?: string;
}

export function ProjectArtwork({ variant, className }: ProjectArtworkProps) {
  return (
    <div
      className={cn(
        "relative w-full aspect-[16/10] overflow-hidden bg-gradient-to-br from-slate-50 via-teal-50/40 to-amber-50/50 border-b border-border/60",
        className
      )}
    >
      {/* Subtle architectural drafting grid */}
      <svg
        className="absolute inset-0 h-full w-full opacity-45"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={`grid-${variant}`}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke="#cbd5e1"
              strokeWidth="0.6"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${variant})`} />
      </svg>

      {variant === "commercial-mall" && (
        <svg viewBox="0 0 400 250" className="relative h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="glass-mall" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0f766e" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.65" />
            </linearGradient>
          </defs>
          <ellipse cx="200" cy="212" rx="155" ry="14" fill="#cbd5e1" opacity="0.4" />
          {/* Left wing */}
          <rect x="46" y="94" width="84" height="114" rx="6" fill="#ffffff" stroke="#0f766e" strokeWidth="2" />
          <rect x="58" y="108" width="60" height="22" rx="3" fill="#e2f4f2" />
          <rect x="58" y="140" width="60" height="22" rx="3" fill="#e2f4f2" />
          <rect x="58" y="172" width="60" height="22" rx="3" fill="#ccf0ec" />
          {/* Center glass atrium */}
          <path d="M122 52 L278 52 L290 208 L110 208 Z" fill="url(#glass-mall)" stroke="#0f766e" strokeWidth="2.5" />
          <line x1="155" y1="52" x2="148" y2="208" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.5" />
          <line x1="200" y1="52" x2="200" y2="208" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.5" />
          <line x1="245" y1="52" x2="252" y2="208" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.5" />
          <rect x="130" y="96" width="140" height="4" fill="#ffffff" fillOpacity="0.6" />
          <rect x="126" y="142" width="148" height="4" fill="#ffffff" fillOpacity="0.6" />
          {/* Right wing */}
          <rect x="270" y="106" width="82" height="102" rx="6" fill="#ffffff" stroke="#0f766e" strokeWidth="2" />
          <rect x="282" y="120" width="58" height="20" rx="3" fill="#fef3c7" />
          <rect x="282" y="150" width="58" height="20" rx="3" fill="#e2f4f2" />
          {/* Entrance canopy */}
          <rect x="166" y="172" width="68" height="36" rx="4" fill="#ffffff" stroke="#0f766e" strokeWidth="2" />
          <rect x="158" y="164" width="84" height="10" rx="3" fill="#f59e0b" />
          {/* Token badge float */}
          <circle cx="332" cy="54" r="22" fill="#ffffff" stroke="#0f766e" strokeWidth="2" />
          <path d="M332 41 L342 47 V59 L332 65 L322 59 V47 Z" fill="#0f766e" fillOpacity="0.15" stroke="#0f766e" strokeWidth="1.8" />
        </svg>
      )}

      {variant === "residential-tower" && (
        <svg viewBox="0 0 400 250" className="relative h-full w-full" aria-hidden="true">
          <ellipse cx="200" cy="216" rx="135" ry="12" fill="#cbd5e1" opacity="0.45" />
          {/* Side building */}
          <rect x="86" y="110" width="76" height="104" rx="5" fill="#f8fafc" stroke="#64748b" strokeWidth="1.8" />
          {/* Main Tower */}
          <rect x="148" y="34" width="104" height="180" rx="6" fill="#ffffff" stroke="#0f766e" strokeWidth="2.4" />
          <rect x="158" y="24" width="84" height="12" rx="3" fill="#0f766e" />
          {/* Balconies & Windows */}
          {[50, 74, 98, 122, 146, 170].map((y) => (
            <g key={y}>
              <rect x="162" y={y} width="32" height="14" rx="2" fill="#d1fae5" stroke="#0f766e" strokeWidth="1" />
              <rect x="204" y={y} width="34" height="14" rx="2" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1" />
            </g>
          ))}
          {/* Green roof / terrace */}
          <rect x="252" y="130" width="66" height="84" rx="5" fill="#ffffff" stroke="#0f766e" strokeWidth="1.8" />
          <circle cx="285" cy="122" r="14" fill="#10b981" fillOpacity="0.25" stroke="#059669" strokeWidth="1.5" />
          <circle cx="94" cy="202" r="14" fill="#10b981" fillOpacity="0.25" stroke="#059669" strokeWidth="1.5" />
        </svg>
      )}

      {variant === "office-hub" && (
        <svg viewBox="0 0 400 250" className="relative h-full w-full" aria-hidden="true">
          <ellipse cx="200" cy="214" rx="145" ry="12" fill="#cbd5e1" opacity="0.4" />
          {/* Stepped modern tech hub */}
          <rect x="74" y="88" width="136" height="124" rx="6" fill="#ffffff" stroke="#0f766e" strokeWidth="2.2" />
          <rect x="190" y="54" width="134" height="158" rx="6" fill="#f0fdfa" stroke="#0f766e" strokeWidth="2.2" />
          {/* Diagonal louvers */}
          {[70, 92, 114, 136, 158, 180].map((y) => (
            <rect key={y} x="206" y={y} width="102" height="11" rx="2" fill="#0f766e" fillOpacity="0.18" />
          ))}
          {[104, 128, 152, 176].map((y) => (
            <rect key={y} x="88" y={y} width="88" height="14" rx="2" fill="#e2e8f0" />
          ))}
          {/* Crane / construction accent */}
          <line x1="62" y1="32" x2="62" y2="212" stroke="#d97706" strokeWidth="3" />
          <line x1="44" y1="42" x2="148" y2="42" stroke="#d97706" strokeWidth="3" />
          <line x1="126" y1="42" x2="126" y2="76" stroke="#d97706" strokeWidth="1.8" strokeDasharray="3 3" />
        </svg>
      )}

      {variant === "mixed-plaza" && (
        <svg viewBox="0 0 400 250" className="relative h-full w-full" aria-hidden="true">
          {/* Coastal water wave */}
          <path d="M20 212 Q110 198 200 212 T380 212 L380 240 L20 240 Z" fill="#bae6fd" opacity="0.55" />
          {/* Curved commercial pavilion */}
          <path d="M58 198 L58 102 Q200 54 342 102 L342 198 Z" fill="#ffffff" stroke="#0f766e" strokeWidth="2.4" />
          <path d="M120 198 L120 116 Q200 88 280 116 L280 198 Z" fill="#ccfbf1" stroke="#0f766e" strokeWidth="1.8" />
          <path d="M168 198 L168 144 Q200 130 232 144 L232 198 Z" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
          <circle cx="322" cy="52" r="18" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.8" />
        </svg>
      )}

      {variant === "eco-complex" && (
        <svg viewBox="0 0 400 250" className="relative h-full w-full" aria-hidden="true">
          <ellipse cx="200" cy="214" rx="145" ry="12" fill="#cbd5e1" opacity="0.4" />
          <rect x="68" y="84" width="110" height="128" rx="8" fill="#ffffff" stroke="#0f766e" strokeWidth="2.2" />
          <rect x="222" y="72" width="110" height="140" rx="8" fill="#ffffff" stroke="#0f766e" strokeWidth="2.2" />
          {/* Courtyard bridge */}
          <rect x="178" y="138" width="44" height="34" fill="#d1fae5" stroke="#0f766e" strokeWidth="1.8" />
          {/* Terracotta & timber accents */}
          <rect x="84" y="102" width="78" height="22" rx="3" fill="#fef3c7" />
          <rect x="84" y="136" width="78" height="22" rx="3" fill="#e0f2fe" />
          <rect x="238" y="92" width="78" height="22" rx="3" fill="#fef3c7" />
          <rect x="238" y="126" width="78" height="22" rx="3" fill="#e0f2fe" />
          <circle cx="200" cy="196" r="18" fill="#10b981" fillOpacity="0.25" stroke="#059669" strokeWidth="1.8" />
        </svg>
      )}

      {variant === "boutique-center" && (
        <svg viewBox="0 0 400 250" className="relative h-full w-full" aria-hidden="true">
          <ellipse cx="200" cy="214" rx="140" ry="12" fill="#cbd5e1" opacity="0.4" />
          <rect x="92" y="64" width="216" height="148" rx="10" fill="#ffffff" stroke="#0f766e" strokeWidth="2.4" />
          <rect x="112" y="84" width="176" height="44" rx="6" fill="#f0fdfa" stroke="#0f766e" strokeWidth="1.5" />
          <rect x="112" y="142" width="80" height="70" rx="4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
          <rect x="208" y="142" width="80" height="70" rx="4" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.5" />
          {/* Medical / Commercial emblem */}
          <circle cx="200" cy="48" r="16" fill="#0f766e" />
          <rect x="197" y="40" width="6" height="16" rx="1" fill="#ffffff" />
          <rect x="192" y="45" width="16" height="6" rx="1" fill="#ffffff" />
        </svg>
      )}
    </div>
  );
}
