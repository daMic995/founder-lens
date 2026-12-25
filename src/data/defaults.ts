import {
  AuthProviderId,
  FounderStage,
  HealthMetrics,
  PersistedWorkspace,
  PersonaConfig,
  PersonaId,
  SkillMetric,
  StartupProfile,
} from "@/types/founderlens";
import { INITIAL_WIDGETS } from "@/data/mockData";

export const EMPTY_STARTUP_PROFILE: StartupProfile = {
  startupName: "",
  oneLinePitch: "",
  domains: ["SaaS"],
  maturityStage: "Pure Ideation",
  businessModel: "B2B SaaS",
  techBusinessBalance: 50,
  weeklyHours: "10–25 hrs",
  targetIcp: "",
  coreProblem: "",
  initialPricing: "",
};

export const EMPTY_HEALTH_METRICS: HealthMetrics = {
  marketViability: 0,
  technicalReadiness: 0,
  milestoneProgress: 0,
  weeklyDelta: 0,
};

export function createBaselineSkills(stage: FounderStage = "undergrad"): SkillMetric[] {
  const fundraisingReq = stage === "pre-college" ? 50 : stage === "undergrad" ? 68 : 82;
  return [
    {
      id: "customer-discovery",
      name: "Customer discovery",
      current: 50,
      required: 80,
      recommendation: "Complete onboarding to generate tailored discovery priorities for your ICP.",
      recommendedBy: "customer",
    },
    {
      id: "product-strategy",
      name: "Product strategy",
      current: 50,
      required: 80,
      recommendation: "Define your core problem and 30-day milestones to lock your v1 scope.",
      recommendedBy: "boss",
    },
    {
      id: "growth-systems",
      name: "Growth systems",
      current: 45,
      required: 72,
      recommendation: "Identify your first repeatable acquisition channel once v1 is validated.",
      recommendedBy: "boss",
    },
    {
      id: "technical-fluency",
      name: "Technical fluency",
      current: 50,
      required: 75,
      recommendation: "Connect your repo or workspace links so The Intern can track execution readiness.",
      recommendedBy: "intern",
    },
    {
      id: "fundraising",
      name: "Fundraising",
      current: 40,
      required: fundraisingReq,
      recommendation: "Anchor your thesis and pricing hypothesis before building an investor narrative.",
      recommendedBy: "boss",
    },
  ];
}

export function createEmptyPersonas(): Record<PersonaId, PersonaConfig> {
  return {
    boss: {
      id: "boss",
      defaultTitle: "The Boss",
      displayName: "The Boss",
      lockedRole: "Strategic Advisor",
      roleIntegrityNote:
        "Role locked to Strategic Advisor & Investor Alignment. Tone can be tuned, strategic mandate stays intact.",
      toneSummary: "Authoritative, market-focused, investor-oriented",
      accent: "amber",
      orbClass: "sense-orb-amber",
      statusText: "Strategic Advisor · ready",
      parameters: {
        emotional_weight: 0.25,
        strictness: 0.84,
        feedback_history: [
          "Challenge weak assumptions early",
          "Anchor advice to seed-stage VC criteria",
          "Keep strategic directives concise",
        ],
      },
      messages: [],
      activityLog: [],
    },
    intern: {
      id: "intern",
      defaultTitle: "The Intern",
      displayName: "The Intern",
      lockedRole: "Execution Partner",
      roleIntegrityNote:
        "Role locked to Ground-Level Execution & QA. Supports research, checklists, and doc hygiene.",
      toneSummary: "Supportive, task-oriented, analytical",
      accent: "cyan",
      orbClass: "sense-orb-cyan",
      statusText: "Execution Partner · ready",
      parameters: {
        emotional_weight: 0.65,
        strictness: 0.45,
        feedback_history: [
          "Always list concrete next steps as checkboxes",
          "Flag pricing and copy inconsistencies proactively",
        ],
      },
      messages: [],
      activityLog: [],
    },
    assistant: {
      id: "assistant",
      defaultTitle: "Personal Assistant",
      displayName: "Personal Assistant",
      lockedRole: "Operations Lead",
      roleIntegrityNote:
        "Role locked to Scheduling, Prioritization & Daily Briefings. Keeps founder calendar protected.",
      toneSummary: "Organized, proactive, efficient",
      accent: "emerald",
      orbClass: "sense-orb-emerald",
      statusText: "Operations Lead · ready",
      parameters: {
        emotional_weight: 0.55,
        strictness: 0.62,
        cadence: "Daily briefing",
        feedback_history: [
          "Protect at least 90 minutes of deep work every morning",
          "Format reminders with exact time blocks",
        ],
      },
      messages: [],
      activityLog: [],
    },
    customer: {
      id: "customer",
      defaultTitle: "The Customer",
      displayName: "The Customer",
      lockedRole: "Market Mirror (ICP)",
      roleIntegrityNote:
        "Role locked to Simulated Target Buyer & Candid Feedback. Never sugarcoats UX or value friction.",
      toneSummary: "Feedback-driven, candid, market-reflective",
      accent: "coral",
      orbClass: "sense-orb",
      statusText: "Market Mirror · ready",
      parameters: {
        emotional_weight: 0.42,
        strictness: 0.72,
        feedback_history: [
          "Be brutally honest about onboarding friction",
          "Compare value directly against existing free workarounds",
        ],
      },
      messages: [],
      activityLog: [],
    },
  };
}

export function createEmptyWorkspace(params: {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string | null;
  provider: AuthProviderId;
  founderStage?: FounderStage;
}): PersistedWorkspace {
  const stage = params.founderStage || "undergrad";
  return {
    uid: params.uid,
    email: params.email,
    displayName: params.displayName,
    photoURL: params.photoURL || null,
    provider: params.provider,
    founderStage: stage,
    activePlan: "freemium",
    onboardingCompleted: false,
    createdAt: new Date().toISOString(),
    profile: { ...EMPTY_STARTUP_PROFILE },
    widgets: INITIAL_WIDGETS.map((w) => ({ ...w })),
    health: { ...EMPTY_HEALTH_METRICS },
    embeds: [],
    skills: createBaselineSkills(stage),
    signals: [],
    personas: createEmptyPersonas(),
    internTasks: [],
    scheduleBlocks: [],
    customerSignals: [],
    roadmap: [],
    investorTrends: [],
  };
}
