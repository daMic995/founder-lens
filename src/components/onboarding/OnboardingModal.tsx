"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  Code2,
  GraduationCap,
  Link2,
  Plus,
  Rocket,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFounderLens } from "@/context/FounderLensContext";
import { FOUNDER_STAGE_META } from "@/data/mockData";
import { computeHealthMetrics } from "@/lib/healthEngine";
import { FounderStage, PersonaId, StartupProfile } from "@/types/founderlens";
import { cn } from "@/lib/utils";

const STAGE_OPTIONS: {
  id: FounderStage;
  icon: React.ComponentType<{ className?: string }>;
  highlight: string;
}[] = [
  { id: "pre-college", icon: Rocket, highlight: "High school & gap-year builders" },
  { id: "undergrad", icon: GraduationCap, highlight: "College & grad-student founders" },
  { id: "early-career", icon: Briefcase, highlight: "Operators & engineers going 0→1" },
];

const DOMAINS = [
  "SaaS",
  "AI Tools",
  "FinTech",
  "EdTech",
  "Consumer",
  "HealthTech",
  "Hardware / IoT",
];
const WEEKLY_HOURS = ["<10 hrs", "10–25 hrs", "20+ hrs", "Full-time"];
const MATURITY_STAGES = [
  "Pure Ideation",
  "Problem / Market Validation",
  "Building MVP / Prototype",
  "Seeking First Customers / Pre-Seed",
];

