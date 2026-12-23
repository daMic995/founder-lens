import React from "react";
import { cn } from "@/lib/utils";

interface BrandMarkProps {
  compact?: boolean;
  className?: string;
}

export function BrandMark({ compact = false, className }: BrandMarkProps) {
  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <div className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-400 text-slate-950 shadow-[0_0_20px_-4px_rgba(0,208,226,0.65)]">
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="10.5" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="16" cy="16" r="5.5" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="16" cy="16" r="2" fill="currentColor" />
        </svg>
      </div>
      {!compact && (
        <span className="text-[17px] font-bold tracking-tight text-slate-100">
          Founder<span className="text-cyan-400">Lens</span>
        </span>
      )}
    </div>
  );
}
