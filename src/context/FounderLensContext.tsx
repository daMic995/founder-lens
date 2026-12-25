"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  User,
  getRedirectResult,
  onIdTokenChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
} from "firebase/auth";
import {
  AuthProviderId,
  CustomerSignal,
  ExternalEmbed,
  FounderStage,
  HealthMetrics,
  InternTask,
  InvestorTrend,
  JwtSession,
  NavTab,
  PersonaConfig,
  PersonaId,
  PersonaParameters,
  PlanId,
  RoadmapMilestone,
  ScheduleBlock,
  SignalAlert,
  SkillMetric,
  StartupProfile,
  SyncStatus,
  WidgetConfig,
  WidgetId,
} from "@/types/founderlens";
import {
  FOUNDER_STAGE_META,
  INITIAL_CUSTOMER_SIGNALS,
  INITIAL_EMBEDS,
  INITIAL_HEALTH_METRICS,
  INITIAL_INTERN_TASKS,
  INITIAL_PERSONAS,
  INITIAL_ROADMAP,
  INITIAL_SCHEDULE,
  INITIAL_SESSION,
  INITIAL_SIGNALS,
  INITIAL_SKILLS,
  INITIAL_STARTUP_PROFILE,
  INITIAL_WIDGETS,
  INVESTOR_TRENDS,
  SIMULATED_SIGNAL_POOL,
  createMockJwt,
} from "@/data/mockData";
import {
  EMPTY_HEALTH_METRICS,
  EMPTY_STARTUP_PROFILE,
  createBaselineSkills,
  createEmptyPersonas,
  createEmptyWorkspace,
} from "@/data/defaults";
import { computeFounderWeek, computeHealthMetrics } from "@/lib/healthEngine";
import { FounderContextPayload } from "@/lib/ai/contextPrompt";
import {
  auth,
  detectProviderFromFirebase,
  formatProviderLabel,
  googleProvider,
  isFirebaseConfigured,
  mapFirebaseAuthError,
  microsoftProvider,
} from "@/lib/firebase";
import {
  createInitialUserWorkspace,
  loadUserWorkspace,
  saveUserWorkspace,
} from "@/lib/firestoreStore";

function deriveInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FL";
  return parts
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

interface FounderLensContextValue {
  // Firebase / Persistence Status
  firebaseConfigured: boolean;
  authLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  syncStatus: SyncStatus;

  // Navigation & Global Overlays
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  teamDrawerOpen: boolean;
  setTeamDrawerOpen: (open: boolean) => void;
  activePersonaId: PersonaId;
  setActivePersonaId: (id: PersonaId) => void;
  openPersonaChat: (id: PersonaId, asDrawer?: boolean) => void;
  onboardingOpen: boolean;
  setOnboardingOpen: (open: boolean) => void;
  pricingModalOpen: boolean;
  setPricingModalOpen: (open: boolean) => void;
  sessionModalOpen: boolean;
  setSessionModalOpen: (open: boolean) => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  personaSettingsId: PersonaId | null;
  setPersonaSettingsId: (id: PersonaId | null) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // Auth & JWT Session
  session: JwtSession;
  signIn: (
    provider: AuthProviderId,
    options?: { email?: string; name?: string; launchOnboarding?: boolean }
  ) => Promise<void>;
  signOut: () => Promise<void>;
  refreshJwtToken: () => Promise<void>;
  toggleAutoRefresh: (enabled: boolean) => void;
  setRefreshInterval: (hours: number) => void;

  // Startup Profile & Plan
  profile: StartupProfile;
  updateProfile: (partial: Partial<StartupProfile>, stage?: FounderStage) => void;
  activePlan: PlanId;
  setActivePlan: (plan: PlanId) => void;
  onboardingCompleted: boolean;
  founderWeek: number;
  investorTrends: InvestorTrend[];
  bootstrappingAi: boolean;
  aiLoadingPersona: PersonaId | null;
  completeOnboarding: (payload: {
    stage: FounderStage;
    profile: StartupProfile;
    skillScores: Record<string, number>;
    personaDrafts: Record<PersonaId, { name: string; strictness: number }>;
    initialEmbedUrl?: string;
    initialMilestones: string[];
  }) => Promise<void>;

  // Dashboard Customizable Widgets
  widgets: WidgetConfig[];
  reorderWidgets: (fromId: WidgetId, toId: WidgetId) => void;
  moveWidgetStep: (id: WidgetId, direction: -1 | 1) => void;
  toggleWidgetVisibility: (id: WidgetId, visible?: boolean) => void;
  toggleWidgetSpan: (id: WidgetId) => void;
  resetWidgetLayout: () => void;

  // Health & Metrics
  health: HealthMetrics;
  compositeScore: number;
  updateHealthMetric: (key: keyof Omit<HealthMetrics, "weeklyDelta">, value: number) => void;

  // External Embeds
  embeds: ExternalEmbed[];
  activeEmbedId: string;
  setActiveEmbedId: (id: string) => void;
  addOrUpdateEmbed: (url: string, title?: string) => void;

  // Skills
  skills: SkillMetric[];
  updateSkillScore: (id: string, current: number) => void;

  // Signals
  signals: SignalAlert[];
  unreadSignalsCount: number;
  markSignalRead: (id: string) => void;
  markAllSignalsRead: () => void;
  simulateNewSignal: () => void;

  // Multi-Persona AI Team
  personas: Record<PersonaId, PersonaConfig>;
  sendPersonaMessage: (personaId: PersonaId, text: string) => Promise<void>;
  updatePersonaSettings: (
    personaId: PersonaId,
    displayName: string,
    parameters: PersonaParameters
  ) => void;

