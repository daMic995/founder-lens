"use client";

import React, { useState } from "react";
import { Check, Minus, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useFounderLens } from "@/context/FounderLensContext";
import { PlanId } from "@/types/founderlens";
import { cn } from "@/lib/utils";

interface TierSpec {
  id: PlanId;
  name: string;
  badge?: string;
  tagline: string;
  monthlyPrice: number;
  annualPrice: number;
  cta: string;
  accent: "slate" | "cyan" | "coral";
  highlights: string[];
}

const TIERS: TierSpec[] = [
  {
    id: "freemium",
    name: "Freemium",
    badge: "FOREVER FREE",
    tagline: "Built for pre-college and student founders validating their first startup idea.",
    monthlyPrice: 0,
    annualPrice: 0,
    cta: "Start free",
    accent: "slate",
    highlights: [
      "Customizable dashboard (up to 4 widgets)",
      "All 4 AI personas (25 messages / day)",
      "Startup Health Score & Skill Gap Bars",
      "1 external Notion / Sheets workspace embed",
      "Standard daily signal digest",
    ],
  },
  {
    id: "pro",
    name: "Founder Pro",
    badge: "MOST POPULAR",
    tagline: "Affordable firepower for solo founders moving from validation to first revenue.",
    monthlyPrice: 12,
    annualPrice: 9,
    cta: "Upgrade to Pro",
    accent: "cyan",
    highlights: [
      "Unlimited customizable widgets & layouts",
      "Unlimited 4-persona AI chats + full JSON tuning",
      "Live Investor Alignment & VC thesis tracking",
      "Unlimited Notion, Sheets & Figma embeds",
      "Real-time Demand Shift & Market Alerts",
    ],
  },
  {
    id: "studio",
    name: "Launchpad Studio",
    badge: "CO-FOUNDER READY",
    tagline: "Shared operating system for early teams preparing pre-seed decks and sprints.",
    monthlyPrice: 29,
    annualPrice: 23,
    cta: "Scale with Studio",
    accent: "coral",
    highlights: [
      "Everything in Founder Pro",
      "Up to 3 co-founder seats with shared board",
      "Weekly auto-formatted investor update exports",
      "Custom VC target list & warm-intro scoring",
      "Priority webhook sync (Linear, Stripe, GitHub)",
    ],
  },
];

const MATRIX_ROWS: {
  feature: string;
  freemium: string | boolean;
  pro: string | boolean;
  studio: string | boolean;
}[] = [
  { feature: "Customizable Drag-and-Drop Grid", freemium: "4 widgets", pro: "Unlimited", studio: "Unlimited" },
  { feature: "Startup Health Score + Simulator", freemium: true, pro: true, studio: true },
  { feature: "Multi-Persona AI Team (4 Personas)", freemium: "25 msgs/day", pro: "Unlimited", studio: "Unlimited" },
  { feature: "Persona JSON Parameter Tuning", freemium: "Preset tones", pro: "Full JSON control", studio: "Full + Team Presets" },
  { feature: "Skill Gap Radar & Market Benchmarks", freemium: true, pro: true, studio: true },
  { feature: "External Workspace Embeds (Sheets/Notion)", freemium: "1 link", pro: "Unlimited", studio: "Unlimited + Live Sync" },
  { feature: "Investor Alignment & VC Trend Feed", freemium: false, pro: true, studio: true },
  { feature: "Co-Founder Seats & Shared Roadmap", freemium: "1 seat", pro: "1 seat", studio: "Up to 3 seats" },
  { feature: "Exportable Investor Updates", freemium: false, pro: "Markdown", studio: "PDF + Deck Review" },
];

