"use client";

import React from "react";
import {
  KeyRound,
  LogOut,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useFounderLens } from "@/context/FounderLensContext";
import { PersonaId } from "@/types/founderlens";
import { cn } from "@/lib/utils";

export function SettingsView() {
  const {
    session,
    profile,
    activePlan,
    refreshJwtToken,
    toggleAutoRefresh,
    signOut,
    setSessionModalOpen,
    setOnboardingOpen,
    setActiveTab,
    personas,
    setPersonaSettingsId,
    resetWidgetLayout,
  } = useFounderLens();

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-cyan-400">
          WORKSPACE &amp; AUTH SETTINGS
        </span>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
          Session security &amp; team calibration
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Inspect your OAuth/JWT session, update your founder track, or tune your 4 AI personas.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Auth & JWT Card */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <h2 className="text-base font-semibold text-slate-100">JWT Session &amp; OAuth</h2>
            </div>
            <Badge variant="emerald">ACTIVE</Badge>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-slate-950/60 p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Signed-in identity</span>
              <span className="text-slate-100 font-medium">{session.user.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">OAuth provider</span>
              <span className="font-mono text-cyan-300">
                {session.provider === "microsoft"
                  ? "Microsoft OAuth (Firebase)"
                  : "Google OAuth (Firebase)"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Firestore document</span>
              <span className="font-mono text-slate-300">
                {session.mode === "firebase" ? `users/${session.uid}` : "Demo memory (env not set)"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Last token refresh</span>
              <span className="font-mono text-emerald-300">{session.lastRefreshedLabel}</span>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
            <div>
              <p className="text-xs font-medium text-slate-200">Automatic silent JWT refresh</p>
              <p className="text-[11px] text-slate-400">
                Refresh every {session.refreshIntervalHours} hour(s) before token expiry
              </p>
            </div>
            <Switch checked={session.autoRefresh} onCheckedChange={toggleAutoRefresh} />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={() => void refreshJwtToken()}>
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh token
            </Button>
            <Button variant="outline" size="sm" onClick={() => setSessionModalOpen(true)}>
              <KeyRound className="h-3.5 w-3.5 text-amber-400" />
              Inspect JWT claims
            </Button>
            <Button variant="destructive" size="sm" onClick={() => void signOut()}>
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </Button>
          </div>
        </Card>

        {/* Founder Profile & Plan Card */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-5 w-5 text-cyan-400" />
              <h2 className="text-base font-semibold text-slate-100">Founder Profile &amp; Plan</h2>
            </div>
            <Badge variant="default">{activePlan.toUpperCase()}</Badge>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-slate-950/60 p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Startup name</span>
              <span className="text-slate-100 font-medium">{profile.startupName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Founder stage</span>
              <span className="text-cyan-300 font-mono">{session.user.roleLabel}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Maturity &amp; model</span>
              <span className="text-slate-200">
                {profile.businessModel} · {profile.weeklyHours}/wk
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button size="sm" onClick={() => setOnboardingOpen(true)}>
              <Sparkles className="h-3.5 w-3.5" />
              Run profiling wizard
            </Button>
            <Button variant="outline" size="sm" onClick={() => setActiveTab("pricing")}>
              Compare plans
            </Button>
            <Button variant="ghost" size="sm" onClick={resetWidgetLayout}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset dashboard grid
            </Button>
          </div>
        </Card>
      </div>

      {/* Persona Quick-Tuning Directory */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-100">AI Persona JSON Calibration</h2>
            <p className="text-xs text-slate-400">
              Adjust display names, emotional_weight, strictness, and feedback_history while keeping role integrity locked.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(["boss", "intern", "assistant", "customer"] as PersonaId[]).map((pid) => {
            const p = personas[pid];
            return (
              <div
                key={pid}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className={cn("h-6 w-6 rounded-full", p.orbClass)} />
                    <div>
                      <p className="text-xs font-semibold text-slate-100">{p.displayName}</p>
                      <p className="text-[11px] text-slate-400">{p.lockedRole}</p>
                    </div>
                  </div>
                  <div className="mt-3 space-y-1 text-[11px] font-mono text-slate-400">
                    <div className="flex justify-between">
                      <span>strictness</span>
                      <span className="text-slate-200">{p.parameters.strictness.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>emotional_weight</span>
                      <span className="text-slate-200">
                        {p.parameters.emotional_weight.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="w-full h-8 text-xs"
                  onClick={() => setPersonaSettingsId(pid)}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-400" />
                  Tune JSON
                </Button>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
