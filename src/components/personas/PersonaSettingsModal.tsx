"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Check, Copy, Lock, Plus, Sliders, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { useFounderLens } from "@/context/FounderLensContext";
import { cn } from "@/lib/utils";

export function PersonaSettingsModal() {
  const {
    personas,
    personaSettingsId,
    setPersonaSettingsId,
    updatePersonaSettings,
    showToast,
  } = useFounderLens();

  const persona = personaSettingsId ? personas[personaSettingsId] : null;

  const [displayName, setDisplayName] = useState("");
  const [emotionalWeight, setEmotionalWeight] = useState(0.5);
  const [strictness, setStrictness] = useState(0.5);
  const [feedbackHistory, setFeedbackHistory] = useState<string[]>([]);
  const [newDirective, setNewDirective] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (persona) {
      setDisplayName(persona.displayName);
      setEmotionalWeight(persona.parameters.emotional_weight);
      setStrictness(persona.parameters.strictness);
      setFeedbackHistory(persona.parameters.feedback_history);
      setNewDirective("");
    }
  }, [persona]);

  const jsonPreview = useMemo(() => {
    if (!persona) return "";
    return JSON.stringify(
      {
        persona_id: `the_${persona.id}`,
        display_name: displayName.trim() || persona.defaultTitle,
        locked_role: persona.lockedRole,
        role_integrity_enforced: true,
        parameters: {
          emotional_weight: Number(emotionalWeight.toFixed(2)),
          strictness: Number(strictness.toFixed(2)),
          feedback_history: feedbackHistory,
        },
      },
      null,
      2
    );
  }, [persona, displayName, emotionalWeight, strictness, feedbackHistory]);

  if (!persona) return null;

  const handleAddDirective = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newDirective.trim();
    if (!cleaned) return;
    setFeedbackHistory((prev) => [...prev, cleaned]);
    setNewDirective("");
  };

  const handleRemoveDirective = (idx: number) => {
    setFeedbackHistory((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = () => {
    updatePersonaSettings(persona.id, displayName, {
      ...persona.parameters,
      emotional_weight: Number(emotionalWeight.toFixed(2)),
      strictness: Number(strictness.toFixed(2)),
      feedback_history: feedbackHistory,
    });
    setPersonaSettingsId(null);
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonPreview);
      setCopied(true);
      showToast("Persona JSON parameters copied");
      setTimeout(() => setCopied(false), 1600);
    } catch {
      showToast("Copied JSON configuration");
    }
  };

  return (
    <Dialog
      open={personaSettingsId !== null}
      onOpenChange={(open) => !open && setPersonaSettingsId(null)}
    >
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <span className={cn("h-5 w-5 rounded-full", persona.orbClass)} />
            <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-cyan-400">
              PERSONA SETTINGS
            </span>
          </div>
          <DialogTitle>Tune {persona.displayName}&apos;s communication style</DialogTitle>
          <DialogDescription>
            Customize display name and communication parameters while preserving core role integrity.
          </DialogDescription>
        </DialogHeader>

        {/* Role Integrity Lock Banner */}
        <div className="rounded-2xl border border-amber-400/25 bg-amber-400/[0.06] px-4 py-3 flex items-start gap-3">
          <Lock className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-semibold text-amber-200">
              Role Integrity Enforced: {persona.lockedRole}
            </p>
            <p className="text-slate-300 mt-0.5 leading-relaxed">
              {persona.roleIntegrityNote}
            </p>
          </div>
        </div>

        {/* Display Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">Display name</label>
          <Input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder={persona.defaultTitle}
          />
        </div>

        {/* Sliders: emotional_weight & strictness */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-white/[0.08] bg-slate-950/60 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-slate-300">emotional_weight</span>
              <Badge variant="default">{emotionalWeight.toFixed(2)}</Badge>
            </div>
            <Slider
              value={[Math.round(emotionalWeight * 100)]}
              onValueChange={([v]) => setEmotionalWeight(v / 100)}
              min={0}
              max={100}
              step={2}
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>0.00 analytical</span>
              <span>1.00 empathetic</span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-slate-950/60 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-slate-300">strictness</span>
              <Badge variant="amber">{strictness.toFixed(2)}</Badge>
            </div>
            <Slider
              value={[Math.round(strictness * 100)]}
              onValueChange={([v]) => setStrictness(v / 100)}
              min={0}
              max={100}
              step={2}
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>0.00 gentle</span>
              <span>1.00 uncompromising</span>
            </div>
          </div>
        </div>

        {/* Feedback History Array */}
        <div className="space-y-2">
          <label className="text-xs font-mono text-slate-300">
            feedback_history ({feedbackHistory.length} directives)
          </label>
          <div className="flex flex-wrap gap-1.5">
            {feedbackHistory.map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs text-slate-200"
              >
                {item}
                <button
                  type="button"
                  onClick={() => handleRemoveDirective(idx)}
                  className="text-slate-400 hover:text-rose-400"
                  aria-label={`Remove feedback ${item}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <form onSubmit={handleAddDirective} className="flex items-center gap-2 pt-1">
            <Input
              value={newDirective}
              onChange={(e) => setNewDirective(e.target.value)}
              placeholder='Add feedback (e.g. "Be more concise", "Surface risks earlier")'
              className="h-9 text-xs"
            />
            <Button type="submit" variant="outline" size="sm" className="h-9 shrink-0">
              <Plus className="h-3.5 w-3.5" />
              Add
            </Button>
          </form>
        </div>

        {/* Live JSON Dictionary Preview */}
        <div className="rounded-2xl border border-white/[0.08] bg-slate-950/90 p-3.5">
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
              <Sliders className="h-3.5 w-3.5 text-cyan-400" />
              SIMULATED PARAMETER DICTIONARY (JSON)
            </span>
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1 text-[11px] font-mono text-cyan-300 hover:text-cyan-200"
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="text-[11px] font-mono text-cyan-100/90 overflow-x-auto max-h-36 leading-relaxed">
            {jsonPreview}
          </pre>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => setPersonaSettingsId(null)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save {displayName || persona.defaultTitle}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
