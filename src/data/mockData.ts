import {
  CustomerSignal,
  ExternalEmbed,
  FounderStage,
  HealthMetrics,
  InternTask,
  JwtSession,
  PersonaConfig,
  PersonaId,
  RoadmapMilestone,
  ScheduleBlock,
  SignalAlert,
  SkillMetric,
  StartupProfile,
  WidgetConfig,
} from "@/types/founderlens";

export const FOUNDER_STAGE_META: Record<
  FounderStage,
  {
    label: string;
    roleBadge: string;
    tagline: string;
    defaultHours: string;
    skillFocus: string;
  }
> = {
  "pre-college": {
    label: "Pre-College",
    roleBadge: "Pre-College Builder",
    tagline: "High-school & gap-year founders turning curiosity into a first product.",
    defaultHours: "<10 hrs",
    skillFocus: "Customer discovery & shipping MVP v1",
  },
  undergrad: {
    label: "Undergrad",
    roleBadge: "Undergrad Founder",
    tagline: "University builders balancing classes, hackathons, and pre-seed traction.",
    defaultHours: "10–25 hrs",
    skillFocus: "Product strategy, validation & campus beta",
  },
  "early-career": {
    label: "Early Career Professional",
    roleBadge: "Early Career Founder",
    tagline: "Operators & engineers transitioning nights-and-weekends prototypes into companies.",
    defaultHours: "20+ hrs",
    skillFocus: "Fundraising readiness & GTM velocity",
  },
};

