"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Database,
  KeyRound,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useFounderLens } from "@/context/FounderLensContext";
import { AuthProviderId } from "@/types/founderlens";

export function AuthScreen() {
  const { signIn, firebaseConfigured, authError, clearAuthError } =
    useFounderLens();
  const [name, setName] = useState("Alex Morgan");
  const [email, setEmail] = useState("alex.morgan@founderlens.app");
  const [showCustomFields, setShowCustomFields] = useState(false);
  const [loadingProvider, setLoadingProvider] = useState<AuthProviderId | null>(null);

  const handleOAuth = async (
    provider: AuthProviderId,
    launchOnboarding = false
  ) => {
    clearAuthError();
    setLoadingProvider(provider);
    try {
      await signIn(provider, { email, name, launchOnboarding });
    } finally {
      setLoadingProvider(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070D]/90 p-4 backdrop-blur-xl">
      <div className="relative w-full max-w-[452px] rounded-3xl border border-white/10 glass-elevated p-8 shadow-2xl animate-fade-up">
        {/* Top brand & status row */}
        <div className="flex items-center justify-between mb-6">
          <BrandMark />
          <Badge variant={firebaseConfigured ? "emerald" : "amber"}>
            <ShieldCheck className="h-3 w-3" />
            {firebaseConfigured ? "FIREBASE AUTH LIVE" : "DEMO AUTH MODE"}
          </Badge>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50 leading-tight">
          See the signal. Build with intent.
        </h1>
        <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">
          Sign in with Google or Microsoft to sync your founder workspace, AI personas, and roadmap securely in Cloud Firestore.
        </p>

        {/* Inline OAuth error alert */}
        {authError && (
          <div className="mt-4 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-3.5 text-xs text-rose-200 flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{authError}</span>
          </div>
        )}

        {/* OAuth Actions: Google + Microsoft */}
        <div className="mt-6 space-y-3">
          <Button
            id="oauth-google-btn"
            className="w-full h-11 justify-center text-sm"
            disabled={loadingProvider !== null}
            onClick={() => void handleOAuth("google", false)}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.48-1.74 4.34-5.27 4.34-3.17 0-5.76-2.62-5.76-5.86s2.59-5.86 5.76-5.86c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.79 4.18 14.68 3.25 12.17 3.25 7.21 3.25 3.2 7.26 3.2 12.22s4.01 8.97 8.97 8.97c5.18 0 8.61-3.64 8.61-8.77 0-.59-.07-1.04-.15-1.32z"
              />
            </svg>
            {loadingProvider === "google"
              ? "Authenticating with Google…"
              : "Continue with Google"}
          </Button>

          <Button
            id="oauth-microsoft-btn"
            variant="outline"
            className="w-full h-11 justify-center text-sm border-white/15 hover:border-cyan-400/45 hover:bg-white/[0.06]"
            disabled={loadingProvider !== null}
            onClick={() => void handleOAuth("microsoft", false)}
          >
            <svg className="h-4 w-4" viewBox="0 0 21 21" aria-hidden="true">
              <rect x="1" y="1" width="9" height="9" fill="#F25022" />
              <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
              <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
              <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
            </svg>
            {loadingProvider === "microsoft"
              ? "Authenticating with Microsoft…"
              : "Continue with Microsoft"}
          </Button>

          <Button
            id="oauth-onboarding-btn"
            variant="ghost"
            className="w-full h-10 text-xs text-slate-300 hover:text-cyan-300"
            disabled={loadingProvider !== null}
            onClick={() => void handleOAuth("google", true)}
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            New founder? Sign in &amp; launch profiling wizard
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Demo config note when NEXT_PUBLIC_FIREBASE_* env vars are not yet set */}
        {!firebaseConfigured && (
          <div className="mt-5 pt-4 border-t border-white/[0.07] space-y-2.5">
            <p className="text-[11px] text-slate-400 leading-relaxed">
              <span className="text-amber-300 font-medium">Preview mode:</span> Add your{" "}
              <code className="font-mono text-slate-200">NEXT_PUBLIC_FIREBASE_*</code> keys in{" "}
              <code className="font-mono text-slate-200">.env.local</code> or Render Environment Variables to activate live Google/Microsoft OAuth &amp; Firestore sync.
            </p>
            <button
              type="button"
              onClick={() => setShowCustomFields((s) => !s)}
              className="text-xs text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1.5"
            >
              <KeyRound className="h-3.5 w-3.5 text-cyan-400" />
              {showCustomFields ? "Hide demo profile details" : "Customize demo founder identity"}
            </button>

            {showCustomFields && (
              <div className="space-y-2.5 animate-fade-up">
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Founder name"
                  aria-label="Founder name"
                />
                <Input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Founder email"
                  aria-label="Founder email"
                />
              </div>
            )}
          </div>
        )}

        {/* JWT & Firestore telemetry footer */}
        <div className="mt-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span className="flex items-center gap-1.5 text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Firebase RS256 JWT
          </span>
          <span className="flex items-center gap-1.5 text-slate-300">
            <Database className="h-3 w-3 text-cyan-400" />
            Cloud Firestore
          </span>
        </div>
      </div>
    </div>
  );
}
