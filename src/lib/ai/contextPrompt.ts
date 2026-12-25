import {
  CustomerSignal,
  ExternalEmbed,
  FounderStage,
  HealthMetrics,
  PersonaConfig,
  RoadmapMilestone,
  SignalAlert,
  SkillMetric,
  StartupProfile,
} from "@/types/founderlens";

export interface FounderContextPayload {
  founderName: string;
  founderStage: FounderStage;
  profile: StartupProfile;
  health: HealthMetrics;
  skills: SkillMetric[];
  roadmap: RoadmapMilestone[];
  signals: SignalAlert[];
  customerSignals: CustomerSignal[];
  embeds: ExternalEmbed[];
}

export function serializeFounderContext(ctx: FounderContextPayload): string {
  const {
    founderName,
    founderStage,
    profile,
    health,
    skills,
    roadmap,
    signals,
    customerSignals,
    embeds,
  } = ctx;

  const composite = Math.round(
    health.marketViability * 0.4 +
      health.technicalReadiness * 0.3 +
      health.milestoneProgress * 0.3
  );

  const skillLines = skills
    .map((s) => `- ${s.name}: ${s.current}/100 (target ${s.required}/100)`)
    .join("\n");

  const roadmapLines =
    roadmap.length > 0
      ? roadmap
          .slice(0, 8)
          .map((m) => `- [${m.completed ? "DONE" : "OPEN"}] (${m.phase}) ${m.title}`)
          .join("\n")
      : "- No milestones logged yet.";

  const recentSignals =
    signals.length > 0
      ? signals
          .slice(0, 5)
          .map((s) => `- [${s.category}] ${s.title}: ${s.summary}`)
          .join("\n")
      : "- No recent signals.";

  const customerQuotes =
    customerSignals.length > 0
      ? customerSignals
          .slice(0, 5)
          .map((c) => `- (${c.type}, ${c.votes} votes) ${c.title}: "${c.quote}"`)
          .join("\n")
      : "- No customer quotes logged yet.";

  const embedLines =
    embeds.length > 0
      ? embeds.map((e) => `- ${e.title} (${e.provider}): ${e.url}`).join("\n")
      : "- No external workspace links connected.";

  return [
    `FOUNDER: ${founderName} (Stage: ${founderStage})`,
    `STARTUP: ${profile.startupName || "Unnamed startup"}`,
    `ONE-LINE PITCH: ${profile.oneLinePitch || "Not provided yet"}`,
    `TARGET ICP: ${profile.targetIcp || "Not provided yet"}`,
    `CORE PROBLEM: ${profile.coreProblem || "Not provided yet"}`,
    `DOMAINS: ${profile.domains.join(", ") || "General"}`,
    `MATURITY STAGE: ${profile.maturityStage}`,
    `BUSINESS MODEL: ${profile.businessModel}`,
    `PRICING HYPOTHESIS: ${profile.initialPricing || "Not set yet"}`,
    `TECH/BUSINESS BALANCE: ${profile.techBusinessBalance}% technical / ${100 - profile.techBusinessBalance}% business`,
    `WEEKLY COMMITMENT: ${profile.weeklyHours}`,
    ``,
    `STARTUP HEALTH SCORE: ${composite}/100 (Market Viability: ${health.marketViability}, Technical Readiness: ${health.technicalReadiness}, Milestone Progress: ${health.milestoneProgress})`,
    ``,
    `SKILL BASELINE:`,
    skillLines,
    ``,
    `ROADMAP MILESTONES:`,
    roadmapLines,
    ``,
    `RECENT SIGNALS:`,
    recentSignals,
    ``,
    `CUSTOMER QUOTES & DEMAND:`,
    customerQuotes,
    ``,
    `CONNECTED WORKSPACE LINKS:`,
    embedLines,
  ].join("\n");
}

export function buildPersonaSystemPrompt(
  persona: PersonaConfig,
  ctx: FounderContextPayload
): string {
  const { emotional_weight, strictness, feedback_history, cadence } = persona.parameters;

  const toneDirectives = [
    strictness >= 0.75
      ? "Be direct, rigorous, and willing to push back hard on vague assumptions."
      : strictness >= 0.45
      ? "Be balanced, candid, and constructive."
      : "Be encouraging, collaborative, and gentle with critiques.",
    emotional_weight >= 0.65
      ? "Use warm, empathetic, human language."
      : emotional_weight >= 0.35
      ? "Use clear, pragmatic, grounded language."
      : "Stay crisp, analytical, and unsentimental.",
  ];

  const feedbackRules =
    feedback_history.length > 0
      ? feedback_history.map((f) => `- ${f}`).join("\n")
      : "- Keep responses concise and actionable.";

  return [
    `You are "${persona.displayName}" (${persona.defaultTitle}), part of the founder's 4-persona AI operating team inside FounderLens.`,
    `LOCKED ROLE MANDATE: ${persona.lockedRole}. ${persona.roleIntegrityNote}`,
    `NEVER break character or abandon your locked role mandate.`,
    ``,
    `CALIBRATION PARAMETERS:`,
    `- strictness: ${strictness.toFixed(2)} (0=lenient, 1=ruthless)`,
    `- emotional_weight: ${emotional_weight.toFixed(2)} (0=purely analytical, 1=highly empathetic)`,
    cadence ? `- cadence: ${cadence}` : null,
    `TONE GUIDANCE: ${toneDirectives.join(" ")}`,
    ``,
    `FOUNDER FEEDBACK PREFERENCES:`,
    feedbackRules,
    ``,
    `LIVE FOUNDER CONTEXT GRAPH:`,
    serializeFounderContext(ctx),
    ``,
    `RESPONSE RULES:`,
    `- Always reference the founder's ACTUAL startup, ICP, problem, pricing, skills, or milestones above. Never invent unrelated products.`,
    `- Keep replies focused, practical, and under 140 words unless the user asks for a deep dive.`,
    `- End with one concrete next step or sharp question when helpful.`,
  ]
    .filter(Boolean)
    .join("\n");
}