export function PricingView({ compact = false }: { compact?: boolean }) {
  const { activePlan, setActivePlan, showToast, setPricingModalOpen } = useFounderLens();
  const [annual, setAnnual] = useState(true);

  const handleSelectPlan = (tier: TierSpec) => {
    setActivePlan(tier.id);
    showToast(`Switched workspace preview to ${tier.name} plan`);
    if (compact) setPricingModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Billing Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-cyan-400">
            TRANSPARENT PRE-STARTUP PRICING
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
            Start free. Scale when traction hits.
          </h2>
          <p className="mt-1.5 text-sm text-slate-400 max-w-xl">
            Designed around student and pre-seed budgets — zero enterprise bloat, instant Freemium access, and predictable upgrades.
          </p>
        </div>

        <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 self-start sm:self-auto">
          <span className={cn("text-xs font-medium", !annual ? "text-slate-100" : "text-slate-400")}>
            Monthly
          </span>
          <Switch checked={annual} onCheckedChange={setAnnual} aria-label="Toggle annual billing" />
          <span className={cn("text-xs font-medium", annual ? "text-slate-100" : "text-slate-400")}>
            Annual
          </span>
          <Badge variant="emerald">SAVE 20%</Badge>
        </div>
      </div>

      {/* Tier Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {TIERS.map((tier) => {
          const price = annual ? tier.annualPrice : tier.monthlyPrice;
          const isCurrent = activePlan === tier.id;
          const isPopular = tier.id === "pro";

          return (
            <Card
              key={tier.id}
              className={cn(
                "p-6 flex flex-col justify-between transition-all duration-200",
                isPopular && "border-cyan-400/40 shadow-[0_0_38px_-16px_rgba(0,208,226,0.4)]",
                isCurrent && "ring-1 ring-emerald-400/50"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-slate-100">{tier.name}</h3>
                  {isCurrent ? (
                    <Badge variant="emerald">CURRENT PLAN</Badge>
                  ) : tier.badge ? (
                    <Badge variant={isPopular ? "default" : tier.accent === "coral" ? "coral" : "secondary"}>
                      {tier.badge}
                    </Badge>
                  ) : null}
                </div>

                <p className="mt-2 text-xs text-slate-400 leading-relaxed min-h-[36px]">
                  {tier.tagline}
                </p>

                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="text-4xl font-bold tracking-tight text-slate-50">
                    ${price}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    {price === 0 ? "/ forever" : "/ mo"}
                  </span>
                </div>
                {annual && price > 0 && (
                  <p className="mt-1 text-[11px] text-emerald-300 font-mono">
                    Billed annually (${price * 12}/yr)
                  </p>
                )}

                <ul className="mt-6 space-y-2.5 border-t border-white/[0.07] pt-5">
                  {tier.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-xs text-slate-300">
                      <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                className="mt-6 w-full"
                variant={isCurrent ? "outline" : isPopular ? "default" : tier.accent === "coral" ? "coral" : "secondary"}
                onClick={() => handleSelectPlan(tier)}
              >
                {isCurrent ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    Active in workspace
                  </>
                ) : (
                  <>
                    {isPopular ? <Sparkles className="h-4 w-4" /> : <Zap className="h-4 w-4" />}
                    {tier.cta}
                  </>
                )}
              </Button>
            </Card>
          );
        })}
      </div>

      {/* Detailed Feature Comparison Table */}
      <Card className="overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.07] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Plan feature comparison</h3>
            <p className="text-xs text-slate-400">
              Every tier includes JWT-secured OAuth login and student-friendly onboarding.
            </p>
          </div>
          <Badge variant="secondary">.edu 30% discount available</Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.07] text-[11px] font-mono uppercase tracking-wider text-slate-400 bg-white/[0.02]">
                <th className="py-3.5 px-6">Capability</th>
                <th className="py-3.5 px-4 text-center">Freemium</th>
                <th className="py-3.5 px-4 text-center text-cyan-300">Founder Pro</th>
                <th className="py-3.5 px-4 text-center">Launchpad Studio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] text-xs">
              {MATRIX_ROWS.map((row) => (
                <tr key={row.feature} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3.5 px-6 font-medium text-slate-200">{row.feature}</td>
                  {(["freemium", "pro", "studio"] as const).map((col) => {
                    const val = row[col];
                    return (
                      <td key={col} className="py-3.5 px-4 text-center">
                        {typeof val === "boolean" ? (
                          val ? (
                            <Check className="h-4 w-4 text-emerald-400 mx-auto" />
                          ) : (
                            <Minus className="h-4 w-4 text-slate-600 mx-auto" />
                          )
                        ) : (
                          <span
                            className={cn(
                              "font-mono text-[11px]",
                              col === "pro" ? "text-cyan-200 font-semibold" : "text-slate-300"
                            )}
                          >
                            {val}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
