"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  GripVertical,
  Maximize2,
  Minimize2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StartupHealthWidget } from "@/components/dashboard/StartupHealthWidget";
import { ConnectedWorkspaceWidget } from "@/components/dashboard/ConnectedWorkspaceWidget";
import { SkillGapWidget } from "@/components/dashboard/SkillGapWidget";
import { SignalFeedWidget } from "@/components/dashboard/SignalFeedWidget";
import {
  MilestoneSprintWidget,
  RunwaySnapshotWidget,
} from "@/components/dashboard/BonusWidgets";
import { useFounderLens } from "@/context/FounderLensContext";
import { WidgetConfig, WidgetId } from "@/types/founderlens";
import { cn } from "@/lib/utils";

export function DashboardGrid() {
  const {
    session,
    profile,
    widgets,
    reorderWidgets,
    moveWidgetStep,
    toggleWidgetVisibility,
    toggleWidgetSpan,
    resetWidgetLayout,
    setTeamDrawerOpen,
    setOnboardingOpen,
    founderWeek,
  } = useFounderLens();

  const [showWidgetTray, setShowWidgetTray] = useState(false);
  const [draggingId, setDraggingId] = useState<WidgetId | null>(null);
  const [dragOverId, setDragOverId] = useState<WidgetId | null>(null);

  const visibleWidgets = widgets.filter((w) => w.visible);
  const hiddenWidgets = widgets.filter((w) => !w.visible);
  const firstName = session.user.name.split(" ")[0] || "Founder";

  const renderWidgetControls = (widget: WidgetConfig, index: number) => (
    <div className="inline-flex items-center gap-0.5 rounded-full border border-white/[0.08] bg-slate-950/70 p-0.5">
      <span
        className="cursor-grab active:cursor-grabbing p-1 text-slate-500 hover:text-slate-200"
        title="Drag to reorder"
      >
        <GripVertical className="h-3.5 w-3.5" />
      </span>
      <button
        type="button"
        disabled={index === 0}
        onClick={() => moveWidgetStep(widget.id, -1)}
        className="p-1 text-slate-400 hover:text-slate-100 disabled:opacity-30 transition-colors"
        title="Move earlier"
        aria-label={`Move ${widget.title} earlier`}
      >
        <ArrowLeft className="h-3 w-3" />
      </button>
      <button
        type="button"
        disabled={index === visibleWidgets.length - 1}
        onClick={() => moveWidgetStep(widget.id, 1)}
        className="p-1 text-slate-400 hover:text-slate-100 disabled:opacity-30 transition-colors"
        title="Move later"
        aria-label={`Move ${widget.title} later`}
      >
        <ArrowRight className="h-3 w-3" />
      </button>
      <button
        type="button"
        onClick={() => toggleWidgetSpan(widget.id)}
        className="p-1 text-slate-400 hover:text-cyan-300 transition-colors hidden lg:inline-flex"
        title={widget.span === 2 ? "Switch to half width" : "Expand to full width"}
        aria-label={`Resize ${widget.title}`}
      >
        {widget.span === 2 ? (
          <Minimize2 className="h-3 w-3" />
        ) : (
          <Maximize2 className="h-3 w-3" />
        )}
      </button>
      <button
        type="button"
        onClick={() => toggleWidgetVisibility(widget.id, false)}
        className="p-1 text-slate-400 hover:text-rose-400 transition-colors"
        title="Remove widget"
        aria-label={`Remove ${widget.title}`}
      >
        <Trash2 className="h-3 w-3" />
      </button>
    </div>
  );

  const renderWidgetBody = (widget: WidgetConfig, index: number) => {
    const controls = renderWidgetControls(widget, index);
    switch (widget.id) {
      case "startup-health":
        return <StartupHealthWidget controls={controls} />;
      case "connected-workspace":
        return <ConnectedWorkspaceWidget controls={controls} />;
      case "skill-gap":
        return <SkillGapWidget controls={controls} />;
      case "signal-feed":
        return <SignalFeedWidget controls={controls} />;
      case "milestone-sprint":
        return <MilestoneSprintWidget controls={controls} />;
      case "runway-snapshot":
        return <RunwaySnapshotWidget controls={controls} />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Workspace Hero Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono text-slate-400 mb-2">
            <span className="text-emerald-400 font-semibold">WEEK {founderWeek} OF 52</span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-300">
              {profile.startupName.trim() || "Untitled Venture"}
            </span>
            <span className="text-slate-600">·</span>
            <button
              type="button"
              onClick={() => setOnboardingOpen(true)}
              className="text-cyan-300 hover:text-cyan-200 underline-offset-4 hover:underline"
            >
              {session.user.roleLabel}
            </button>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-slate-50">
            Good morning, {firstName}.
          </h1>
          <p className="mt-1.5 text-sm text-slate-400 max-w-2xl">
            Your company is moving with intent. Drag widgets to customize your canvas or ask your AI team what deserves focus next.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
          <Button
            id="toggle-widget-library-btn"
            variant="outline"
            onClick={() => setShowWidgetTray((s) => !s)}
            className={cn(showWidgetTray && "border-cyan-400/50 bg-cyan-400/10 text-cyan-200")}
          >
            <Plus className="h-4 w-4" />
            Add widget
            {hiddenWidgets.length > 0 && (
              <span className="ml-0.5 rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-mono">
                {hiddenWidgets.length}
              </span>
            )}
          </Button>
          <Button
            id="ask-your-team-btn"
            onClick={() => setTeamDrawerOpen(true)}
          >
            <Sparkles className="h-4 w-4" />
            Ask your team
          </Button>
        </div>
      </div>

      {/* Expandable Customizable Widget Library Tray */}
      {showWidgetTray && (
        <Card className="p-4 border-cyan-400/25 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <p className="text-xs font-semibold text-slate-100">
                Widget library &amp; layout controls
              </p>
              <p className="text-[11px] text-slate-400">
                Click to add hidden widgets to your grid, or drag any card below to reorder.
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={resetWidgetLayout} className="text-xs">
              <RotateCcw className="h-3.5 w-3.5" />
              Reset default layout
            </Button>
          </div>

          {hiddenWidgets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 px-4 py-3 text-xs text-slate-400">
              All available widgets are active on your canvas. Remove any widget using its trash icon to stash it here.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {hiddenWidgets.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => toggleWidgetVisibility(w.id, true)}
                  className="rounded-xl border border-white/[0.08] bg-white/[0.02] hover:border-cyan-400/40 hover:bg-cyan-400/10 p-3 text-left transition-all flex items-start justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-100">{w.title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      {w.description}
                    </p>
                  </div>
                  <span className="h-6 w-6 rounded-lg bg-cyan-400/15 text-cyan-300 flex items-center justify-center shrink-0">
                    <Plus className="h-3.5 w-3.5" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Drag-and-Drop Responsive 2-Column Widget Grid */}
      {visibleWidgets.length === 0 ? (
        <Card className="p-10 text-center border-dashed">
          <p className="text-sm font-medium text-slate-200">Your canvas is empty.</p>
          <p className="text-xs text-slate-400 mt-1">
            Add widgets from the library or restore your default FounderLens layout.
          </p>
          <Button className="mt-4" size="sm" onClick={resetWidgetLayout}>
            <RotateCcw className="h-3.5 w-3.5" />
            Restore default widgets
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {visibleWidgets.map((widget, index) => {
            const isDragging = draggingId === widget.id;
            const isDragOver = dragOverId === widget.id && draggingId !== widget.id;

            return (
              <Card
                key={widget.id}
                draggable
                onDragStart={(e) => {
                  setDraggingId(widget.id);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", widget.id);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (dragOverId !== widget.id) setDragOverId(widget.id);
                }}
                onDragLeave={() => {
                  if (dragOverId === widget.id) setDragOverId(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const sourceId = (e.dataTransfer.getData("text/plain") as WidgetId) || draggingId;
                  if (sourceId && sourceId !== widget.id) {
                    reorderWidgets(sourceId, widget.id);
                  }
                  setDraggingId(null);
                  setDragOverId(null);
                }}
                onDragEnd={() => {
                  setDraggingId(null);
                  setDragOverId(null);
                }}
                className={cn(
                  "relative transition-all duration-200",
                  widget.span === 2 ? "lg:col-span-2" : "lg:col-span-1",
                  isDragging && "opacity-45 scale-[0.99]",
                  isDragOver && "ring-2 ring-cyan-400/60 border-cyan-400/50"
                )}
              >
                {renderWidgetBody(widget, index)}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
