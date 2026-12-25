"use client";

import React, { useState } from "react";
import {
  Bell,
  CalendarClock,
  CheckCircle2,
  Circle,
  Flame,
  Plus,
  ThumbsUp,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useFounderLens } from "@/context/FounderLensContext";
import { computeThesisFit } from "@/lib/healthEngine";
import { PersonaId } from "@/types/founderlens";
import { cn } from "@/lib/utils";

export function PersonaModuleCard({ personaId }: { personaId: PersonaId }) {
  const {
    profile,
    compositeScore,
    investorTrends,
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
  } = useFounderLens();

  const [newTask, setNewTask] = useState("");
  const [newBlockTime, setNewBlockTime] = useState("10:00");
  const [newBlockTitle, setNewBlockTitle] = useState("");
  const [newQuoteTitle, setNewQuoteTitle] = useState("");
  const [newQuoteBody, setNewQuoteBody] = useState("");

  if (personaId === "boss") {
    const thesisFit = computeThesisFit(investorTrends, compositeScore);
    return (
      <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.04] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-amber-400" />
            <span className="text-xs font-semibold text-slate-100">
              Investor Alignment
            </span>
          </div>
          <Badge variant="amber">{thesisFit}% THESIS FIT</Badge>
        </div>

        {investorTrends.length === 0 ? (
          <p className="text-xs text-slate-400 leading-relaxed">
            Complete founder calibration to benchmark{" "}
            <span className="text-slate-200 font-medium">
              {profile.startupName.trim() || "your startup"}
            </span>{" "}
            against pre-seed investor trends.
          </p>
        ) : (
          <>
            <p className="text-xs text-slate-300 leading-relaxed">
              Live pre-seed sector alignment for{" "}
              <span className="text-slate-100 font-medium">
                {profile.startupName.trim() || "your venture"}
              </span>{" "}
              ({profile.businessModel}).
            </p>

            <div className="space-y-2 pt-1">
              {investorTrends.map((t) => (
                <div key={t.sector} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-300">{t.sector}</span>
                    <span className="font-mono text-emerald-300">
                      {t.momentum} VC Flow
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        t.tone === "emerald"
                          ? "bg-emerald-400"
                          : t.tone === "cyan"
                          ? "bg-cyan-400"
                          : "bg-amber-400"
                      )}
                      style={{ width: `${t.fit}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  if (personaId === "intern") {
    const done = internTasks.filter((t) => t.completed).length;
    return (
      <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.04] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-100">
            Today&apos;s ground work &amp; QA
          </span>
          <Badge variant="default">
            {done} / {internTasks.length} DONE
          </Badge>
        </div>

        {internTasks.length === 0 ? (
          <p className="text-xs text-slate-400">
            No tasks assigned yet. Add a research, doc review, or QA task below.
          </p>
        ) : (
          <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
            {internTasks.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => toggleInternTask(task.id)}
                className="w-full flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-slate-950/50 px-2.5 py-2 text-left hover:bg-white/[0.04] transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {task.completed ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                  )}
                  <span
                    className={cn(
                      "text-xs truncate",
                      task.completed ? "line-through text-slate-500" : "text-slate-200"
                    )}
                  >
                    {task.title}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-slate-400 shrink-0">
                  {task.category}
                </span>
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newTask.trim()) return;
            addInternTask(newTask, "Ops");
            setNewTask("");
          }}
          className="flex items-center gap-2 pt-1"
        >
          <Input
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Assign doc review or task..."
            className="h-8 text-xs"
          />
          <Button type="submit" size="sm" variant="outline" className="h-8 px-2.5">
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </form>
      </div>
    );
  }

  if (personaId === "assistant") {
    return (
      <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.04] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-semibold text-slate-100">
              Daily focus schedule
            </span>
          </div>
          <Badge variant="emerald">{scheduleBlocks.length} BLOCKS</Badge>
        </div>

        {scheduleBlocks.length === 0 ? (
          <p className="text-xs text-slate-400">
            No focus blocks scheduled yet. Protect a deep-work sprint below.
          </p>
        ) : (
          <div className="space-y-1.5">
            {scheduleBlocks.map((block) => (
              <div
                key={block.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-slate-950/50 px-3 py-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-[11px] font-mono text-emerald-300 shrink-0">
                    {block.time}
                  </span>
                  <span className="text-xs text-slate-200 truncate">{block.title}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Bell
                    className={cn(
                      "h-3 w-3",
                      block.reminderEnabled ? "text-emerald-400" : "text-slate-600"
                    )}
                  />
                  <Switch
                    checked={block.reminderEnabled}
                    onCheckedChange={() => toggleScheduleReminder(block.id)}
                    aria-label={`Toggle reminder for ${block.title}`}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newBlockTitle.trim()) return;
            addScheduleBlock(newBlockTime, newBlockTitle, "focus");
            setNewBlockTitle("");
          }}
          className="flex items-center gap-2 pt-1"
        >
          <Input
            value={newBlockTime}
            onChange={(e) => setNewBlockTime(e.target.value)}
            className="h-8 w-20 text-xs font-mono"
            aria-label="Block time"
          />
          <Input
            value={newBlockTitle}
            onChange={(e) => setNewBlockTitle(e.target.value)}
            placeholder="Protect focus block or reminder..."
            className="h-8 text-xs flex-1"
          />
          <Button type="submit" size="sm" variant="outline" className="h-8 px-2.5">
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </form>
      </div>
    );
  }

  // customer
  return (
    <div className="rounded-2xl border border-rose-400/20 bg-rose-400/[0.04] p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-rose-400" />
          <span className="text-xs font-semibold text-slate-100">
            Voice of customer &amp; demand shifts
          </span>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={triggerDemandAlert}
          className="h-7 px-2.5 text-[11px] border-rose-400/35 text-rose-200 hover:bg-rose-400/15"
        >
          Trigger alert
        </Button>
      </div>

      {customerSignals.length === 0 ? (
        <p className="text-xs text-slate-400">
          No customer quotes logged yet. Log a real interview quote below to raise Market Viability and ground your AI team.
        </p>
      ) : (
        <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
          {customerSignals.map((cs) => (
            <div
              key={cs.id}
              className="rounded-xl border border-white/[0.06] bg-slate-950/55 p-2.5 flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-medium text-slate-100">{cs.title}</span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400 italic">
                  &ldquo;{cs.quote}&rdquo;
                </p>
              </div>
              <button
                type="button"
                onClick={() => upvoteCustomerSignal(cs.id)}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] font-mono text-slate-200 hover:border-rose-400/40 hover:text-rose-200 transition-colors"
                title="Upvote user demand"
              >
                <ThumbsUp className="h-3 w-3" />
                {cs.votes}
              </button>
            </div>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!newQuoteTitle.trim()) return;
          addCustomerSignal(newQuoteTitle, newQuoteBody || newQuoteTitle, "pain-point");
          setNewQuoteTitle("");
          setNewQuoteBody("");
        }}
        className="space-y-1.5 pt-1"
      >
        <div className="flex items-center gap-2">
          <Input
            value={newQuoteTitle}
            onChange={(e) => setNewQuoteTitle(e.target.value)}
            placeholder="Log customer pain point or feature ask..."
            className="h-8 text-xs flex-1"
          />
          <Button type="submit" size="sm" variant="outline" className="h-8 px-2.5">
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
        {newQuoteTitle.trim().length > 0 && (
          <Input
            value={newQuoteBody}
            onChange={(e) => setNewQuoteBody(e.target.value)}
            placeholder="Optional verbatim quote from interview..."
            className="h-8 text-xs"
          />
        )}
      </form>
    </div>
  );
}
