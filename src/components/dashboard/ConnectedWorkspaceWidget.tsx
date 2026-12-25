"use client";

import React, { useEffect, useState } from "react";
import {
  ExternalLink,
  FileSpreadsheet,
  Globe,
  Layers,
  Link2,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFounderLens } from "@/context/FounderLensContext";
import { cn } from "@/lib/utils";

export function ConnectedWorkspaceWidget({
  controls,
}: {
  controls?: React.ReactNode;
}) {
  const { embeds, activeEmbedId, setActiveEmbedId, addOrUpdateEmbed } =
    useFounderLens();

  const activeEmbed =
    embeds.find((e) => e.id === activeEmbedId) || embeds[0];

  const [urlInput, setUrlInput] = useState(activeEmbed?.url || "");
  const [viewMode, setViewMode] = useState<"preview" | "iframe">(
    activeEmbed?.previewType === "iframe" ? "iframe" : "preview"
  );
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (activeEmbed) {
      setUrlInput(activeEmbed.url);
      setViewMode(activeEmbed.previewType === "iframe" ? "iframe" : "preview");
    }
  }, [activeEmbed]);

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setSyncing(true);
    setTimeout(() => {
      addOrUpdateEmbed(urlInput);
      setSyncing(false);
    }, 300);
  };

  return (
    <div className="p-5 sm:p-6 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] border border-white/[0.08] text-cyan-400">
            <Link2 className="h-4 w-4" />
          </div>
          <h2 className="text-[15px] font-semibold text-slate-100 truncate">
            Connected workspace
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode((m) => (m === "iframe" ? "preview" : "iframe"))}
            className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-mono text-slate-300 hover:text-cyan-300 transition-colors"
          >
            {viewMode === "iframe" ? "Preview" : "Iframe"}
          </button>
          {controls}
        </div>
      </div>

      {/* Saved Source Pills */}
      <div className="flex flex-wrap gap-1.5 mb-3.5">
        {embeds.map((embed) => {
          const isSelected = embed.id === activeEmbed?.id;
          return (
            <button
              key={embed.id}
              type="button"
              onClick={() => setActiveEmbedId(embed.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all",
                isSelected
                  ? "border-cyan-400/45 bg-cyan-400/15 text-cyan-200"
                  : "border-white/[0.08] bg-white/[0.02] text-slate-400 hover:text-slate-200"
              )}
            >
              {embed.provider === "Google Sheets" ? (
                <FileSpreadsheet className="h-3 w-3 text-emerald-400" />
              ) : embed.provider === "Notion" ? (
                <Layers className="h-3 w-3 text-slate-200" />
              ) : (
                <Globe className="h-3 w-3 text-cyan-400" />
              )}
              {embed.title}
            </button>
          );
        })}
      </div>

      {/* Active Embedded Source Card / Live Iframe or Empty State */}
      {!activeEmbed ? (
        <div className="rounded-2xl border border-dashed border-white/[0.12] bg-slate-950/40 p-5 mb-3.5 flex-1 flex flex-col items-center justify-center text-center">
          <div className="h-9 w-9 rounded-xl bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center text-cyan-300 mb-2.5">
            <Link2 className="h-4 w-4" />
          </div>
          <p className="text-xs font-semibold text-slate-200">No external links connected yet</p>
          <p className="mt-1 text-[11px] text-slate-400 max-w-xs">
            Paste your Notion doc, Google Sheet tracker, Figma file, or GitHub repo below to pin it to your workspace and boost Technical Readiness.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/[0.08] bg-slate-950/70 p-3.5 mb-3.5 flex-1 flex flex-col">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-lg bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center text-cyan-300 shrink-0">
                {activeEmbed.provider === "Google Sheets" ? (
                  <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Layers className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-100 truncate">
                  {activeEmbed.title}
                </p>
                <p className="text-[11px] text-slate-400 truncate">
                  {activeEmbed.provider} · {activeEmbed.updatedAt}
                </p>
              </div>
            </div>
            <Badge variant="emerald">SYNCED</Badge>
          </div>

          {viewMode === "iframe" ? (
            <div className="mt-3 relative flex-1 min-h-[168px] rounded-xl overflow-hidden border border-white/[0.08] bg-slate-900">
              <iframe
                src={activeEmbed.url}
                title={activeEmbed.title}
                className="w-full h-[178px] bg-slate-950"
                sandbox="allow-scripts allow-same-origin allow-forms"
                loading="lazy"
              />
              <div className="px-2.5 py-1.5 bg-slate-950/90 border-t border-white/[0.06] text-[10px] font-mono text-slate-400 flex items-center justify-between">
                <span className="truncate max-w-[75%]">{activeEmbed.url}</span>
                <span>Sandboxed embed</span>
              </div>
            </div>
          ) : activeEmbed.previewType === "sheet" ? (
            <div className="mt-3 rounded-xl border border-white/[0.06] bg-black/35 overflow-hidden text-[11px] font-mono">
              <div className="grid grid-cols-3 border-b border-white/[0.06] bg-white/[0.03] px-3 py-1.5 text-slate-400">
                <span>Metric</span>
                <span className="text-right">Current</span>
                <span className="text-right">Target</span>
              </div>
              {[
                ["Monthly Burn", "$340", "< $500"],
                ["Pre-seed Runway", "14 mos", "18 mos"],
                ["Beta Waitlist", "148", "250"],
                ["WTP ($12/mo)", "29%", "35%"],
              ].map(([m, c, t]) => (
                <div
                  key={m}
                  className="grid grid-cols-3 px-3 py-1.5 border-b border-white/[0.04] last:border-0 text-slate-200"
                >
                  <span className="text-slate-400 font-sans">{m}</span>
                  <span className="text-right text-emerald-300">{c}</span>
                  <span className="text-right text-slate-400">{t}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              {[
                { col: "IN PROGRESS", title: "Export flow prototype", tag: "Sprint 14", color: "text-cyan-300" },
                { col: "IN REVIEW", title: "Freemium tier pricing", tag: "Copy QA", color: "text-amber-300" },
                { col: "READY", title: "Campus beta invites (40)", tag: "GTM", color: "text-emerald-300" },
                { col: "BLOCKED", title: "VC intro deck v2", tag: "Needs data", color: "text-rose-300" },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5"
                >
                  <span className={cn("text-[9px] font-mono tracking-wider", card.color)}>
                    {card.col}
                  </span>
                  <p className="mt-1 text-[11px] font-medium text-slate-200 leading-snug">
                    {card.title}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Paste URL Form */}
      <form onSubmit={handleConnect} className="flex items-center gap-2">
        <Input
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="Paste Notion, Google Sheets, or live URL..."
          className="h-9 text-xs font-mono"
          aria-label="Embed external URL"
        />
        <Button type="submit" variant="outline" size="sm" className="h-9 shrink-0 border-cyan-400/35 text-cyan-200 hover:bg-cyan-400/15">
          <RefreshCw className={cn("h-3.5 w-3.5", syncing && "animate-spin")} />
          {urlInput === activeEmbed?.url ? "Refresh" : "Connect"}
        </Button>
      </form>

      {activeEmbed && (
        <a
          href={activeEmbed.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-cyan-300 transition-colors self-start"
        >
          Open embedded source
          <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </div>
  );
}