export function createMockJwt(provider: "google" | "microsoft", email: string): string {
  const header = btoa(JSON.stringify({ alg: "RS256", typ: "JWT", kid: "fl-firebase-2026" }))
    .replace(/=/g, "");
  const payload = btoa(
    JSON.stringify({
      sub: provider === "google" ? "goog_1094827103" : "msft_oid_89421a",
      email,
      iss: "https://securetoken.google.com/founderlens-demo",
      aud: "founderlens-demo",
      firebase: {
        sign_in_provider: provider === "microsoft" ? "microsoft.com" : "google.com",
      },
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
  ).replace(/=/g, "");
  const sig = "k9X2vM8qLp0Rz7TnW4yB1cF6hJ3dE5sA9uV0wQ2xZ8";
  return `${header}.${payload}.${sig}`;
}

export const INITIAL_SESSION: JwtSession = {
  authenticated: true,
  mode: "demo",
  provider: "google",
  uid: "demo_founder_01",
  user: {
    name: "Alex Morgan",
    initials: "AM",
    email: "alex.morgan@founderlens.app",
    photoURL: null,
    roleLabel: "Undergrad Founder",
    stage: "undergrad",
  },
  accessToken: createMockJwt("google", "alex.morgan@founderlens.app"),
  issuedAt: Date.now() - 1000 * 60 * 14,
  expiresInSeconds: 2760,
  autoRefresh: true,
  refreshIntervalHours: 1,
  lastRefreshedLabel: "14m ago",
  status: "active",
};

export const INITIAL_STARTUP_PROFILE: StartupProfile = {
  startupName: "FounderLens",
  oneLinePitch: "AI-powered operating system turning pre-startup founder energy into focused execution.",
  domains: ["SaaS", "AI Tools"],
  maturityStage: "Problem / Market Validation",
  businessModel: "B2B SaaS",
  techBusinessBalance: 55,
  weeklyHours: "10–25 hrs",
  targetIcp: "Pre-seed solo founders and technical student builders validating their first product.",
  coreProblem: "Context switching across docs, validation calls, and investor prep without a structured operating cadence.",
  initialPricing: "$12 / founder / month",
};

export const INITIAL_WIDGETS: WidgetConfig[] = [
  {
    id: "startup-health",
    title: "Startup health",
    description: "Composite 0–100 score across viability, readiness, and milestones.",
    visible: true,
    span: 2,
  },
  {
    id: "connected-workspace",
    title: "Connected workspace",
    description: "Embed Notion pages, Google Sheets trackers, or live product URLs.",
    visible: true,
    span: 1,
  },
  {
    id: "skill-gap",
    title: "Skill gap tracker",
    description: "Current founder capability benchmarked against market demand.",
    visible: true,
    span: 1,
  },
  {
    id: "signal-feed",
    title: "Signal feed",
    description: "Proactive AI alerts on investor trends, customer demand, and market shifts.",
    visible: true,
    span: 2,
  },
  {
    id: "milestone-sprint",
    title: "Active sprint focus",
    description: "Quick-toggle 30-day execution targets linked directly to your health score.",
    visible: false,
    span: 1,
  },
  {
    id: "runway-snapshot",
    title: "Pre-seed readiness",
    description: "Compact investor narrative and burn/runway discipline checklist.",
    visible: false,
    span: 1,
  },
];

export const INITIAL_HEALTH_METRICS: HealthMetrics = {
  marketViability: 91,
  technicalReadiness: 78,
  milestoneProgress: 83,
  weeklyDelta: 6,
};

export const INITIAL_EMBEDS: ExternalEmbed[] = [
  {
    id: "embed-notion",
    title: "Launch board",
    provider: "Notion",
    url: "https://notion.so/founderlens/launch-board",
    updatedAt: "Updated 8m ago",
    synced: true,
    previewType: "board",
  },
  {
    id: "embed-sheets",
    title: "Seed financial model",
    provider: "Google Sheets",
    url: "https://docs.google.com/spreadsheets/d/founderlens-runway-2026",
    updatedAt: "Updated 32m ago",
    synced: true,
    previewType: "sheet",
  },
  {
    id: "embed-live",
    title: "Interactive reference",
    provider: "Custom Link",
    url: "https://founderlens-one.vercel.app/",
    updatedAt: "Live iframe",
    synced: true,
    previewType: "iframe",
  },
];

export const INITIAL_SKILLS: SkillMetric[] = [
  {
    id: "customer-discovery",
    name: "Customer discovery",
    current: 88,
    required: 80,
    recommendation: "Strong advantage — synthesize your last 5 interviews into a sharable positioning memo.",
    recommendedBy: "customer",
  },
  {
    id: "product-strategy",
    name: "Product strategy",
    current: 62,
    required: 85,
    recommendation: "Cut 2 secondary features from v1 and lock the 5-minute activation path before Friday.",
    recommendedBy: "boss",
  },
  {
    id: "growth-systems",
    name: "Growth systems",
    current: 48,
    required: 72,
    recommendation: "Add a repeatable waitlist referral loop and publish 2 build-in-public teardowns weekly.",
    recommendedBy: "boss",
  },
  {
    id: "technical-fluency",
    name: "Technical fluency",
    current: 74,
    required: 76,
    recommendation: "Almost at benchmark — finish telemetry instrumentation on onboarding drop-offs.",
    recommendedBy: "intern",
  },
  {
    id: "fundraising",
    name: "Fundraising",
    current: 39,
    required: 68,
    recommendation: "Biggest gap: build a 10-slide pre-seed narrative anchored on weekly retention and ICP pull.",
    recommendedBy: "boss",
  },
];

export const INITIAL_SIGNALS: SignalAlert[] = [
  {
    id: "sig-1",
    title: "Fundraising window opening",
    summary: "Seed activity in AI founder productivity tools is up 18% this month across 14 tracked micro-VCs.",
    category: "investor",
    personaId: "boss",
    timestamp: "12m ago",
    severity: "positive",
    unread: true,
    metricTag: "+18% VC Flow",
  },
  {
    id: "sig-2",
    title: "Demand signal detected",
    summary: "Beta users are asking for a lighter-weight export flow and instant Notion/Sheets embed sync.",
    category: "demand",
    personaId: "customer",
    timestamp: "41m ago",
    severity: "high",
    unread: true,
    metricTag: "7 Requests",
  },
  {
    id: "sig-3",
    title: "Brief ready for review",
    summary: "3 customer discovery transcripts summarized into recurring activation objections and quick wins.",
    category: "ops",
    personaId: "intern",
    timestamp: "2h ago",
    severity: "medium",
    unread: true,
    metricTag: "3 Interviews",
  },
  {
    id: "sig-4",
    title: "Focus block protected",
    summary: "Moved non-urgent roadmap sync to Thursday so your 10:30–12:00 build sprint stays uninterrupted.",
    category: "ops",
    personaId: "assistant",
    timestamp: "3h ago",
    severity: "positive",
    unread: false,
    metricTag: "90m Focus",
  },
  {
    id: "sig-5",
    title: "Competitor pricing shift",
    summary: "Two adjacent startup planning tools raised entry tiers to $29/mo — your $12 student-friendly tier widens wedge.",
    category: "market",
    personaId: "boss",
    timestamp: "5h ago",
    severity: "medium",
    unread: false,
    metricTag: "Pricing Wedge",
  },
];

export const SIMULATED_SIGNAL_POOL: Omit<SignalAlert, "id" | "timestamp" | "unread">[] = [
  {
    title: "New pre-seed thesis match (86%)",
    summary: "Campus Ventures updated their Q4 thesis to prioritize solo-founder AI co-pilots with organic pull.",
    category: "investor",
    personaId: "boss",
    severity: "positive",
    metricTag: "86% Fit",
  },
  {
    title: "Onboarding friction spike flagged",
    summary: "Simulated ICP cohort paused at step 2 when asked for pricing model before seeing live dashboard output.",
    category: "demand",
    personaId: "customer",
    severity: "high",
    metricTag: "Activation Risk",
  },
  {
    title: "Pitch deck copy audit finished",
    summary: "Caught 2 inconsistent TAM citations on Slide 5 and tightened the problem statement by 28 words.",
    category: "ops",
    personaId: "intern",
    severity: "medium",
    metricTag: "2 Fixes",
  },
  {
    title: "Investor follow-up reminder queued",
    summary: "Maya from FirstCheck replied yesterday — drafted a concise 3-bullet traction update for your 2:00 PM slot.",
    category: "ops",
    personaId: "assistant",
    severity: "positive",
    metricTag: "Due 2:00 PM",
  },
];

export const INITIAL_PERSONAS: Record<PersonaId, PersonaConfig> = {
  boss: {
    id: "boss",
    defaultTitle: "The Boss",
    displayName: "The Boss",
    lockedRole: "Strategic Advisor",
    roleIntegrityNote: "Role locked to Strategic Advisor & Investor Alignment. Tone can be tuned, strategic mandate stays intact.",
    toneSummary: "Authoritative, market-focused, investor-oriented",
    accent: "amber",
    orbClass: "sense-orb-amber",
    statusText: "Strategic Advisor · online",
    parameters: {
      emotional_weight: 0.25,
      strictness: 0.84,
      feedback_history: [
        "Challenge weak assumptions early",
        "Anchor advice to seed-stage VC criteria",
        "Keep strategic directives concise",
      ],
    },
    messages: [
      {
        id: "b-1",
        sender: "persona",
        content:
          "Your strongest signal this week is customer pull. Keep the next sprint narrow: prove the export workflow and 5-minute activation before adding another feature.",
        timestamp: "08:30",
        tag: "Strategic Directive",
      },
      {
        id: "b-2",
        sender: "persona",
        content:
          "I mapped 14 pre-seed funds actively writing checks into founder workflow tools. 6 have a thesis match above 80% — if your weekly active retention holds for 2 more sprints, we open warm intros.",
        timestamp: "09:12",
        tag: "Investor Alignment",
      },
      {
        id: "b-3",
        sender: "user",
        content: "What should I prioritize before Friday's investor coffee chat?",
        timestamp: "09:18",
      },
      {
        id: "b-4",
        sender: "persona",
        content:
          "Three things only: (1) lock a 1-sentence wedge showing why students pick you over Notion templates, (2) bring 3 verbatim customer quotes with willingness-to-pay numbers, and (3) cut your roadmap deck to one 60-day milestone.",
        timestamp: "09:19",
      },
    ],
    activityLog: [
      { id: "ba-1", action: "Benchmarked 14 seed VC theses against FounderLens", timestamp: "12m ago", status: "completed" },
      { id: "ba-2", action: "Monitoring SaaS pre-seed valuation multiples", timestamp: "Live", status: "live" },
      { id: "ba-3", action: "Quarterly investor narrative pressure-test", timestamp: "Fri 14:00", status: "scheduled" },
    ],
  },
  intern: {
    id: "intern",
    defaultTitle: "The Intern",
    displayName: "The Intern",
    lockedRole: "Execution Partner",
    roleIntegrityNote: "Role locked to Ground-Level Execution & QA. Supports research, checklists, and doc hygiene.",
    toneSummary: "Supportive, task-oriented, analytical",
    accent: "cyan",
    orbClass: "sense-orb-cyan",
    statusText: "Execution Partner · online",
    parameters: {
      emotional_weight: 0.65,
      strictness: 0.45,
      feedback_history: [
        "Always list concrete next steps as checkboxes",
        "Flag pricing and copy inconsistencies proactively",
      ],
    },
    messages: [
      {
        id: "i-1",
        sender: "persona",
        content:
          "I cleaned up the 3 interview transcripts from Tuesday and tagged three repeated objections around setup friction. Want me to turn them into a 1-page product brief?",
        timestamp: "08:45",
        tag: "Research Summary",
      },
      {
        id: "i-2",
        sender: "persona",
        content:
          "Daily execution queue is 4/6 complete. I also caught a typo in your Freemium tier table ($0/month vs Free forever) and staged the fix for review.",
        timestamp: "09:24",
        tag: "Status Update",
      },
    ],
    activityLog: [
      { id: "ia-1", action: "Audited pricing doc for copy & math consistency", timestamp: "24m ago", status: "completed" },
      { id: "ia-2", action: "Tagged 18 beta feedback snippets by urgency", timestamp: "2h ago", status: "completed" },
      { id: "ia-3", action: "Compiling weekly internal status digest", timestamp: "Live", status: "live" },
    ],
  },
  assistant: {
    id: "assistant",
    defaultTitle: "Personal Assistant",
    displayName: "Personal Assistant",
    lockedRole: "Operations Lead",
    roleIntegrityNote: "Role locked to Scheduling, Prioritization & Daily Briefings. Keeps founder calendar protected.",
    toneSummary: "Organized, proactive, efficient",
    accent: "emerald",
    orbClass: "sense-orb-emerald",
    statusText: "Operations Lead · online",
    parameters: {
      emotional_weight: 0.55,
      strictness: 0.62,
      cadence: "Daily briefing",
      feedback_history: [
        "Protect at least 90 minutes of deep work every morning",
        "Format reminders with exact time blocks",
      ],
    },
    messages: [
      {
        id: "a-1",
        sender: "persona",
        content:
          "Good morning! Your deep-focus block is protected from 10:30–12:00. I shifted the non-urgent roadmap review to Thursday afternoon so your morning stays clear.",
        timestamp: "08:15",
        tag: "Schedule Sync",
      },
      {
        id: "a-2",
        sender: "persona",
        content:
          "Priority briefing ready: (1) Ship the export prototype test, (2) Reply to Maya at FirstCheck before 2:00 PM, (3) Sign off on the updated Freemium pricing copy.",
        timestamp: "08:42",
        tag: "Daily Briefing",
      },
    ],
    activityLog: [
      { id: "aa-1", action: "Protected 10:30–12:00 Deep Focus block", timestamp: "1h ago", status: "completed" },
      { id: "aa-2", action: "Queued reminder for Maya investor reply", timestamp: "14:00", status: "scheduled" },
      { id: "aa-3", action: "Formatting tomorrow's 08:30 priority briefing", timestamp: "Live", status: "live" },
    ],
  },
  customer: {
    id: "customer",
    defaultTitle: "The Customer",
    displayName: "The Customer",
    lockedRole: "Market Mirror (ICP)",
    roleIntegrityNote: "Role locked to Simulated Target Buyer & Candid Feedback. Never sugarcoats UX or value friction.",
    toneSummary: "Feedback-driven, candid, market-reflective",
    accent: "coral",
    orbClass: "sense-orb",
    statusText: "Market Mirror · online",
    parameters: {
      emotional_weight: 0.42,
      strictness: 0.72,
      feedback_history: [
        "Be brutally honest about onboarding friction",
        "Compare value directly against free Notion templates",
      ],
    },
    messages: [
      {
        id: "c-1",
        sender: "persona",
        content:
          "I like the startup health score concept, honestly — but if I land here between classes, I need to understand what I get in the first five minutes without filling out a huge form.",
        timestamp: "09:02",
        tag: "Candid Feedback",
      },
      {
        id: "c-2",
        sender: "persona",
        content:
          "Pain point logged: activation clarity. Also seeing a demand shift — 7 of us in the beta cohort asked for 1-click Google Sheets sync so we don't maintain two trackers.",
        timestamp: "09:30",
        tag: "Demand Alert",
      },
    ],
    activityLog: [
      { id: "ca-1", action: "Triggered demand-shift alert: lighter export flow", timestamp: "41m ago", status: "completed" },
      { id: "ca-2", action: "Logged pain point: 5-minute activation clarity", timestamp: "1h ago", status: "completed" },
      { id: "ca-3", action: "Simulating undergrad founder cohort reaction", timestamp: "Live", status: "live" },
    ],
  },
};

export const INITIAL_INTERN_TASKS: InternTask[] = [
  { id: "t-1", title: "Review 3 customer interview transcripts", category: "Research", completed: true },
  { id: "t-2", title: "Fix pricing table copy typos ($0 Freemium)", category: "Docs", completed: true },
  { id: "t-3", title: "Tag top 10 beta feature requests by demand", category: "Research", completed: true },
  { id: "t-4", title: "Draft weekly internal status update", category: "Ops", completed: true },
  { id: "t-5", title: "Audit onboarding modal mobile spacing", category: "Review", completed: false },
  { id: "t-6", title: "Verify Notion & Sheets embed links", category: "Ops", completed: false },
];

export const INITIAL_SCHEDULE: ScheduleBlock[] = [
  { id: "s-1", time: "08:42", title: "Daily Priority Briefing & Signal Triage", type: "reminder", reminderEnabled: true },
  { id: "s-2", time: "10:30", title: "Protected Focus Block: Export Flow MVP", type: "focus", reminderEnabled: true },
  { id: "s-3", time: "14:00", title: "Reply to Maya (FirstCheck Ventures)", type: "reminder", reminderEnabled: true },
  { id: "s-4", time: "16:30", title: "2x Undergrad Founder Discovery Calls", type: "meeting", reminderEnabled: false },
];

export const INITIAL_CUSTOMER_SIGNALS: CustomerSignal[] = [
  {
    id: "cs-1",
    title: "1-click Notion & Google Sheets live embed",
    type: "feature",
    votes: 14,
    quote: "I already track runway in Sheets — let me paste the link right on my home canvas.",
  },
  {
    id: "cs-2",
    title: "First-5-minute activation clarity",
    type: "pain-point",
    votes: 11,
    quote: "Show me my health score immediately before asking 10 setup questions.",
  },
  {
    id: "cs-3",
    title: "Lighter-weight investor update export",
    type: "demand-shift",
    votes: 9,
    quote: "Weekly 3-bullet PDF/Markdown export would save me 2 hours every Sunday.",
  },
];

export const INITIAL_ROADMAP: RoadmapMilestone[] = [
  { id: "rm-1", title: "Complete 10 pre-seed ICP discovery interviews", phase: "Now (30d)", owner: "Alex + The Customer", completed: true, impactPoints: 5 },
  { id: "rm-2", title: "Ship customizable widget grid & Sheets embed", phase: "Now (30d)", owner: "Alex + The Intern", completed: true, impactPoints: 5 },
  { id: "rm-3", title: "Prove 5-minute onboarding activation (<60s to first value)", phase: "Now (30d)", owner: "Alex", completed: false, impactPoints: 6 },
  { id: "rm-4", title: "Publish student-friendly $12/mo Founder Pro tier", phase: "Next (60d)", owner: "The Boss + Alex", completed: false, impactPoints: 5 },
  { id: "rm-5", title: "Reach 40 weekly active beta founders (45% W4 retention)", phase: "Next (60d)", owner: "Full AI Team", completed: false, impactPoints: 7 },
  { id: "rm-6", title: "Open 6 high-fit (>80%) pre-seed VC warm intros", phase: "Later (90d)", owner: "The Boss", completed: false, impactPoints: 8 },
];

export const INVESTOR_TRENDS = [
  { sector: "AI Workflow Co-pilots", momentum: "+31%", fit: 88, tone: "emerald" as const },
  { sector: "Capital-Efficient B2B SaaS", momentum: "+24%", fit: 82, tone: "cyan" as const },
  { sector: "Solo-Founder Tooling", momentum: "+18%", fit: 78, tone: "amber" as const },
];

export function generatePersonaReply(persona: PersonaConfig, userPrompt: string): string {
  const { strictness, emotional_weight, feedback_history } = persona.parameters;
  const concise = feedback_history.some((f) => f.toLowerCase().includes("concise"));
  const lowered = userPrompt.toLowerCase();

  if (persona.id === "boss") {
    const opener =
      strictness >= 0.7
        ? "Be ruthless with focus here."
        : "Solid question — let's look at this through an investor lens.";
    const core = lowered.includes("price") || lowered.includes("pricing")
      ? "Keep Freemium frictionless for students, and anchor your $12 Pro tier on investor-grade clarity and unlimited AI team sprints. Investors love bottom-up conversion proof."
      : lowered.includes("investor") || lowered.includes("fund") || lowered.includes("vc")
      ? "6 of the 14 funds I mapped care most about weekly retention and organic founder referrals — not slide count. Bring 3 retention data points before pitching."
      : "Tie this directly to one measurable weekly outcome. If it doesn't move Market Viability or close your Fundraising gap within 14 days, defer it.";
    const closer = concise ? "" : " Report back once you have a single metric to back it up.";
    return `${opener} ${core}${closer}`;
  }

  if (persona.id === "intern") {
    const warmth = emotional_weight >= 0.5 ? "On it! " : "Logged. ";
    if (lowered.includes("typo") || lowered.includes("doc") || lowered.includes("review")) {
      return `${warmth}I've queued a line-by-line review of your copy and docs, added it to today's checklist, and will flag any metric or phrasing mismatches immediately.`;
    }
    return `${warmth}I broke "${userPrompt.slice(0, 64)}" into 2 concrete checklist items and cross-checked it against our recent interview notes. Ready whenever you want me to draft the summary!`;
  }

  if (persona.id === "assistant") {
    return `Got it — I've formatted that into your priority queue and protected a 45-minute execution slot after your 10:30 focus block. Reminder trigger is armed so nothing slips today.`;
  }

  // customer
  const candor =
    strictness >= 0.65
      ? "Speaking candidly as your target user: "
      : "From a user perspective, ";
  if (lowered.includes("onboard") || lowered.includes("setup")) {
    return `${candor}don't make me configure 20 fields up front. Give me a live workspace in 30 seconds and let me tweak my profile once I trust the tool.`;
  }
  return `${candor}I'd only pay for this over a free Notion doc if it saves me at least 2 hours a week and tells me what I'm missing before I waste a sprint. Make that payoff obvious on screen one.`;
}
