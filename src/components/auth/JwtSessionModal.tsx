"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Clock,
  Copy,
  Database,
  KeyRound,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFounderLens } from "@/context/FounderLensContext";
import { formatProviderLabel } from "@/lib/firebase";

function formatTtl(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
}

function decodeBase64Url(segment: string): string {
  const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  return atob(padded);
}

export function JwtSessionModal() {
  const {
    session,
    syncStatus,
    sessionModalOpen,
    setSessionModalOpen,
    refreshJwtToken,
    toggleAutoRefresh,
    setRefreshInterval,
    signOut,
    setOnboardingOpen,
    showToast,
  } = useFounderLens();
  const [copied, setCopied] = useState(false);

  const decodedClaims = useMemo(() => {
    try {
      const [, payload] = session.accessToken.split(".");
      return JSON.parse(decodeBase64Url(payload));
    } catch {
      return { sub: session.uid, email: session.user.email };
    }
  }, [session.accessToken, session.uid, session.user.email]);

  const handleCopyToken = async () => {
    try {
      await navigator.clipboard.writeText(session.accessToken);
      setCopied(true);
      showToast("JWT ID token copied to clipboard");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast("Copied JWT token");
    }
  };

  return (
    <Dialog open={sessionModalOpen} onOpenChange={setSessionModalOpen}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <Badge variant="emerald">
              <ShieldCheck className="h-3 w-3" />
              {session.status === "refreshing" ? "REFRESHING JWT" : "SESSION ACTIVE"}
            </Badge>
            <Badge variant="secondary">
              {formatProviderLabel(session.provider)}
            </Badge>
            <Badge variant={syncStatus === "synced" ? "default" : "amber"}>
              <Database className="h-3 w-3" />
              {syncStatus === "synced"
                ? "FIRESTORE SYNCED"
                : syncStatus === "saving"
                ? "SAVING…"
                : syncStatus === "demo"
                ? "DEMO MEMORY"
                : syncStatus.toUpperCase()}
            </Badge>
          </div>
          <DialogTitle>Authentication &amp; Firebase JWT Session</DialogTitle>
          <DialogDescription>
            Inspect your active Google or Microsoft OAuth identity, Firebase RS256 ID token lifecycle, and Cloud Firestore sync state.
          </DialogDescription>
        </DialogHeader>

        {/* Identity card */}
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="h-11 w-11 rounded-2xl bg-cyan-400/15 border border-cyan-400/30 flex items-center justify-center font-mono text-sm font-semibold text-cyan-300 shrink-0">
              {session.user.initials}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-slate-100 truncate">
                  {session.user.name}
                </p>
                <span className="text-[11px] font-mono rounded-full bg-white/[0.06] px-2 py-0.5 text-slate-300">
                  {session.user.roleLabel}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 truncate">{session.user.email}</p>
              <p className="text-[10px] font-mono text-slate-500 mt-0.5 truncate">
                Firestore doc: users/{session.uid}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="shrink-0"
            onClick={() => {
              setSessionModalOpen(false);
              setOnboardingOpen(true);
            }}
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            Recalibrate
          </Button>
        </div>

        {/* Token Lifecycle & Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/[0.08] bg-slate-950/60 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-cyan-400" />
                ID token TTL remaining
              </span>
              <span className="text-[11px] font-mono text-emerald-300">
                {session.lastRefreshedLabel}
              </span>
            </div>
            <p className="mt-2 font-mono text-lg font-semibold text-slate-100">
              {formatTtl(session.expiresInSeconds)}
            </p>
            <Button
              size="sm"
              variant="outline"
              className="mt-3 w-full"
              onClick={() => void refreshJwtToken()}
              disabled={session.status === "refreshing"}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${session.status === "refreshing" ? "animate-spin text-cyan-400" : ""}`}
              />
              {session.status === "refreshing" ? "Rotating token…" : "Force refresh JWT"}
            </Button>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-slate-950/60 p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-slate-200">Silent Auto-Refresh</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Auto-rotate Firebase ID token before expiry
                </p>
              </div>
              <Switch
                checked={session.autoRefresh}
                onCheckedChange={toggleAutoRefresh}
                aria-label="Toggle JWT auto refresh"
              />
            </div>

            <div className="mt-3">
              <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Refresh Cadence
              </label>
              <Select
                value={String(session.refreshIntervalHours)}
                onValueChange={(v) => setRefreshInterval(Number(v))}
              >
                <SelectTrigger className="mt-1.5 h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Every 1 hour (Firebase standard)</SelectItem>
                  <SelectItem value="6">Every 6 hours</SelectItem>
                  <SelectItem value="24">Every 24 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Decoded JWT Inspector */}
        <div className="rounded-2xl border border-white/[0.08] bg-slate-950/80 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="flex items-center gap-1.5 text-xs font-mono text-slate-300">
              <KeyRound className="h-3.5 w-3.5 text-amber-400" />
              DECODED FIREBASE JWT CLAIMS
            </span>
            <button
              type="button"
              onClick={handleCopyToken}
              className="inline-flex items-center gap-1 text-[11px] font-mono text-cyan-300 hover:text-cyan-200"
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              {copied ? "Copied" : "Copy token"}
            </button>
          </div>
          <pre className="text-[11px] font-mono text-slate-300 overflow-x-auto leading-relaxed bg-black/40 rounded-xl p-3 border border-white/[0.05] max-h-44">
            {JSON.stringify(decodedClaims, null, 2)}
          </pre>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/[0.08]">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Database className="h-3.5 w-3.5 text-cyan-400" />
            {session.mode === "firebase"
              ? "Persisted to Cloud Firestore"
              : "Demo mode · set Firebase env vars for persistence"}
          </div>
          <Button variant="destructive" size="sm" onClick={() => void signOut()}>
            <LogOut className="h-3.5 w-3.5" />
            Sign out &amp; view login
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