export function OnboardingModal() {
  const {
    onboardingOpen,
    setOnboardingOpen,
    session,
    profile,
    skills,
    personas,
    roadmap,
    embeds,
    completeOnboarding,
  } = useFounderLens();

  const [step, setStep] = useState<number>(1);
  const [stage, setStage] = useState<FounderStage>(session.user.stage);
  const [techBalance, setTechBalance] = useState<number>(profile.techBusinessBalance);
  const [weeklyHours, setWeeklyHours] = useState<string>(profile.weeklyHours);
  const [skillScores, setSkillScores] = useState<Record<string, number>>(() =>
    Object.fromEntries(skills.map((s) => [s.id, s.current]))
  );

  const [startupName, setStartupName] = useState<string>(profile.startupName);
  const [pitch, setPitch] = useState<string>(profile.oneLinePitch);
  const [targetIcp, setTargetIcp] = useState<string>(profile.targetIcp);
  const [coreProblem, setCoreProblem] = useState<string>(profile.coreProblem);
  const [initialPricing, setInitialPricing] = useState<string>(profile.initialPricing);
  const [domains, setDomains] = useState<string[]>(
    profile.domains.length ? profile.domains : ["SaaS"]
  );
  const [maturity, setMaturity] = useState<string>(profile.maturityStage);
  const [businessModel, setBusinessModel] = useState<string>(profile.businessModel);

  const [initialEmbedUrl, setInitialEmbedUrl] = useState<string>(embeds[0]?.url || "");
  const [milestones, setMilestones] = useState<string[]>(() =>
    roadmap.length > 0
      ? roadmap.slice(0, 3).map((m) => m.title)
      : ["", ""]
  );

  const [personaDrafts, setPersonaDrafts] = useState<
    Record<PersonaId, { name: string; strictness: number }>
  >({
    boss: { name: personas.boss.displayName, strictness: personas.boss.parameters.strictness },
    intern: { name: personas.intern.displayName, strictness: personas.intern.parameters.strictness },
    assistant: {
      name: personas.assistant.displayName,
      strictness: personas.assistant.parameters.strictness,
    },
    customer: {
      name: personas.customer.displayName,
      strictness: personas.customer.parameters.strictness,
    },
  });

  const [showPayload, setShowPayload] = useState(false);

  // Sync local form when modal opens with fresh Firestore state
  useEffect(() => {
    if (!onboardingOpen) return;
    setStage(session.user.stage);
    setTechBalance(profile.techBusinessBalance);
    setWeeklyHours(profile.weeklyHours);
    setSkillScores(Object.fromEntries(skills.map((s) => [s.id, s.current])));
    setStartupName(profile.startupName);
    setPitch(profile.oneLinePitch);
    setTargetIcp(profile.targetIcp);
    setCoreProblem(profile.coreProblem);
    setInitialPricing(profile.initialPricing);
    setDomains(profile.domains.length ? profile.domains : ["SaaS"]);
    setMaturity(profile.maturityStage);
    setBusinessModel(profile.businessModel);
    setInitialEmbedUrl(embeds[0]?.url || "");
    if (roadmap.length > 0) {
      setMilestones(roadmap.slice(0, 3).map((m) => m.title));
    }
  }, [onboardingOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleDomain = (d: string) => {
    setDomains((prev) =>
      prev.includes(d) ? (prev.length > 1 ? prev.filter((x) => x !== d) : prev) : [...prev, d]
    );
  };

  const draftProfile: StartupProfile = useMemo(
    () => ({
      startupName: startupName.trim(),
      oneLinePitch: pitch.trim(),
      targetIcp: targetIcp.trim(),
      coreProblem: coreProblem.trim(),
      initialPricing: initialPricing.trim(),
      domains,
      maturityStage: maturity,
      businessModel,
      techBusinessBalance: techBalance,
      weeklyHours,
    }),
    [
      startupName,
      pitch,
      targetIcp,
      coreProblem,
      initialPricing,
      domains,
      maturity,
      businessModel,
      techBalance,
      weeklyHours,
    ]
  );

  const baselineScores = useMemo(() => {
    const computed = computeHealthMetrics({
      profile: draftProfile,
      skills: skills.map((s) => ({ ...s, current: skillScores[s.id] ?? s.current })),
      roadmap: milestones
        .filter((m) => m.trim())
        .map((title, idx) => ({
          id: `preview-${idx}`,
          title,
          phase: "Now (30d)" as const,
          owner: "Founder",
          completed: false,
          impactPoints: 6,
        })),
      customerSignals: [],
      embeds: initialEmbedUrl.trim()
        ? [
            {
              id: "preview-embed",
              title: "Workspace",
              provider: "Custom Link",
              url: initialEmbedUrl.trim(),
              updatedAt: "Now",
              synced: true,
              previewType: "iframe",
            },
          ]
        : [],
      internTasks: [],
    });
    const composite = Math.round(
      computed.marketViability * 0.4 +
        computed.technicalReadiness * 0.3 +
        computed.milestoneProgress * 0.3
    );
    return {
      market: computed.marketViability,
      tech: computed.technicalReadiness,
      milestone: computed.milestoneProgress,
      composite,
    };
  }, [draftProfile, skills, skillScores, milestones, initialEmbedUrl]);

  const handleComplete = async () => {
    await completeOnboarding({
      stage,
      profile: {
        ...draftProfile,
        startupName: draftProfile.startupName || "Untitled Venture",
      },
      skillScores,
      personaDrafts,
      initialEmbedUrl: initialEmbedUrl.trim() || undefined,
      initialMilestones: milestones.filter((m) => m.trim().length > 0),
    });
    setStep(1);
  };

  const calibrationPayload = {
    founder_stage: stage,
    tech_business_balance: techBalance,
    weekly_hours: weeklyHours,
    skills: skillScores,
    startup: draftProfile,
    initial_embed: initialEmbedUrl.trim() || null,
    initial_milestones: milestones.filter((m) => m.trim()),
    ai_team: personaDrafts,
    baseline_score: baselineScores,
  };

  return (
    <Dialog open={onboardingOpen} onOpenChange={setOnboardingOpen}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between pr-8">
            <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-cyan-400">
              FOUNDER CALIBRATION
            </span>
            <span className="text-xs font-mono text-slate-400">0{step} / 04</span>
          </div>
          <DialogTitle className="text-xl mt-1">
            {step === 1 && "Profile your founder stage & baseline skills"}
            {step === 2 && "Anchor your real startup thesis"}
            {step === 3 && "Set 30-day milestones, links & AI team"}
            {step === 4 && "Review baseline & launch workspace"}
          </DialogTitle>
          <DialogDescription>
            {step === 1 &&
              "FounderLens adapts your widgets, skill benchmarks, and AI team cadence to where you are today."}
            {step === 2 &&
              "Your AI team uses this exact startup context—never generic templates—to advise you."}
            {step === 3 &&
              "Add an optional Notion/Sheets/Figma/GitHub link, your first 30-day targets, and tune your 4 personas."}
            {step === 4 &&
              "Your starting Startup Health Score is computed live. Launching will also bootstrap tailored AI signals."}
          </DialogDescription>

          {/* 4-segment progress bar */}
          <div className="grid grid-cols-4 gap-2 pt-3">
            {[1, 2, 3, 4].map((seg) => (
              <div
                key={seg}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  seg <= step
                    ? "bg-gradient-to-r from-cyan-400 to-emerald-400"
                    : "bg-white/10"
                )}
              />
            ))}
          </div>
        </DialogHeader>

        {/* STEP 1: FOUNDER PROFILING & SKILLS */}
        {step === 1 && (
          <div className="space-y-4 py-2 animate-fade-up">
            <div>
              <label className="text-xs font-medium text-slate-300">Founder track</label>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {STAGE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const meta = FOUNDER_STAGE_META[opt.id];
                  const active = stage === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setStage(opt.id);
                        setWeeklyHours(meta.defaultHours);
                      }}
                      className={cn(
                        "rounded-2xl border p-3.5 text-left transition-all",
                        active
                          ? "border-cyan-400/50 bg-cyan-400/10 shadow-[0_0_24px_-10px_rgba(0,208,226,0.5)]"
                          : "border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.05]"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className={cn(
                            "h-7 w-7 rounded-xl flex items-center justify-center",
                            active ? "bg-cyan-400 text-slate-950" : "bg-white/[0.06] text-slate-300"
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        {active && <Check className="h-4 w-4 text-cyan-300" />}
                      </div>
                      <p className="mt-2.5 text-xs font-semibold text-slate-100">{meta.label}</p>
                      <p className="mt-0.5 text-[11px] text-slate-400 leading-snug">
                        {opt.highlight}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3.5">
                <div className="flex items-center justify-between text-xs mb-2.5">
                  <span className="font-medium text-slate-200">Tech vs. business</span>
                  <span className="font-mono text-[11px] text-cyan-300">
                    {techBalance}% tech · {100 - techBalance}% biz
                  </span>
                </div>
                <Slider
                  value={[techBalance]}
                  onValueChange={([val]) => setTechBalance(val)}
                  min={10}
                  max={90}
                  step={5}
                />
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3.5">
                <label className="text-xs font-medium text-slate-200">Weekly build hours</label>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {WEEKLY_HOURS.map((hrs) => (
                    <button
                      key={hrs}
                      type="button"
                      onClick={() => setWeeklyHours(hrs)}
                      className={cn(
                        "rounded-lg border py-1.5 text-[11px] font-medium transition-all",
                        weeklyHours === hrs
                          ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200"
                          : "border-white/[0.08] bg-white/[0.02] text-slate-400 hover:text-slate-200"
                      )}
                    >
                      {hrs}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-200">
                  Self-rated baseline across 5 core founder skills
                </span>
                <span className="text-[11px] font-mono text-slate-400">0–100</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3">
                {skills.map((sk) => {
                  const val = skillScores[sk.id] ?? sk.current;
                  return (
                    <div key={sk.id}>
                      <div className="flex justify-between text-[11px] mb-1.5">
                        <span className="text-slate-300">{sk.name}</span>
                        <span className="font-mono text-cyan-300">{val}</span>
                      </div>
                      <Slider
                        value={[val]}
                        onValueChange={([v]) =>
                          setSkillScores((prev) => ({ ...prev, [sk.id]: v }))
                        }
                        min={10}
                        max={95}
                        step={5}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: STARTUP THESIS */}
        {step === 2 && (
          <div className="space-y-3.5 py-2 animate-fade-up">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-300">Startup / project name</label>
                <Input
                  className="mt-1"
                  value={startupName}
                  onChange={(e) => setStartupName(e.target.value)}
                  placeholder="e.g. StudyFlow, CampusPay, PulseAI"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300">Primary business model</label>
                <Select value={businessModel} onValueChange={setBusinessModel}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="B2B SaaS">B2B SaaS</SelectItem>
                    <SelectItem value="B2C Subscription">B2C Subscription</SelectItem>
                    <SelectItem value="Marketplace">Marketplace</SelectItem>
                    <SelectItem value="Developer API">Developer API</SelectItem>
                    <SelectItem value="Hardware + Software">Hardware + Software</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300">
                Raw idea / one-sentence pitch
              </label>
              <Textarea
                className="mt-1 min-h-[60px]"
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                placeholder="What are you building, for whom, and why now?"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-300">
                  Target customer (ICP)
                </label>
                <Input
                  className="mt-1"
                  value={targetIcp}
                  onChange={(e) => setTargetIcp(e.target.value)}
                  placeholder="e.g. College athletes, indie devs, local clinics"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300">
                  Pricing hypothesis
                </label>
                <Input
                  className="mt-1"
                  value={initialPricing}
                  onChange={(e) => setInitialPricing(e.target.value)}
                  placeholder="e.g. $9/mo, Free + $29 Pro, 5% take rate"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300">Core problem solved</label>
              <Input
                className="mt-1"
                value={coreProblem}
                onChange={(e) => setCoreProblem(e.target.value)}
                placeholder="What painful workaround are your users stuck with today?"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300">Industry / domain tags</label>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {DOMAINS.map((d) => {
                  const selected = domains.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleDomain(d)}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-medium transition-all",
                        selected
                          ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200"
                          : "border-white/10 bg-white/[0.02] text-slate-400 hover:text-slate-200"
                      )}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300">Current maturity stage</label>
              <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {MATURITY_STAGES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMaturity(m)}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-left text-xs font-medium transition-all",
                      maturity === m
                        ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-200"
                        : "border-white/[0.08] bg-white/[0.02] text-slate-400 hover:text-slate-200"
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: LINKS, MILESTONES & AI TEAM */}
        {step === 3 && (
          <div className="space-y-4 py-2 animate-fade-up">
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3.5 space-y-2">
              <label className="text-xs font-medium text-slate-200 flex items-center gap-1.5">
                <Link2 className="h-3.5 w-3.5 text-cyan-400" />
                First external workspace link (optional)
              </label>
              <Input
                value={initialEmbedUrl}
                onChange={(e) => setInitialEmbedUrl(e.target.value)}
                placeholder="Paste a Notion doc, Google Sheet, Figma file, or GitHub repo URL..."
                className="h-9 text-xs font-mono"
              />
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-200">
                  Initial 30-day milestones (2–3 concrete targets)
                </label>
                {milestones.length < 3 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 text-[11px] text-cyan-300"
                    onClick={() => setMilestones((prev) => [...prev, ""])}
                  >
                    <Plus className="h-3 w-3" />
                    Add
                  </Button>
                )}
              </div>
              <div className="space-y-2">
                {milestones.map((m, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Input
                      value={m}
                      onChange={(e) =>
                        setMilestones((prev) =>
                          prev.map((item, i) => (i === idx ? e.target.value : item))
                        )
                      }
                      placeholder={
                        idx === 0
                          ? "e.g. Interview 10 target users about their current workflow"
                          : idx === 1
                          ? "e.g. Ship clickable prototype or MVP v1"
                          : "e.g. Land first 3 paying beta users"
                      }
                      className="h-8 text-xs"
                    />
                    {milestones.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setMilestones((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors"
                        aria-label="Remove milestone"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(["boss", "intern", "assistant", "customer"] as PersonaId[]).map((pid) => {
                const p = personas[pid];
                const draft = personaDrafts[pid];
                return (
                  <div
                    key={pid}
                    className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3 space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className={cn("h-5 w-5 rounded-full shrink-0", p.orbClass)} />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-100 truncate">
                          {p.defaultTitle}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate">
                          Locked: {p.lockedRole}
                        </p>
                      </div>
                    </div>
                    <Input
                      value={draft.name}
                      onChange={(e) =>
                        setPersonaDrafts((prev) => ({
                          ...prev,
                          [pid]: { ...prev[pid], name: e.target.value },
                        }))
                      }
                      className="h-7 text-xs"
                      aria-label={`${p.defaultTitle} display name`}
                    />
                    <div>
                      <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                        <span>Strictness</span>
                        <span className="text-cyan-300">{draft.strictness.toFixed(2)}</span>
                      </div>
                      <Slider
                        value={[Math.round(draft.strictness * 100)]}
                        onValueChange={([v]) =>
                          setPersonaDrafts((prev) => ({
                            ...prev,
                            [pid]: { ...prev[pid], strictness: v / 100 },
                          }))
                        }
                        min={10}
                        max={100}
                        step={5}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 4: REVIEW & LAUNCH */}
        {step === 4 && (
          <div className="space-y-4 py-2 animate-fade-up">
            <div className="rounded-2xl border border-white/[0.08] bg-slate-950/60 p-5 flex flex-col sm:flex-row items-center gap-6">
              <div className="relative h-28 w-28 shrink-0 flex items-center justify-center">
                <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="9"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={`${(baselineScores.composite / 100) * 251.2} 251.2`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-slate-50">
                    {baselineScores.composite}
                  </span>
                  <span className="text-[10px] font-mono text-emerald-300">BASELINE</span>
                </div>
              </div>

              <div className="flex-1 w-full space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-100 truncate">
                    {startupName.trim() || "Untitled Venture"}
                  </span>
                  <Badge variant="default">{FOUNDER_STAGE_META[stage].roleBadge}</Badge>
                </div>
                {[
                  { label: "Market viability", val: baselineScores.market, color: "bg-emerald-400" },
                  { label: "Technical readiness", val: baselineScores.tech, color: "bg-cyan-400" },
                  { label: "Milestone momentum", val: baselineScores.milestone, color: "bg-amber-400" },
                ].map((bar) => (
                  <div key={bar.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">{bar.label}</span>
                      <span className="font-mono text-slate-200">{bar.val}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={cn("h-full rounded-full", bar.color)}
                        style={{ width: `${bar.val}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <p className="font-semibold text-amber-300">{personaDrafts.boss.name}</p>
                <p className="text-slate-400 mt-1">
                  Will pressure-test {startupName.trim() || "your idea"} ({businessModel}) against{" "}
                  {initialPricing.trim() || "your pricing hypothesis"} and generate initial market signals.
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <p className="font-semibold text-rose-300">{personaDrafts.customer.name}</p>
                <p className="text-slate-400 mt-1">
                  Will simulate {targetIcp.trim() || "your target ICP"} and challenge how well you solve{" "}
                  {coreProblem.trim() || "their core pain"}.
                </p>
              </div>
            </div>

            {showPayload && (
              <pre className="rounded-xl border border-white/10 bg-black/50 p-3 text-[11px] font-mono text-cyan-200 overflow-x-auto max-h-40">
                {JSON.stringify(calibrationPayload, null, 2)}
              </pre>
            )}
          </div>
        )}

        {/* Footer navigation */}
        <div className="flex items-center justify-between pt-3 border-t border-white/[0.08]">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowPayload((s) => !s)}
            className="text-xs font-mono"
          >
            <Code2 className="h-3.5 w-3.5 text-cyan-400" />
            {showPayload ? "Hide JSON" : "Payload"}
          </Button>

          <div className="flex items-center gap-2">
            {step > 1 && (
              <Button variant="outline" size="sm" onClick={() => setStep((s) => s - 1)}>
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </Button>
            )}
            {step < 4 ? (
              <Button size="sm" onClick={() => setStep((s) => s + 1)}>
                Continue
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <Button size="sm" onClick={handleComplete}>
                <Sparkles className="h-3.5 w-3.5" />
                Launch tailored workspace
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
