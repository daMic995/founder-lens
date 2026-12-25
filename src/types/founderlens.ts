export type FounderStage =
  | "pre-college"
  | "undergrad"
  | "early-career";

export type NavTab =
  | "overview"
  | "ai-team"
  | "signals"
  | "roadmap"
  | "pricing"
  | "settings";

export type PersonaId = "boss" | "intern" | "assistant" | "customer";

export type WidgetId =
  | "startup-health"
  | "connected-workspace"
  | "skill-gap"
  | "signal-feed"
  | "milestone-sprint"
  | "runway-snapshot";

export type AuthProviderId = "google" | "microsoft";

export type SyncStatus = "idle" | "loading" | "saving" | "synced" | "error" | "demo";

export interface WidgetConfig {
  id: WidgetId;
  title: string;
  description: string;
  visible: boolean;
  span: 1 | 2;
}

export interface JwtSession {
  authenticated: boolean;
  mode: "firebase" | "demo";
  provider: AuthProviderId;
  uid: string;
  user: {
    name: string;
    initials: string;
    email: string;
    photoURL?: string | null;
    roleLabel: string;
    stage: FounderStage;
  };
  accessToken: string;
  issuedAt: number;
  expiresInSeconds: number;
  autoRefresh: boolean;
  refreshIntervalHours: number;
  lastRefreshedLabel: string;
  status: "active" | "refreshing" | "expired";
}

export interface StartupProfile {
  startupName: string;
  oneLinePitch: string;
  domains: string[];
  maturityStage: string;
  businessModel: string;
  techBusinessBalance: number; // 0 = business-led, 100 = technical-led
  weeklyHours: string;
  targetIcp: string;
  coreProblem: string;
  initialPricing: string;
}

export interface HealthMetrics {
  marketViability: number;
  technicalReadiness: number;
  milestoneProgress: number;
  weeklyDelta: number;
}

export interface SkillMetric {
  id: string;
  name: string;
  current: number;
  required: number;
  recommendation: string;
  recommendedBy: PersonaId;
}

export interface ExternalEmbed {
  id: string;
  title: string;
  provider: "Notion" | "Google Sheets" | "Figma" | "Custom Link";
  url: string;
  updatedAt: string;
  synced: boolean;
  previewType: "board" | "sheet" | "iframe";
}

export interface SignalAlert {
  id: string;
  title: string;
  summary: string;
  category: "investor" | "demand" | "market" | "ops";
  personaId: PersonaId;
  timestamp: string;
  severity: "high" | "medium" | "positive";
  unread: boolean;
  metricTag?: string;
}

export interface PersonaParameters {
  emotional_weight: number; // 0.00 - 1.00
  strictness: number; // 0.00 - 1.00
  feedback_history: string[];
  cadence?: string;
}

export interface PersonaMessage {
  id: string;
  sender: "persona" | "user";
  content: string;
  timestamp: string;
  tag?: string;
}

export interface PersonaActivity {
  id: string;
  action: string;
  timestamp: string;
  status: "completed" | "live" | "scheduled";
}

export interface PersonaConfig {
  id: PersonaId;
  defaultTitle: string;
  displayName: string;
  lockedRole: string;
  roleIntegrityNote: string;
  toneSummary: string;
  accent: "amber" | "cyan" | "emerald" | "coral";
  orbClass: string;
  statusText: string;
  parameters: PersonaParameters;
  messages: PersonaMessage[];
  activityLog: PersonaActivity[];
}

export interface InternTask {
  id: string;
  title: string;
  category: "Review" | "Research" | "Ops" | "Docs";
  completed: boolean;
  note?: string;
}

export interface ScheduleBlock {
  id: string;
  time: string;
  title: string;
  type: "focus" | "meeting" | "reminder";
  reminderEnabled: boolean;
}

export interface CustomerSignal {
  id: string;
  title: string;
  type: "feature" | "pain-point" | "demand-shift";
  votes: number;
  quote: string;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  phase: "Now (30d)" | "Next (60d)" | "Later (90d)";
  owner: string;
  completed: boolean;
  impactPoints: number;
}

export interface InvestorTrend {
  sector: string;
  momentum: string;
  fit: number;
  tone: "emerald" | "cyan" | "amber";
}

export type PlanId = "freemium" | "pro" | "studio";

export interface PersistedWorkspace {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string | null;
  provider: AuthProviderId;
  founderStage: FounderStage;
  activePlan: PlanId;
  onboardingCompleted?: boolean;
  createdAt?: string;
  profile: StartupProfile;
  widgets: WidgetConfig[];
  health: HealthMetrics;
  embeds: ExternalEmbed[];
  skills: SkillMetric[];
  signals: SignalAlert[];
  personas: Record<PersonaId, PersonaConfig>;
  internTasks: InternTask[];
  scheduleBlocks: ScheduleBlock[];
  customerSignals: CustomerSignal[];
  roadmap: RoadmapMilestone[];
  investorTrends?: InvestorTrend[];
}
