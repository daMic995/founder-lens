"use client";

import React, { useState } from "react";
import {
  Bell,
  ChevronRight,
  Command,
  Compass,
  CreditCard,
  LayoutGrid,
  Menu,
  Radio,
  RefreshCw,
  Settings,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { JwtSessionModal } from "@/components/auth/JwtSessionModal";
import { OnboardingModal } from "@/components/onboarding/OnboardingModal";
import { PricingView } from "@/components/pricing/PricingView";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { AiTeamDrawer } from "@/components/personas/AiTeamDrawer";
import { AiTeamTabView } from "@/components/personas/AiTeamTabView";
import { PersonaSettingsModal } from "@/components/personas/PersonaSettingsModal";
import { SignalsView } from "@/components/views/SignalsView";
import { RoadmapView } from "@/components/views/RoadmapView";
import { SettingsView } from "@/components/views/SettingsView";
import { CommandCenterModal } from "@/components/CommandCenterModal";
import { useFounderLens } from "@/context/FounderLensContext";
import { NavTab } from "@/types/founderlens";
import { cn } from "@/lib/utils";

const TAB_LABELS: Record<NavTab, string> = {
  overview: "Overview",
  "ai-team": "AI Team",
  signals: "Signals",
  roadmap: "Roadmap",
  pricing: "Pricing & Plans",
  settings: "Settings",
};

export function AppShell() {
  const {
    activeTab,
    setActiveTab,
    session,
    authLoading,
    syncStatus,
    unreadSignalsCount,
    setTeamDrawerOpen,
    setOnboardingOpen,
    pricingModalOpen,
    setPricingModalOpen,
    setSessionModalOpen,
    setCommandOpen,
    refreshJwtToken,
    activePlan,
    toastMessage,
  } = useFounderLens();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const primaryNav: {
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutGrid },
    { id: "ai-team", label: "AI team", icon: Users },
    { id: "signals", label: "Signals", icon: Radio, badge: unreadSignalsCount },
    { id: "roadmap", label: "Roadmap", icon: Compass },
  ];

  const handleSelectNav = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileNavOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/[0.06]">
        <BrandMark />
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:text-slate-100"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <div>
          <p className="px-3 mb-2 text-[10px] font-mono uppercase tracking-[0.18em] text-slate-500">
            WORKSPACE
          </p>
          <nav className="space-y-1">
            {primaryNav.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-${item.id}`}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  className={cn(
                    "w-full flex items-center justify-between gap-2 rounded-full px-3.5 py-2.5 text-xs font-medium transition-all",
                    isActive
                      ? "bg-white/[0.1] text-slate-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                      : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={cn(
                        "h-4 w-4",
                        isActive ? "text-cyan-400" : "text-slate-400"
                      )}
                    />
                    {item.label}
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="rounded-full bg-amber-400/15 border border-amber-400/35 px-2 py-0.5 text-[10px] font-mono font-semibold text-amber-300">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div>
          <p className="px-3 mb-2 text-[10px] font-mono uppercase tracking-[0.18em] text-slate-500">
            WORKSPACE TOOLS
          </p>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                setCommandOpen(true);
              }}
              className="w-full flex items-center justify-between rounded-full px-3.5 py-2.5 text-xs font-medium text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 transition-colors"
            >
              <span className="flex items-center gap-3">
                <Command className="h-4 w-4" />
                Command center
              </span>
              <kbd className="rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                setOnboardingOpen(true);
              }}
              className="w-full flex items-center gap-3 rounded-full px-3.5 py-2.5 text-xs font-medium text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 transition-colors"
            >
              <Sparkles className="h-4 w-4 text-cyan-400" />
              Founder profiling
            </button>

            <button
              id="nav-pricing"
              type="button"
              onClick={() => handleSelectNav("pricing")}
              className={cn(
                "w-full flex items-center justify-between rounded-full px-3.5 py-2.5 text-xs font-medium transition-colors",
                activeTab === "pricing"
                  ? "bg-white/[0.1] text-slate-50"
                  : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
              )}
            >
              <span className="flex items-center gap-3">
                <CreditCard
                  className={cn(
                    "h-4 w-4",
                    activeTab === "pricing" ? "text-cyan-400" : "text-slate-400"
                  )}
                />
                Pricing &amp; plans
              </span>
              <span className="text-[10px] font-mono uppercase text-emerald-300">
                {activePlan}
              </span>
            </button>

            <button
              id="nav-settings"
              type="button"
              onClick={() => handleSelectNav("settings")}
              className={cn(
                "w-full flex items-center gap-3 rounded-full px-3.5 py-2.5 text-xs font-medium transition-colors",
                activeTab === "settings"
                  ? "bg-white/[0.1] text-slate-50"
                  : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
              )}
            >
              <Settings
                className={cn(
                  "h-4 w-4",
                  activeTab === "settings" ? "text-cyan-400" : "text-slate-400"
                )}
              />
              Settings
            </button>
          </div>
        </div>
      </div>

      {/* Bottom JWT Session & Profile Card */}
      <div className="p-3 border-t border-white/[0.06]">
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3">
          <button
            type="button"
            onClick={() => setSessionModalOpen(true)}
            className="w-full flex items-center gap-3 text-left group"
          >
            <div className="h-9 w-9 rounded-full bg-cyan-400/15 border border-cyan-400/30 flex items-center justify-center font-mono text-xs font-semibold text-cyan-300 shrink-0">
              {session.user.initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-100 truncate group-hover:text-cyan-200 transition-colors">
                {session.user.name}
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                {session.user.roleLabel}
              </p>
            </div>
          </button>

          <div className="mt-2.5 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
            <button
              type="button"
              onClick={() => setSessionModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-medium"
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  syncStatus === "error"
                    ? "bg-rose-400"
                    : syncStatus === "saving" || syncStatus === "loading"
                    ? "bg-amber-400"
                    : "bg-emerald-400"
                )}
              />
              {session.status === "refreshing"
                ? "Refreshing JWT…"
                : syncStatus === "saving"
                ? "Saving to Firestore…"
                : syncStatus === "synced"
                ? "Firestore synced"
                : "Session active"}
            </button>
            <button
              type="button"
              onClick={() => void refreshJwtToken()}
              className="rounded-md p-1 text-slate-400 hover:bg-white/[0.06] hover:text-cyan-300 transition-colors"
              title="Refresh JWT token now"
              aria-label="Refresh JWT token"
            >
              <RefreshCw
                className={cn(
                  "h-3.5 w-3.5",
                  session.status === "refreshing" && "animate-spin text-cyan-400"
                )}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-transparent">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:flex lg:w-[252px] lg:shrink-0 lg:flex-col border-r border-sidebar-border bg-sidebar/90 backdrop-blur-xl sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-sidebar border-r border-white/10 h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 h-16 border-b border-white/[0.06] bg-background/80 backdrop-blur-xl px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden rounded-xl border border-white/10 bg-white/[0.03] p-2 text-slate-300 hover:text-white"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500">Workspace</span>
              <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
              <span className="font-medium text-slate-100">{TAB_LABELS[activeTab]}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <Button
              variant="outline"
              size="sm"
              className="hidden md:inline-flex h-8 rounded-full text-xs border-white/10"
              onClick={() => setPricingModalOpen(true)}
            >
              <CreditCard className="h-3.5 w-3.5 text-cyan-400" />
              {activePlan === "freemium" ? "Upgrade" : `${activePlan.toUpperCase()} Plan`}
            </Button>

            <button
              type="button"
              onClick={() => setTeamDrawerOpen(true)}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08] hover:text-white transition-colors"
              title="Open AI team & signals"
              aria-label="Open notifications and AI team drawer"
            >
              <Bell className="h-4 w-4" />
              {unreadSignalsCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 text-[9px] font-mono font-bold text-slate-950">
                  {unreadSignalsCount}
                </span>
              )}
            </button>

            <button
              id="topbar-session-pill"
              type="button"
              onClick={() => setSessionModalOpen(true)}
              className="flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] pl-1.5 pr-3 py-1 transition-colors"
            >
              <span className="h-7 w-7 rounded-full bg-cyan-400/15 border border-cyan-400/35 flex items-center justify-center font-mono text-[11px] font-semibold text-cyan-300">
                {session.user.initials}
              </span>
              <span className="hidden sm:inline text-xs font-medium text-slate-200">
                {session.user.name}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" title="JWT Active" />
            </button>
          </div>
        </header>

        {/* Active View Canvas */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-8 py-7">
          {activeTab === "overview" && <DashboardGrid />}
          {activeTab === "ai-team" && <AiTeamTabView />}
          {activeTab === "signals" && <SignalsView />}
          {activeTab === "roadmap" && <RoadmapView />}
          {activeTab === "pricing" && <PricingView />}
          {activeTab === "settings" && <SettingsView />}
        </main>
      </div>

      {/* Global Overlays & Interactive Modals */}
      {authLoading ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070D]/90 backdrop-blur-xl">
          <div className="flex flex-col items-center gap-3 text-xs font-mono text-slate-300">
            <BrandMark />
            <span className="text-cyan-300">Verifying Firebase session…</span>
          </div>
        </div>
      ) : (
        !session.authenticated && <AuthScreen />
      )}
      <JwtSessionModal />
      <OnboardingModal />
      <AiTeamDrawer />
      <PersonaSettingsModal />
      <CommandCenterModal />

      {/* Pricing Quick-Compare Modal */}
      <Dialog open={pricingModalOpen} onOpenChange={setPricingModalOpen}>
        <DialogContent className="max-w-5xl">
          <DialogTitle className="sr-only">FounderLens Pricing Tiers</DialogTitle>
          <PricingView compact />
        </DialogContent>
      </Dialog>

      {/* Non-intrusive live toast notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-[60] flex items-center gap-2.5 rounded-full border border-cyan-400/35 glass-elevated px-4 py-2.5 text-xs font-medium text-slate-100 shadow-2xl animate-fade-up"
        >
          <Badge variant="default" className="px-1.5 py-0">
            LIVE
          </Badge>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
