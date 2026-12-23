"use client";

import React, { useState } from "react";
import { ArrowUpRight, BarChart3, Radar, Target } from "lucide-react";
import { useFounderLens } from "@/context/FounderLensContext";
import { SkillMetric } from "@/types/founderlens";
import { cn } from "@/lib/utils";

function SkillRadarChart({
  skills,
  selectedId,
  onSelect,
}: {
  skills: SkillMetric[];
  selectedId: string | null;
  onSelect: (skill: SkillMetric) => void;
}) {
  const cx = 140;
  const cy = 118;
  const maxR = 78;
  const count = skills.length;

  const getPoint = (index: number, pct: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const r = (pct / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const toPolygon = (values: number[]) =>
    values
      .map((v, i) => {
        const pt = getPoint(i, v);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(" ");

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 280 236" className="w-full max-w-[300px] h-auto overflow-visible">
        {/* Concentric pentagon rings */}
        {[25, 50, 75, 100].map((level) => (
          <polygon
            key={level}
            points={toPolygon(Array(count).fill(level))}
            fill="none"
            stroke="rgba(148,163,184,0.14)"
            strokeWidth="1"
          />
        ))}

        {/* Axis spokes */}
        {skills.map((skill, idx) => {
          const outer = getPoint(idx, 100);
          const labelPt = getPoint(idx, 124);
          const isSelected = selectedId === skill.id;
          return (
            <g key={skill.id}>
              <line
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="rgba(148,163,184,0.14)"
                strokeWidth="1"
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                onClick={() => onSelect(skill)}
                className={cn(
                  "text-[9.5px] font-medium cursor-pointer transition-colors",
                  isSelected ? "fill-cyan-300 font-semibold" : "fill-slate-400 hover:fill-slate-200"
                )}
              >
                {skill.name.split(" ")[0]}
              </text>
            </g>
          );
        })}

        {/* Market Demand Polygon */}
        <polygon
          points={toPolygon(skills.map((s) => s.required))}
          fill="rgba(251, 191, 36, 0.08)"
          stroke="#FBBF24"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />

        {/* Current Skill Polygon */}
        <polygon
          points={toPolygon(skills.map((s) => s.current))}
          fill="rgba(0, 208, 226, 0.22)"
          stroke="#00D0E2"
          strokeWidth="2"
        />

        {/* Interactive Nodes */}
        {skills.map((skill, idx) => {
          const pt = getPoint(idx, skill.current);
          const isSelected = selectedId === skill.id;
          return (
            <circle
              key={skill.id}
              cx={pt.x}
              cy={pt.y}
              r={isSelected ? 5 : 3.5}
              fill={skill.current >= skill.required ? "#34D399" : "#00D0E2"}
              stroke="#06090F"
              strokeWidth="1.5"
              className="cursor-pointer transition-all"
              onClick={() => onSelect(skill)}
            />
          );
        })}
      </svg>
    </div>
  );
}

export function SkillGapWidget({
  controls,
}: {
  controls?: React.ReactNode;
}) {
  const { skills, personas, openPersonaChat } = useFounderLens();
  const [mode, setMode] = useState<"bars" | "radar">("bars");
  const [selectedSkill, setSelectedSkill] = useState<SkillMetric>(skills[4]); // Fundraising gap default

  return (
    <div className="p-5 sm:p-6 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] border border-white/[0.08] text-cyan-400">
            <Target className="h-4 w-4" />
          </div>
          <h2 className="text-[15px] font-semibold text-slate-100 truncate">
            Skill gap tracker
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMode((m) => (m === "bars" ? "radar" : "bars"))}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-cyan-400/40 hover:text-cyan-200 transition-colors"
          >
            {mode === "bars" ? (
              <>
                <Radar className="h-3 w-3 text-cyan-400" />
                Radar map
              </>
            ) : (
              <>
                <BarChart3 className="h-3 w-3 text-cyan-400" />
                Skill bars
              </>
            )}
          </button>
          {controls}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-[10px] font-mono tracking-wider text-slate-400 mb-3.5">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-cyan-400" />
          CURRENT
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full border border-amber-400 bg-amber-400/20" />
          MARKET NEED
        </span>
      </div>

      {/* Visualization */}
      {mode === "radar" ? (
        <div className="flex-1 flex items-center justify-center">
          <SkillRadarChart
            skills={skills}
            selectedId={selectedSkill?.id || null}
            onSelect={setSelectedSkill}
          />
        </div>
      ) : (
        <div className="space-y-3.5 flex-1">
          {skills.map((skill) => {
            const gap = skill.required - skill.current;
            const isSelected = selectedSkill?.id === skill.id;
            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => setSelectedSkill(skill)}
                className={cn(
                  "w-full text-left rounded-xl p-1.5 -mx-1.5 transition-colors",
                  isSelected ? "bg-white/[0.04]" : "hover:bg-white/[0.025]"
                )}
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-200">{skill.name}</span>
                  <span className="font-mono text-[11px] text-slate-400">
                    <span className={gap > 15 ? "text-rose-300 font-semibold" : "text-slate-100"}>
                      {skill.current}%
                    </span>{" "}
                    / {skill.required}%
                  </span>
                </div>
                <div className="relative h-2 w-full rounded-full bg-white/[0.07]">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      skill.current >= skill.required
                        ? "bg-gradient-to-r from-emerald-500 to-cyan-400"
                        : gap > 20
                        ? "bg-gradient-to-r from-rose-500 to-amber-400"
                        : "bg-gradient-to-r from-cyan-500 to-cyan-300"
                    )}
                    style={{ width: `${skill.current}%` }}
                  />
                  {/* Market demand benchmark marker */}
                  <span
                    className="absolute top-1/2 -translate-y-1/2 h-3.5 w-1 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.7)]"
                    style={{ left: `${skill.required}%` }}
                    title={`Market benchmark: ${skill.required}%`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Selected skill recommendation footer */}
      {selectedSkill && (
        <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-mono text-cyan-300">
              {selectedSkill.name.toUpperCase()} ·{" "}
              {selectedSkill.current >= selectedSkill.required
                ? "ABOVE MARKET"
                : `-${selectedSkill.required - selectedSkill.current}% GAP`}
            </p>
            <p className="mt-1 text-xs text-slate-300 leading-relaxed">
              {selectedSkill.recommendation}
            </p>
          </div>
          <button
            type="button"
            onClick={() => openPersonaChat(selectedSkill.recommendedBy, true)}
            className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:border-cyan-400/40 hover:text-cyan-200 transition-colors"
          >
            Ask {personas[selectedSkill.recommendedBy].displayName.replace(/^The /, "")}
            <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}