  // Persona Modules
  internTasks: InternTask[];
  toggleInternTask: (id: string) => void;
  addInternTask: (title: string, category?: InternTask["category"]) => void;
  scheduleBlocks: ScheduleBlock[];
  toggleScheduleReminder: (id: string) => void;
  addScheduleBlock: (time: string, title: string, type?: ScheduleBlock["type"]) => void;
  customerSignals: CustomerSignal[];
  upvoteCustomerSignal: (id: string) => void;
  addCustomerSignal: (title: string, quote: string, type?: CustomerSignal["type"]) => void;
  triggerDemandAlert: () => void;

  // Roadmap
  roadmap: RoadmapMilestone[];
  toggleRoadmapMilestone: (id: string) => void;
  addRoadmapMilestone: (title: string, phase: RoadmapMilestone["phase"]) => void;
}

const FounderLensContext = createContext<FounderLensContextValue | null>(null);

export function FounderLensProvider({ children }: { children: React.ReactNode }) {
  const [authLoading, setAuthLoading] = useState<boolean>(isFirebaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    isFirebaseConfigured ? "idle" : "demo"
  );

  const [activeTab, setActiveTab] = useState<NavTab>("overview");
  const [teamDrawerOpen, setTeamDrawerOpen] = useState(false);
  const [activePersonaId, setActivePersonaId] = useState<PersonaId>("boss");
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [pricingModalOpen, setPricingModalOpen] = useState(false);
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [personaSettingsId, setPersonaSettingsId] = useState<PersonaId | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [session, setSession] = useState<JwtSession>(() =>
    isFirebaseConfigured
      ? {
          ...INITIAL_SESSION,
          authenticated: false,
          mode: "firebase",
          status: "expired",
        }
      : INITIAL_SESSION
  );

  const [profile, setProfile] = useState<StartupProfile>(() =>
    isFirebaseConfigured ? EMPTY_STARTUP_PROFILE : INITIAL_STARTUP_PROFILE
  );
  const [activePlan, setActivePlan] = useState<PlanId>("freemium");
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean>(
    !isFirebaseConfigured
  );
  const [createdAt, setCreatedAt] = useState<string>(() => new Date().toISOString());
  const [widgets, setWidgets] = useState<WidgetConfig[]>(INITIAL_WIDGETS);
  const [health, setHealth] = useState<HealthMetrics>(() =>
    isFirebaseConfigured ? EMPTY_HEALTH_METRICS : INITIAL_HEALTH_METRICS
  );
  const [embeds, setEmbeds] = useState<ExternalEmbed[]>(() =>
    isFirebaseConfigured ? [] : INITIAL_EMBEDS
  );
  const [activeEmbedId, setActiveEmbedId] = useState<string>(() =>
    isFirebaseConfigured ? "" : INITIAL_EMBEDS[0]?.id || ""
  );
  const [skills, setSkills] = useState<SkillMetric[]>(() =>
    isFirebaseConfigured ? createBaselineSkills("undergrad") : INITIAL_SKILLS
  );
  const [signals, setSignals] = useState<SignalAlert[]>(() =>
    isFirebaseConfigured ? [] : INITIAL_SIGNALS
  );
  const [signalPoolIndex, setSignalPoolIndex] = useState(0);
  const [personas, setPersonas] = useState<Record<PersonaId, PersonaConfig>>(() =>
    isFirebaseConfigured ? createEmptyPersonas() : INITIAL_PERSONAS
  );
  const [internTasks, setInternTasks] = useState<InternTask[]>(() =>
    isFirebaseConfigured ? [] : INITIAL_INTERN_TASKS
  );
  const [scheduleBlocks, setScheduleBlocks] = useState<ScheduleBlock[]>(() =>
    isFirebaseConfigured ? [] : INITIAL_SCHEDULE
  );
  const [customerSignals, setCustomerSignals] = useState<CustomerSignal[]>(() =>
    isFirebaseConfigured ? [] : INITIAL_CUSTOMER_SIGNALS
  );
  const [roadmap, setRoadmap] = useState<RoadmapMilestone[]>(() =>
    isFirebaseConfigured ? [] : INITIAL_ROADMAP
  );
  const [investorTrends, setInvestorTrends] = useState<InvestorTrend[]>(() =>
    isFirebaseConfigured ? [] : INVESTOR_TRENDS
  );
  const [bootstrappingAi, setBootstrappingAi] = useState(false);
  const [aiLoadingPersona, setAiLoadingPersona] = useState<PersonaId | null>(null);

  // Prevents writing back to Firestore before initial hydration completes
  const hydratedUidRef = useRef<string | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const hydrateFromFirebaseUser = useCallback(
    async (fbUser: User) => {
      try {
        setSyncStatus("loading");
        const token = await fbUser.getIdToken();
        const tokenResult = await fbUser.getIdTokenResult();
        const provider = detectProviderFromFirebase(
          tokenResult.signInProvider || fbUser.providerData[0]?.providerId
        );
        const expMs = new Date(tokenResult.expirationTime).getTime();
        const iatMs = new Date(tokenResult.issuedAtTime).getTime();
        const remainingSec = Math.max(0, Math.floor((expMs - Date.now()) / 1000));

        const displayName =
          fbUser.displayName || fbUser.email?.split("@")[0] || "Founder";
        const email = fbUser.email || "founder@founderlens.app";

        // Load or create clean-slate user workspace in Cloud Firestore (`users/{uid}`)
        const existing = await loadUserWorkspace(fbUser.uid);

        if (existing) {
          const stage: FounderStage = existing.founderStage || "undergrad";
          const isOnboarded = Boolean(existing.onboardingCompleted);

          setOnboardingCompleted(isOnboarded);
          setCreatedAt(existing.createdAt || new Date().toISOString());
          setProfile(existing.profile || EMPTY_STARTUP_PROFILE);
          setActivePlan(existing.activePlan || "freemium");
          setWidgets(existing.widgets?.length ? existing.widgets : INITIAL_WIDGETS);
          setHealth(existing.health || EMPTY_HEALTH_METRICS);
          const loadedEmbeds = existing.embeds ?? [];
          setEmbeds(loadedEmbeds);
          setActiveEmbedId(loadedEmbeds[0]?.id || "");
          setSkills(existing.skills?.length ? existing.skills : createBaselineSkills(stage));
          setSignals(existing.signals ?? []);
          setPersonas(existing.personas || createEmptyPersonas());
          setInternTasks(existing.internTasks ?? []);
          setScheduleBlocks(existing.scheduleBlocks ?? []);
          setCustomerSignals(existing.customerSignals ?? []);
          setRoadmap(existing.roadmap ?? []);
          setInvestorTrends(existing.investorTrends ?? []);

          setSession((prev) => ({
            ...prev,
            authenticated: true,
            mode: "firebase",
            provider,
            uid: fbUser.uid,
            user: {
              name: existing.displayName || displayName,
              initials: deriveInitials(existing.displayName || displayName),
              email,
              photoURL: fbUser.photoURL,
              stage,
              roleLabel: FOUNDER_STAGE_META[stage].roleBadge,
            },
            accessToken: token,
            issuedAt: iatMs,
            expiresInSeconds: remainingSec,
            lastRefreshedLabel: "Just now",
            status: "active",
          }));

          if (!isOnboarded) {
            setOnboardingOpen(true);
          }
        } else {
          // First-time sign-in: provision clean-slate workspace in Firestore
          const emptyWorkspace = createEmptyWorkspace({
            uid: fbUser.uid,
            email,
            displayName,
            photoURL: fbUser.photoURL || null,
            provider,
            founderStage: "undergrad",
          });

          await createInitialUserWorkspace(emptyWorkspace);

          setOnboardingCompleted(false);
          setCreatedAt(emptyWorkspace.createdAt || new Date().toISOString());
          setProfile(emptyWorkspace.profile);
          setActivePlan(emptyWorkspace.activePlan);
          setWidgets(emptyWorkspace.widgets);
          setHealth(emptyWorkspace.health);
          setEmbeds([]);
          setActiveEmbedId("");
          setSkills(emptyWorkspace.skills);
          setSignals([]);
          setPersonas(emptyWorkspace.personas);
          setInternTasks([]);
          setScheduleBlocks([]);
          setCustomerSignals([]);
          setRoadmap([]);
          setInvestorTrends([]);

          setSession((prev) => ({
            ...prev,
            authenticated: true,
            mode: "firebase",
            provider,
            uid: fbUser.uid,
            user: {
              name: displayName,
              initials: deriveInitials(displayName),
              email,
              photoURL: fbUser.photoURL,
              stage: "undergrad",
              roleLabel: FOUNDER_STAGE_META.undergrad.roleBadge,
            },
            accessToken: token,
            issuedAt: iatMs,
            expiresInSeconds: remainingSec,
            lastRefreshedLabel: "Just now",
            status: "active",
          }));
          setOnboardingOpen(true);
        }

        hydratedUidRef.current = fbUser.uid;
        setSyncStatus("synced");
        setAuthError(null);
      } catch (err) {
        setSyncStatus("error");
        setAuthError(mapFirebaseAuthError(err));
      } finally {
        setAuthLoading(false);
      }
    },
    []
  );

  // Subscribe to real Firebase Auth ID token changes when configured
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      return;
    }

    // Complete redirect login if signInWithRedirect was triggered on popup block
    getRedirectResult(auth).catch((err) => {
      setAuthError(mapFirebaseAuthError(err));
    });

    const unsubscribe = onIdTokenChanged(auth, async (fbUser) => {
      if (fbUser) {
        if (hydratedUidRef.current === fbUser.uid) {
          // Token refreshed silently for the already-hydrated user
          const token = await fbUser.getIdToken();
          const result = await fbUser.getIdTokenResult();
          const expMs = new Date(result.expirationTime).getTime();
          const iatMs = new Date(result.issuedAtTime).getTime();
          setSession((prev) => ({
            ...prev,
            accessToken: token,
            issuedAt: iatMs,
            expiresInSeconds: Math.max(0, Math.floor((expMs - Date.now()) / 1000)),
            lastRefreshedLabel: "Just now",
            status: "active",
          }));
          setAuthLoading(false);
        } else {
          await hydrateFromFirebaseUser(fbUser);
        }
      } else {
        hydratedUidRef.current = null;
        setSession((prev) => ({
          ...prev,
          authenticated: false,
          status: "expired",
        }));
        setSyncStatus("idle");
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, [hydrateFromFirebaseUser]);

  // Debounced auto-save to Cloud Firestore whenever workspace state changes
  useEffect(() => {
    if (
      !isFirebaseConfigured ||
      session.mode !== "firebase" ||
      !session.authenticated ||
      hydratedUidRef.current !== session.uid
    ) {
      return;
    }

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSyncStatus("saving");

    saveTimerRef.current = setTimeout(async () => {
      try {
        await saveUserWorkspace(session.uid, {
          uid: session.uid,
          email: session.user.email,
          displayName: session.user.name,
          photoURL: session.user.photoURL || null,
          provider: session.provider,
          founderStage: session.user.stage,
          activePlan,
          onboardingCompleted,
          createdAt,
          profile,
          widgets,
          health,
          embeds,
          skills,
          signals,
          personas,
          internTasks,
          scheduleBlocks,
          customerSignals,
          roadmap,
          investorTrends,
        });
        setSyncStatus("synced");
      } catch {
        setSyncStatus("error");
      }
    }, 650);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [
    session.mode,
    session.authenticated,
    session.uid,
    session.provider,
    session.user.email,
    session.user.name,
    session.user.photoURL,
    session.user.stage,
    activePlan,
    onboardingCompleted,
    createdAt,
    profile,
    widgets,
    health,
    embeds,
    skills,
    signals,
    personas,
    internTasks,
    scheduleBlocks,
    customerSignals,
    roadmap,
    investorTrends,
  ]);

  const refreshJwtToken = useCallback(async () => {
    setSession((prev) => ({ ...prev, status: "refreshing" }));

    if (isFirebaseConfigured && auth?.currentUser && session.mode === "firebase") {
      try {
        const freshToken = await auth.currentUser.getIdToken(true);
        const result = await auth.currentUser.getIdTokenResult();
        const expMs = new Date(result.expirationTime).getTime();
        const iatMs = new Date(result.issuedAtTime).getTime();
        setSession((prev) => ({
          ...prev,
          accessToken: freshToken,
          issuedAt: iatMs,
          expiresInSeconds: Math.max(0, Math.floor((expMs - Date.now()) / 1000)),
          lastRefreshedLabel: "Just now",
          status: "active",
        }));
        showToast("Firebase RS256 JWT refreshed");
      } catch (err) {
        setSession((prev) => ({ ...prev, status: "active" }));
        showToast(mapFirebaseAuthError(err));
      }
      return;
    }

    setTimeout(() => {
      setSession((prev) => ({
        ...prev,
        accessToken: createMockJwt(prev.provider, prev.user.email),
        issuedAt: Date.now(),
        expiresInSeconds: prev.refreshIntervalHours * 3600,
        lastRefreshedLabel: "Just now",
        status: "active",
      }));
      showToast("Demo JWT access token refreshed");
    }, 400);
  }, [session.mode, showToast]);

  // Live JWT countdown tick + silent auto-refresh when < 120s left
  useEffect(() => {
    if (!session.authenticated) return;
    const interval = setInterval(() => {
      setSession((prev) => {
        const nextRemaining = Math.max(0, prev.expiresInSeconds - 1);
        return { ...prev, expiresInSeconds: nextRemaining };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [session.authenticated]);

  useEffect(() => {
    if (
      session.authenticated &&
      session.autoRefresh &&
      session.status === "active" &&
      session.expiresInSeconds > 0 &&
      session.expiresInSeconds <= 120
    ) {
      void refreshJwtToken();
    }
  }, [
    session.authenticated,
    session.autoRefresh,
    session.status,
    session.expiresInSeconds,
    refreshJwtToken,
  ]);

  // Global Cmd+K / Ctrl+K shortcut for Command Center
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const compositeScore = useMemo(() => {
    return Math.round(
      health.marketViability * 0.4 +
        health.technicalReadiness * 0.3 +
        health.milestoneProgress * 0.3
    );
  }, [health]);

  const unreadSignalsCount = useMemo(
    () => signals.filter((s) => s.unread).length,
    [signals]
  );

  const openPersonaChat = (id: PersonaId, asDrawer = true) => {
    setActivePersonaId(id);
    if (asDrawer) {
      setTeamDrawerOpen(true);
    } else {
      setActiveTab("ai-team");
    }
  };

  const signIn = async (
    provider: AuthProviderId,
    options?: { email?: string; name?: string; launchOnboarding?: boolean }
  ) => {
    setAuthError(null);

    if (isFirebaseConfigured && auth) {
      const oauthProvider = provider === "microsoft" ? microsoftProvider : googleProvider;
      if (!oauthProvider) {
        setAuthError("OAuth provider failed to initialize.");
        return;
      }

      try {
        const credential = await signInWithPopup(auth, oauthProvider);
        await hydrateFromFirebaseUser(credential.user);
        if (options?.launchOnboarding) {
          setOnboardingOpen(true);
        }
        showToast(
          `Signed in with ${formatProviderLabel(provider)} · Cloud Firestore synced`
        );
      } catch (err) {
        const code =
          typeof err === "object" && err !== null && "code" in err
            ? String((err as { code?: string }).code)
            : "";
        if (code === "auth/popup-blocked") {
          await signInWithRedirect(auth, oauthProvider);
          return;
        }
        setAuthError(mapFirebaseAuthError(err));
      }
      return;
    }

    // Graceful demo fallback when NEXT_PUBLIC_FIREBASE_* env vars are not yet set
    const finalEmail =
      options?.email?.trim() ||
      (provider === "microsoft"
        ? "alex.morgan@outlook.com"
        : "alex.morgan@founderlens.app");
    const finalName = options?.name?.trim() || "Alex Morgan";

    setSession((prev) => ({
      ...prev,
      authenticated: true,
      mode: "demo",
      provider,
      uid: provider === "microsoft" ? "demo_msft_01" : "demo_goog_01",
      user: {
        ...prev.user,
        name: finalName,
        email: finalEmail,
        initials: deriveInitials(finalName),
      },
      accessToken: createMockJwt(provider, finalEmail),
      issuedAt: Date.now(),
      expiresInSeconds: prev.refreshIntervalHours * 3600,
      lastRefreshedLabel: "Just now",
      status: "active",
    }));
    setSyncStatus("demo");
    if (options?.launchOnboarding) {
      setOnboardingOpen(true);
    }
    showToast(
      `Demo mode signed in (${formatProviderLabel(provider)}) · Add Firebase env vars for live DB`
    );
  };

  const signOut = async () => {
    if (isFirebaseConfigured && auth && session.mode === "firebase") {
      try {
        await firebaseSignOut(auth);
      } catch (err) {
        showToast(mapFirebaseAuthError(err));
      }
    }
    hydratedUidRef.current = null;
    setSession((prev) => ({
      ...prev,
      authenticated: false,
      status: "expired",
    }));
    setSessionModalOpen(false);
    showToast("Signed out · session cleared");
  };

  const toggleAutoRefresh = (enabled: boolean) => {
    setSession((prev) => ({ ...prev, autoRefresh: enabled }));
    showToast(enabled ? "Automatic JWT refresh enabled" : "Manual token refresh mode enabled");
  };

  const setRefreshInterval = (hours: number) => {
    setSession((prev) => ({
      ...prev,
      refreshIntervalHours: hours,
      expiresInSeconds: prev.mode === "demo" ? hours * 3600 : prev.expiresInSeconds,
    }));
  };

  const updateProfile = (partial: Partial<StartupProfile>, stage?: FounderStage) => {
    setProfile((prev) => ({ ...prev, ...partial }));
    if (stage) {
      const meta = FOUNDER_STAGE_META[stage];
      setSession((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          stage,
          roleLabel: meta.roleBadge,
        },
      }));
      setSkills((prev) =>
        prev.map((skill) => {
          if (skill.id === "fundraising") {
            return {
              ...skill,
              required: stage === "pre-college" ? 50 : stage === "undergrad" ? 68 : 82,
            };
          }
          if (skill.id === "technical-fluency") {
            return {
              ...skill,
              current:
                partial.techBusinessBalance !== undefined
                  ? Math.min(96, Math.max(45, Math.round(partial.techBusinessBalance * 0.9 + 20)))
                  : skill.current,
            };
          }
          return skill;
        })
      );
    }
  };

  const reorderWidgets = (fromId: WidgetId, toId: WidgetId) => {
    if (fromId === toId) return;
    setWidgets((prev) => {
      const copy = [...prev];
      const fromIndex = copy.findIndex((w) => w.id === fromId);
      const toIndex = copy.findIndex((w) => w.id === toId);
      if (fromIndex === -1 || toIndex === -1) return prev;
      const [moved] = copy.splice(fromIndex, 1);
      copy.splice(toIndex, 0, moved);
      return copy;
    });
  };

  const moveWidgetStep = (id: WidgetId, direction: -1 | 1) => {
    setWidgets((prev) => {
      const visibleIds = prev.filter((w) => w.visible).map((w) => w.id);
      const pos = visibleIds.indexOf(id);
      const targetPos = pos + direction;
      if (pos === -1 || targetPos < 0 || targetPos >= visibleIds.length) return prev;
      const targetId = visibleIds[targetPos];
      const copy = [...prev];
      const idxA = copy.findIndex((w) => w.id === id);
      const idxB = copy.findIndex((w) => w.id === targetId);
      [copy[idxA], copy[idxB]] = [copy[idxB], copy[idxA]];
      return copy;
    });
  };

  const toggleWidgetVisibility = (id: WidgetId, visible?: boolean) => {
    setWidgets((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, visible: visible !== undefined ? visible : !w.visible } : w
      )
    );
  };

  const toggleWidgetSpan = (id: WidgetId) => {
    setWidgets((prev) =>
      prev.map((w) => (w.id === id ? { ...w, span: w.span === 2 ? 1 : 2 } : w))
    );
  };

  const resetWidgetLayout = () => {
    setWidgets(INITIAL_WIDGETS);
    showToast("Dashboard layout restored to default");
  };

  const updateHealthMetric = (
    key: keyof Omit<HealthMetrics, "weeklyDelta">,
    value: number
  ) => {
    setHealth((prev) => ({ ...prev, [key]: Math.max(0, Math.min(100, value)) }));
  };

  const founderWeek = useMemo(() => computeFounderWeek(createdAt), [createdAt]);

  const recalcHealth = useCallback(
    (overrides?: {
      profile?: StartupProfile;
      skills?: SkillMetric[];
      roadmap?: RoadmapMilestone[];
      customerSignals?: CustomerSignal[];
      embeds?: ExternalEmbed[];
      internTasks?: InternTask[];
    }) => {
      setHealth((prev) =>
        computeHealthMetrics({
          profile: overrides?.profile ?? profile,
          skills: overrides?.skills ?? skills,
          roadmap: overrides?.roadmap ?? roadmap,
          customerSignals: overrides?.customerSignals ?? customerSignals,
          embeds: overrides?.embeds ?? embeds,
          internTasks: overrides?.internTasks ?? internTasks,
          previousHealth: prev,
        })
      );
    },
    [profile, skills, roadmap, customerSignals, embeds, internTasks]
  );

  const buildContextPayload = useCallback(
    (overrides?: Partial<FounderContextPayload>): FounderContextPayload => ({
      founderName: overrides?.founderName ?? session.user.name,
      founderStage: overrides?.founderStage ?? session.user.stage,
      profile: overrides?.profile ?? profile,
      health: overrides?.health ?? health,
      skills: overrides?.skills ?? skills,
      roadmap: overrides?.roadmap ?? roadmap,
      signals: overrides?.signals ?? signals,
      customerSignals: overrides?.customerSignals ?? customerSignals,
      embeds: overrides?.embeds ?? embeds,
    }),
    [
      session.user.name,
      session.user.stage,
      profile,
      health,
      skills,
      roadmap,
      signals,
      customerSignals,
      embeds,
    ]
  );

  const completeOnboarding = async (payload: {
    stage: FounderStage;
    profile: StartupProfile;
    skillScores: Record<string, number>;
    personaDrafts: Record<PersonaId, { name: string; strictness: number }>;
    initialEmbedUrl?: string;
    initialMilestones: string[];
  }) => {
    const meta = FOUNDER_STAGE_META[payload.stage];
    const fundraisingReq =
      payload.stage === "pre-college" ? 50 : payload.stage === "undergrad" ? 68 : 82;

    const nextSkills: SkillMetric[] = skills.map((s) => ({
      ...s,
      current: payload.skillScores[s.id] ?? s.current,
      required: s.id === "fundraising" ? fundraisingReq : s.required,
    }));

    const firstName = session.user.name.split(" ")[0] || "Founder";
    const nextRoadmap: RoadmapMilestone[] = payload.initialMilestones
      .map((m) => m.trim())
      .filter(Boolean)
      .map((title, idx) => ({
        id: `rm-init-${Date.now()}-${idx}`,
        title,
        phase: "Now (30d)" as const,
        owner: firstName,
        completed: false,
        impactPoints: 6,
      }));

    const finalRoadmap = nextRoadmap.length > 0 ? nextRoadmap : roadmap;

    let finalEmbeds = embeds;
    if (payload.initialEmbedUrl?.trim()) {
      const cleaned = payload.initialEmbedUrl.trim();
      const normalized = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
      let provider: ExternalEmbed["provider"] = "Custom Link";
      let previewType: ExternalEmbed["previewType"] = "iframe";
      if (normalized.includes("notion.so") || normalized.includes("notion.site")) {
        provider = "Notion";
        previewType = "board";
      } else if (
        normalized.includes("docs.google.com/spreadsheets") ||
        normalized.includes("sheets")
      ) {
        provider = "Google Sheets";
        previewType = "sheet";
      } else if (normalized.includes("figma.com")) {
        provider = "Figma";
        previewType = "iframe";
      }
      let hostname = "Workspace Link";
      try {
        hostname = new URL(normalized).hostname.replace(/^www\./, "");
      } catch {
        hostname = "Workspace Link";
      }
      const newEmbed: ExternalEmbed = {
        id: `embed-${Date.now()}`,
        title: hostname,
        provider,
        url: normalized,
        updatedAt: "Synced just now",
        synced: true,
        previewType,
      };
      finalEmbeds = [newEmbed, ...embeds.filter((e) => e.url !== normalized)];
      setActiveEmbedId(newEmbed.id);
    }

    const nextHealth = computeHealthMetrics({
      profile: payload.profile,
      skills: nextSkills,
      roadmap: finalRoadmap,
      customerSignals,
      embeds: finalEmbeds,
      internTasks,
    });

    const nextPersonas: Record<PersonaId, PersonaConfig> = { ...personas };
    (["boss", "intern", "assistant", "customer"] as PersonaId[]).forEach((pid) => {
      nextPersonas[pid] = {
        ...nextPersonas[pid],
        displayName: payload.personaDrafts[pid].name.trim() || nextPersonas[pid].defaultTitle,
        parameters: {
          ...nextPersonas[pid].parameters,
          strictness: payload.personaDrafts[pid].strictness,
        },
      };
    });

    setSession((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        stage: payload.stage,
        roleLabel: meta.roleBadge,
      },
    }));
    setProfile(payload.profile);
    setSkills(nextSkills);
    setRoadmap(finalRoadmap);
    setEmbeds(finalEmbeds);
    setHealth(nextHealth);
    setPersonas(nextPersonas);
    setOnboardingCompleted(true);
    setOnboardingOpen(false);
    showToast(`Workspace calibrated for ${payload.profile.startupName || meta.roleBadge}`);

    // Call Gemini /api/ai/bootstrap in the background to populate tailored signals, trends & opening messages
    setBootstrappingAi(true);
    try {
      const ctxPayload = buildContextPayload({
        founderStage: payload.stage,
        profile: payload.profile,
        health: nextHealth,
        skills: nextSkills,
        roadmap: finalRoadmap,
        embeds: finalEmbeds,
      });

      const res = await fetch("/api/ai/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context: ctxPayload }),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          signals?: Omit<SignalAlert, "id" | "timestamp" | "unread">[];
          investorTrends?: InvestorTrend[];
          skillRecommendations?: Record<string, string>;
          openingMessages?: Record<PersonaId, { tag: string; content: string }>;
        };

        const nowTime = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        });

        if (data.signals?.length) {
          setSignals(
            data.signals.map((s, idx) => ({
              ...s,
              id: `sig-ai-${Date.now()}-${idx}`,
              timestamp: "Just now",
              unread: true,
            }))
          );
        }

        if (data.investorTrends?.length) {
          setInvestorTrends(data.investorTrends);
        }

        if (data.skillRecommendations) {
          setSkills((prev) =>
            prev.map((sk) => ({
              ...sk,
              recommendation: data.skillRecommendations?.[sk.id] || sk.recommendation,
            }))
          );
        }

        if (data.openingMessages) {
          setPersonas((prev) => {
            const updated = { ...prev };
            (["boss", "intern", "assistant", "customer"] as PersonaId[]).forEach((pid) => {
              const opening = data.openingMessages?.[pid];
              if (opening?.content) {
                updated[pid] = {
                  ...updated[pid],
                  messages: [
                    ...updated[pid].messages,
                    {
                      id: `ai-open-${pid}-${Date.now()}`,
                      sender: "persona",
                      content: opening.content,
                      timestamp: nowTime,
                      tag: opening.tag || "Calibrated",
                    },
                  ],
                  activityLog: [
                    {
                      id: `act-init-${pid}-${Date.now()}`,
                      action: `Calibrated to ${payload.profile.startupName || "startup"} context`,
                      timestamp: "Just now",
                      status: "completed",
                    },
                    ...updated[pid].activityLog,
                  ],
                };
              }
            });
            return updated;
          });
        }
      }
    } catch {
      // Non-fatal: workspace is already saved
    } finally {
      setBootstrappingAi(false);
    }
  };

  const updateSkillScore = (id: string, current: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(current)));
    const nextSkills = skills.map((s) => (s.id === id ? { ...s, current: clamped } : s));
    setSkills(nextSkills);
    recalcHealth({ skills: nextSkills });
  };

  const addOrUpdateEmbed = (rawUrl: string, customTitle?: string) => {
    const cleaned = rawUrl.trim();
    if (!cleaned) return;
    const normalized = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;

    let provider: ExternalEmbed["provider"] = "Custom Link";
    let previewType: ExternalEmbed["previewType"] = "iframe";
    if (normalized.includes("notion.so") || normalized.includes("notion.site")) {
      provider = "Notion";
      previewType = "board";
    } else if (normalized.includes("docs.google.com/spreadsheets") || normalized.includes("sheets")) {
      provider = "Google Sheets";
      previewType = "sheet";
    } else if (normalized.includes("figma.com")) {
      provider = "Figma";
      previewType = "iframe";
    }

    const existing = embeds.find((e) => e.url === normalized);
    if (existing) {
      setActiveEmbedId(existing.id);
      setEmbeds((prev) =>
        prev.map((e) =>
          e.id === existing.id ? { ...e, updatedAt: "Synced just now", synced: true } : e
        )
      );
      showToast(`Refreshed ${existing.title}`);
      return;
    }

    let hostname = "Embedded Resource";
    try {
      hostname = new URL(normalized).hostname.replace(/^www\./, "");
    } catch {
      hostname = "External View";
    }

    const newEmbed: ExternalEmbed = {
      id: `embed-${Date.now()}`,
      title: customTitle?.trim() || hostname,
      provider,
      url: normalized,
      updatedAt: "Synced just now",
      synced: true,
      previewType,
    };
    const nextEmbeds = [newEmbed, ...embeds];
    setEmbeds(nextEmbeds);
    setActiveEmbedId(newEmbed.id);
    recalcHealth({ embeds: nextEmbeds });
    showToast(`Connected ${newEmbed.title} to workspace`);
  };

  const markSignalRead = (id: string) => {
    setSignals((prev) => prev.map((s) => (s.id === id ? { ...s, unread: false } : s)));
  };

  const markAllSignalsRead = () => {
    setSignals((prev) => prev.map((s) => ({ ...s, unread: false })));
    showToast("All signals marked as read");
  };

  const simulateNewSignal = () => {
    const next = SIMULATED_SIGNAL_POOL[signalPoolIndex % SIMULATED_SIGNAL_POOL.length];
    setSignalPoolIndex((i) => i + 1);
    const created: SignalAlert = {
      ...next,
      id: `sig-${Date.now()}`,
      timestamp: "Just now",
      unread: true,
    };
    setSignals((prev) => [created, ...prev]);
    showToast(`New signal from ${personas[created.personaId].displayName}: ${created.title}`);
  };

  const sendPersonaMessage = async (personaId: PersonaId, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: "user" as const,
      content: trimmed,
      timestamp: nowTime,
    };

    const currentPersona = personas[personaId];

    // Optimistically append user message
    setPersonas((prev) => ({
      ...prev,
      [personaId]: {
        ...prev[personaId],
        messages: [...prev[personaId].messages, userMsg],
      },
    }));

    setAiLoadingPersona(personaId);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          persona: currentPersona,
          context: buildContextPayload(),
          message: trimmed,
        }),
      });

      let replyText = "I couldn't reach the AI engine right now. Please try again in a moment.";
      if (res.ok) {
        const data = (await res.json()) as { reply?: string };
        if (data.reply) replyText = data.reply;
      }

      const replyTime = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });

      const replyMsg = {
        id: `p-${Date.now() + 1}`,
        sender: "persona" as const,
        content: replyText,
        timestamp: replyTime,
      };

      setPersonas((prev) => ({
        ...prev,
        [personaId]: {
          ...prev[personaId],
          messages: [...prev[personaId].messages, replyMsg],
          activityLog: [
            {
              id: `act-${Date.now()}`,
              action: `Responded to "${trimmed.slice(0, 42)}${trimmed.length > 42 ? "…" : ""}"`,
              timestamp: "Just now",
              status: "completed",
            },
            ...prev[personaId].activityLog,
          ],
        },
      }));
    } catch {
      showToast("AI response failed — check network or API key");
    } finally {
      setAiLoadingPersona(null);
    }
  };

  const updatePersonaSettings = (
    personaId: PersonaId,
    displayName: string,
    parameters: PersonaParameters
  ) => {
    setPersonas((prev) => ({
      ...prev,
      [personaId]: {
        ...prev[personaId],
        displayName: displayName.trim() || prev[personaId].defaultTitle,
        parameters,
        activityLog: [
          {
            id: `tune-${Date.now()}`,
            action: `Parameters calibrated (strictness ${parameters.strictness.toFixed(2)}, emotional ${parameters.emotional_weight.toFixed(2)})`,
            timestamp: "Just now",
            status: "completed",
          },
          ...prev[personaId].activityLog,
        ],
      },
    }));
    showToast(`${displayName || personas[personaId].defaultTitle} parameters saved`);
  };

  const toggleInternTask = (id: string) => {
    const nextTasks = internTasks.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    setInternTasks(nextTasks);
    recalcHealth({ internTasks: nextTasks });
  };

  const addInternTask = (title: string, category: InternTask["category"] = "Ops") => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const nextTasks: InternTask[] = [
      { id: `t-${Date.now()}`, title: trimmed, category, completed: false },
      ...internTasks,
    ];
    setInternTasks(nextTasks);
    recalcHealth({ internTasks: nextTasks });
  };

  const toggleScheduleReminder = (id: string) => {
    setScheduleBlocks((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, reminderEnabled: !b.reminderEnabled } : b
      )
    );
  };

  const addScheduleBlock = (
    time: string,
    title: string,
    type: ScheduleBlock["type"] = "focus"
  ) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setScheduleBlocks((prev) => [
      ...prev,
      {
        id: `s-${Date.now()}`,
        time: time.trim() || "09:00",
        title: trimmed,
        type,
        reminderEnabled: true,
      },
    ]);
    showToast("Schedule block added");
  };

  const upvoteCustomerSignal = (id: string) => {
    const nextSignals = customerSignals.map((c) =>
      c.id === id ? { ...c, votes: c.votes + 1 } : c
    );
    setCustomerSignals(nextSignals);
    recalcHealth({ customerSignals: nextSignals });
  };

  const addCustomerSignal = (
    title: string,
    quote: string,
    type: CustomerSignal["type"] = "pain-point"
  ) => {
    const trimmedTitle = title.trim();
    const trimmedQuote = quote.trim();
    if (!trimmedTitle) return;
    const nextSignals: CustomerSignal[] = [
      {
        id: `cs-${Date.now()}`,
        title: trimmedTitle,
        quote: trimmedQuote || trimmedTitle,
        type,
        votes: 1,
      },
      ...customerSignals,
    ];
    setCustomerSignals(nextSignals);
    recalcHealth({ customerSignals: nextSignals });
    showToast("Customer quote logged to context graph");
  };

  const triggerDemandAlert = () => {
    const startup = profile.startupName || "your startup";
    const icp = profile.targetIcp || "target users";
    const created: SignalAlert = {
      id: `sig-demand-${Date.now()}`,
      title: `Demand check for ${startup}`,
      summary: `Simulated ${icp} cohort flagged activation clarity as the top conversion driver.`,
      category: "demand",
      personaId: "customer",
      timestamp: "Just now",
      severity: "high",
      unread: true,
      metricTag: "ICP Signal",
    };
    setSignals((prev) => [created, ...prev]);
    showToast("Demand alert published to Signal Feed");
  };

  const toggleRoadmapMilestone = (id: string) => {
    const updated = roadmap.map((m) =>
      m.id === id ? { ...m, completed: !m.completed } : m
    );
    setRoadmap(updated);
    recalcHealth({ roadmap: updated });
  };

  const addRoadmapMilestone = (title: string, phase: RoadmapMilestone["phase"]) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const updated: RoadmapMilestone[] = [
      ...roadmap,
      {
        id: `rm-${Date.now()}`,
        title: trimmed,
        phase,
        owner: session.user.name.split(" ")[0] || "Founder",
        completed: false,
        impactPoints: 5,
      },
    ];
    setRoadmap(updated);
    recalcHealth({ roadmap: updated });
    showToast("Milestone added to roadmap");
  };

  return (
    <FounderLensContext.Provider
      value={{
        firebaseConfigured: isFirebaseConfigured,
        authLoading,
        authError,
        clearAuthError,
        syncStatus,
        activeTab,
        setActiveTab,
        teamDrawerOpen,
        setTeamDrawerOpen,
        activePersonaId,
        setActivePersonaId,
        openPersonaChat,
        onboardingOpen,
        setOnboardingOpen,
        pricingModalOpen,
        setPricingModalOpen,
        sessionModalOpen,
        setSessionModalOpen,
        commandOpen,
        setCommandOpen,
        personaSettingsId,
        setPersonaSettingsId,
        toastMessage,
        showToast,
        session,
        signIn,
        signOut,
        refreshJwtToken,
        toggleAutoRefresh,
        setRefreshInterval,
        profile,
        updateProfile,
        activePlan,
        setActivePlan,
        onboardingCompleted,
        founderWeek,
        investorTrends,
        bootstrappingAi,
        aiLoadingPersona,
        completeOnboarding,
        widgets,
        reorderWidgets,
        moveWidgetStep,
        toggleWidgetVisibility,
        toggleWidgetSpan,
        resetWidgetLayout,
        health,
        compositeScore,
        updateHealthMetric,
        embeds,
        activeEmbedId,
        setActiveEmbedId,
        addOrUpdateEmbed,
        skills,
        updateSkillScore,
        signals,
        unreadSignalsCount,
        markSignalRead,
        markAllSignalsRead,
        simulateNewSignal,
        personas,
        sendPersonaMessage,
        updatePersonaSettings,
        internTasks,
        toggleInternTask,
        addInternTask,
        scheduleBlocks,
        toggleScheduleReminder,
        addScheduleBlock,
        customerSignals,
        upvoteCustomerSignal,
        addCustomerSignal,
        triggerDemandAlert,
        roadmap,
        toggleRoadmapMilestone,
        addRoadmapMilestone,
      }}
    >
      {children}
    </FounderLensContext.Provider>
  );
}

export function useFounderLens() {
  const ctx = useContext(FounderLensContext);
  if (!ctx) {
    throw new Error("useFounderLens must be used inside FounderLensProvider");
  }
  return ctx;
}
