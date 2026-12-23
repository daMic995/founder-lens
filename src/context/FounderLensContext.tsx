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
  JwtSession,
  NavTab,
  PersistedWorkspace,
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
  SIMULATED_SIGNAL_POOL,
  createMockJwt,
  generatePersonaReply,
} from "@/data/mockData";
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

  // Signals
  signals: SignalAlert[];
  unreadSignalsCount: number;
  markSignalRead: (id: string) => void;
  markAllSignalsRead: () => void;
  simulateNewSignal: () => void;

  // Multi-Persona AI Team
  personas: Record<PersonaId, PersonaConfig>;
  sendPersonaMessage: (personaId: PersonaId, text: string) => void;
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
  customerSignals: CustomerSignal[];
  upvoteCustomerSignal: (id: string) => void;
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

  const [profile, setProfile] = useState<StartupProfile>(INITIAL_STARTUP_PROFILE);
  const [activePlan, setActivePlan] = useState<PlanId>("freemium");
  const [widgets, setWidgets] = useState<WidgetConfig[]>(INITIAL_WIDGETS);
  const [health, setHealth] = useState<HealthMetrics>(INITIAL_HEALTH_METRICS);
  const [embeds, setEmbeds] = useState<ExternalEmbed[]>(INITIAL_EMBEDS);
  const [activeEmbedId, setActiveEmbedId] = useState<string>(INITIAL_EMBEDS[0].id);
  const [skills, setSkills] = useState<SkillMetric[]>(INITIAL_SKILLS);
  const [signals, setSignals] = useState<SignalAlert[]>(INITIAL_SIGNALS);
  const [signalPoolIndex, setSignalPoolIndex] = useState(0);
  const [personas, setPersonas] = useState<Record<PersonaId, PersonaConfig>>(INITIAL_PERSONAS);
  const [internTasks, setInternTasks] = useState<InternTask[]>(INITIAL_INTERN_TASKS);
  const [scheduleBlocks, setScheduleBlocks] = useState<ScheduleBlock[]>(INITIAL_SCHEDULE);
  const [customerSignals, setCustomerSignals] = useState<CustomerSignal[]>(INITIAL_CUSTOMER_SIGNALS);
  const [roadmap, setRoadmap] = useState<RoadmapMilestone[]>(INITIAL_ROADMAP);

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

        // Load or create user workspace in Cloud Firestore (`users/{uid}`)
        const existing = await loadUserWorkspace(fbUser.uid);

        if (existing) {
          const stage: FounderStage = existing.founderStage || "undergrad";
          setProfile(existing.profile || INITIAL_STARTUP_PROFILE);
          setActivePlan(existing.activePlan || "freemium");
          if (existing.widgets?.length) setWidgets(existing.widgets);
          if (existing.health) setHealth(existing.health);
          if (existing.embeds?.length) {
            setEmbeds(existing.embeds);
            setActiveEmbedId(existing.embeds[0].id);
          }
          if (existing.skills?.length) setSkills(existing.skills);
          if (existing.signals?.length) setSignals(existing.signals);
          if (existing.personas) setPersonas(existing.personas);
          if (existing.internTasks?.length) setInternTasks(existing.internTasks);
          if (existing.scheduleBlocks?.length) setScheduleBlocks(existing.scheduleBlocks);
          if (existing.customerSignals?.length) setCustomerSignals(existing.customerSignals);
          if (existing.roadmap?.length) setRoadmap(existing.roadmap);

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
        } else {
          // First-time sign-in: provision initial workspace in Firestore
          const initialWorkspace: PersistedWorkspace = {
            uid: fbUser.uid,
            email,
            displayName,
            photoURL: fbUser.photoURL || null,
            provider,
            founderStage: "undergrad",
            activePlan: "freemium",
            onboardingCompleted: false,
            profile: INITIAL_STARTUP_PROFILE,
            widgets: INITIAL_WIDGETS,
            health: INITIAL_HEALTH_METRICS,
            embeds: INITIAL_EMBEDS,
            skills: INITIAL_SKILLS,
            signals: INITIAL_SIGNALS,
            personas: INITIAL_PERSONAS,
            internTasks: INITIAL_INTERN_TASKS,
            scheduleBlocks: INITIAL_SCHEDULE,
            customerSignals: INITIAL_CUSTOMER_SIGNALS,
            roadmap: INITIAL_ROADMAP,
          };

          await createInitialUserWorkspace(initialWorkspace);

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
    setEmbeds((prev) => [newEmbed, ...prev]);
    setActiveEmbedId(newEmbed.id);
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

  const sendPersonaMessage = (personaId: PersonaId, text: string) => {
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
    const replyText = generatePersonaReply(currentPersona, trimmed);
    const replyMsg = {
      id: `p-${Date.now() + 1}`,
      sender: "persona" as const,
      content: replyText,
      timestamp: nowTime,
    };

    setPersonas((prev) => ({
      ...prev,
      [personaId]: {
        ...prev[personaId],
        messages: [...prev[personaId].messages, userMsg, replyMsg],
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
    setInternTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const addInternTask = (title: string, category: InternTask["category"] = "Ops") => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setInternTasks((prev) => [
      { id: `t-${Date.now()}`, title: trimmed, category, completed: false },
      ...prev,
    ]);
  };

  const toggleScheduleReminder = (id: string) => {
    setScheduleBlocks((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, reminderEnabled: !b.reminderEnabled } : b
      )
    );
  };

  const upvoteCustomerSignal = (id: string) => {
    setCustomerSignals((prev) =>
      prev.map((c) => (c.id === id ? { ...c, votes: c.votes + 1 } : c))
    );
  };

  const triggerDemandAlert = () => {
    const created: SignalAlert = {
      id: `sig-demand-${Date.now()}`,
      title: "Demand shift triggered by ICP cohort",
      summary:
        "Simulated buyers prioritized instant workspace templates over manual setup (+22% conversion intent).",
      category: "demand",
      personaId: "customer",
      timestamp: "Just now",
      severity: "high",
      unread: true,
      metricTag: "+22% Intent",
    };
    setSignals((prev) => [created, ...prev]);
    showToast("Demand shift alert published to Signal Feed");
  };

  const toggleRoadmapMilestone = (id: string) => {
    setRoadmap((prev) => {
      const updated = prev.map((m) =>
        m.id === id ? { ...m, completed: !m.completed } : m
      );
      const completedCount = updated.filter((m) => m.completed).length;
      const pct = Math.round((completedCount / updated.length) * 100);
      setHealth((h) => ({ ...h, milestoneProgress: Math.max(55, Math.min(99, pct + 40)) }));
      return updated;
    });
  };

  const addRoadmapMilestone = (title: string, phase: RoadmapMilestone["phase"]) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setRoadmap((prev) => [
      ...prev,
      {
        id: `rm-${Date.now()}`,
        title: trimmed,
        phase,
        owner: session.user.name.split(" ")[0],
        completed: false,
        impactPoints: 5,
      },
    ]);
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
        customerSignals,
        upvoteCustomerSignal,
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
