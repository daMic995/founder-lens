"use client";

import React, { useState } from "react";
import { Send, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PersonaModuleCard } from "@/components/personas/PersonaModuleCard";
import { useFounderLens } from "@/context/FounderLensContext";
import { PersonaId } from "@/types/founderlens";
import { cn } from "@/lib/utils";

const QUICK_PROMPTS: Record<PersonaId, string[]> = {
  boss: [
    "Pressure-test my $12/mo pricing tier",
    "Which VC metrics matter most before seed?",
  ],
  intern: [
    "Review my onboarding doc for typos",
    "Turn today's user feedback into 3 tasks",
  ],
  assistant: [
    "Reorganize my afternoon around deep work",
    "Draft a 3-bullet daily priority briefing",
  ],
  customer: [
    "What feels confusing in the first 5 minutes?",
    "Would you pay over a free Notion template?",
  ],
};

export function PersonaWorkspaceCore({
  personaId,
  compact = false,
}: {
  personaId: PersonaId;
  compact?: boolean;
}) {
  const { personas, sendPersonaMessage, setPersonaSettingsId, aiLoadingPersona } =
    useFounderLens();
  const [draft, setDraft] = useState("");
  const persona = personas[personaId];
  const isThinking = aiLoadingPersona === personaId;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || isThinking) return;
    void sendPersonaMessage(personaId, draft);
    setDraft("");
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Persona Banner with Sense-inspired Orb */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/[0.07]">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={cn(
              "h-10 w-10 rounded-full shrink-0 animate-orb-pulse",
              persona.orbClass
            )}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-100 truncate">
                {persona.displayName}
              </h3>
              <Badge variant="emerald">{isThinking ? "THINKING" : "ACTIVE"}</Badge>
            </div>
            <p className="text-xs text-slate-400 truncate">
              {persona.lockedRole} · {persona.toneSummary}
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setPersonaSettingsId(personaId)}
          className="shrink-0 h-8 text-xs"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-400" />
          Tune
        </Button>
      </div>

      {/* Scrollable Middle: Signature Module + Chat Messages */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
        <PersonaModuleCard personaId={personaId} />

        {/* Conversation Thread */}
        <div className="space-y-3">
          {persona.messages.length === 0 && !isThinking && (
            <div className="rounded-2xl border border-dashed border-white/[0.1] bg-slate-950/40 p-4 text-center">
              <p className="text-xs font-medium text-slate-200">
                Start a conversation with {persona.displayName}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                Responses are grounded in your live startup profile, health score, and roadmap.
              </p>
            </div>
          )}

          {persona.messages.map((msg) => {
            const isUser = msg.sender === "user";
            return (
              <div
                key={msg.id}
                className={cn("flex flex-col", isUser ? "items-end" : "items-start")}
              >
                <div
                  className={cn(
                    "max-w-[88%] rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap",
                    isUser
                      ? "bg-cyan-400/15 border border-cyan-400/30 text-slate-100 rounded-br-sm"
                      : "bg-white/[0.04] border border-white/[0.08] text-slate-200 rounded-bl-sm"
                  )}
                >
                  {msg.tag && !isUser && (
                    <span className="inline-block mb-1.5 text-[10px] font-mono uppercase tracking-wider text-cyan-300">
                      {msg.tag}
                    </span>
                  )}
                  <p>{msg.content}</p>
                </div>
                <span className="mt-1 px-1 text-[10px] font-mono text-slate-500">
                  {isUser ? "You" : persona.displayName} · {msg.timestamp}
                </span>
              </div>
            );
          })}

          {isThinking && (
            <div className="flex flex-col items-start">
              <div className="rounded-2xl rounded-bl-sm bg-white/[0.04] border border-white/[0.08] px-4 py-3 text-xs text-slate-400 font-mono animate-pulse">
                {persona.displayName} is analyzing your startup context...
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Prompt Suggestions + Input Bar */}
      <div className="pt-3 border-t border-white/[0.07] space-y-2.5">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS[personaId].map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isThinking}
              onClick={() => void sendPersonaMessage(personaId, prompt)}
              className="rounded-full border border-white/[0.08] bg-white/[0.025] hover:bg-white/[0.07] hover:border-cyan-400/35 px-3 py-1 text-[11px] text-slate-300 transition-colors disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Message ${persona.displayName}...`}
            className="rounded-full h-10 text-xs"
            aria-label={`Message ${persona.displayName}`}
            disabled={isThinking}
          />
          <Button
            type="submit"
            size="icon"
            disabled={isThinking}
            className="rounded-full shrink-0 h-10 w-10"
          >
            <Send className="h-4 w-4" />
            <span className="sr-only">Send message</span>
          </Button>
        </form>

        {compact && (
          <p className="text-[10px] font-mono text-slate-500 text-center">
            strictness {persona.parameters.strictness.toFixed(2)} · emotional_weight{" "}
            {persona.parameters.emotional_weight.toFixed(2)} · role integrity locked
          </p>
        )}
      </div>
    </div>
  );
}
