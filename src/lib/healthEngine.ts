import {
  CustomerSignal,
  ExternalEmbed,
  HealthMetrics,
  InternTask,
  RoadmapMilestone,
  SkillMetric,
  StartupProfile,
} from "@/types/founderlens";

export interface HealthContextInput {
  profile: StartupProfile;
  skills: SkillMetric[];
  roadmap: RoadmapMilestone[];
  customerSignals: CustomerSignal[];
  embeds: ExternalEmbed[];
  internTasks: InternTask[];
  previousHealth?: HealthMetrics;
}

function clamp(n: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

/**
 * Computes live Startup Health Metrics from the founder's living context graph.
 */
export function computeHealthMetrics(input: HealthContextInput): HealthMetrics {
  const {
    profile,
    skills,
    roadmap,
    customerSignals,
    embeds,
    internTasks,
    previousHealth,
  } = input;

  // 1. Market Viability (0-100)
  let marketBase = 25;
  if (profile.maturityStage.includes("Customers")) marketBase = 58;
  else if (profile.maturityStage.includes("MVP")) marketBase = 48;
  else if (profile.maturityStage.includes("Validation")) marketBase = 40;
  else if (profile.startupName.trim()) marketBase = 32;

  const clarityBonus =
    (profile.oneLinePitch.trim() ? 6 : 0) +
    (profile.targetIcp.trim() ? 7 : 0) +
    (profile.coreProblem.trim() ? 7 : 0) +
    (profile.initialPricing.trim() ? 5 : 0);

  const discoverySkill = skills.find((s) => s.id === "customer-discovery")?.current ?? 50;
  const signalVotes = customerSignals.reduce((acc, s) => acc + s.votes, 0);
  const customerProofBonus = Math.min(18, customerSignals.length * 4 + Math.floor(signalVotes / 3));

  const marketViability = clamp(
    marketBase + clarityBonus + (discoverySkill - 50) * 0.2 + customerProofBonus,
    10,
    98
  );

  // 2. Technical Readiness (0-100)
  const techSkill = skills.find((s) => s.id === "technical-fluency")?.current ?? 50;
  const productSkill = skills.find((s) => s.id === "product-strategy")?.current ?? 50;
  const embedBonus = Math.min(12, embeds.length * 4);
  const completedTasks = internTasks.filter((t) => t.completed).length;
  const taskBonus = internTasks.length > 0 ? Math.round((completedTasks / internTasks.length) * 12) : 0;

  const technicalReadiness = clamp(
    28 +
      profile.techBusinessBalance * 0.25 +
      techSkill * 0.28 +
      productSkill * 0.14 +
      embedBonus +
      taskBonus,
    10,
    98
  );

  // 3. Milestone Progress (0-100)
  const hoursBonus =
    profile.weeklyHours === "Full-time"
      ? 24
      : profile.weeklyHours === "20+ hrs"
      ? 20
      : profile.weeklyHours === "10–25 hrs"
      ? 16
      : 10;

  let milestoneRatio = 0;
  if (roadmap.length > 0) {
    const totalImpact = roadmap.reduce((acc, m) => acc + m.impactPoints, 0);
    const completedImpact = roadmap
      .filter((m) => m.completed)
      .reduce((acc, m) => acc + m.impactPoints, 0);
    milestoneRatio = totalImpact > 0 ? completedImpact / totalImpact : 0;
  }

  const milestoneProgress = clamp(
    22 + hoursBonus + Math.round(milestoneRatio * 52),
    10,
    98
  );

  const prevComposite = previousHealth
    ? Math.round(
        previousHealth.marketViability * 0.4 +
          previousHealth.technicalReadiness * 0.3 +
          previousHealth.milestoneProgress * 0.3
      )
    : 0;
  const nextComposite = Math.round(
    marketViability * 0.4 + technicalReadiness * 0.3 + milestoneProgress * 0.3
  );

  const weeklyDelta =
    prevComposite > 0
      ? Math.max(-15, Math.min(25, nextComposite - prevComposite + (previousHealth?.weeklyDelta ?? 0)))
      : 0;

  return {
    marketViability,
    technicalReadiness,
    milestoneProgress,
    weeklyDelta: prevComposite === nextComposite ? previousHealth?.weeklyDelta ?? 0 : weeklyDelta,
  };
}

/**
 * Computes the founder's current week number (1-52) since workspace creation.
 */
export function computeFounderWeek(createdAt?: string): number {
  if (!createdAt) return 1;
  const start = new Date(createdAt).getTime();
  if (Number.isNaN(start)) return 1;
  const diffDays = Math.max(0, Math.floor((Date.now() - start) / (1000 * 60 * 60 * 24)));
  return Math.min(52, Math.floor(diffDays / 7) + 1);
}

/**
 * Computes an aggregate investor thesis fit percentage from investorTrends or health metrics.
 */
export function computeThesisFit(
  investorTrends: { fit: number }[] | undefined,
  compositeScore: number
): number {
  if (investorTrends && investorTrends.length > 0) {
    const avg =
      investorTrends.reduce((sum, t) => sum + t.fit, 0) / investorTrends.length;
    return clamp(avg, 0, 100);
  }
  return clamp(compositeScore, 0, 100);
}
