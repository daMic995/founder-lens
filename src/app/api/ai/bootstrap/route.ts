import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  FounderContextPayload,
  serializeFounderContext,
} from "@/lib/ai/contextPrompt";
import { InvestorTrend, PersonaId, SignalAlert } from "@/types/founderlens";

interface BootstrapResponse {
  signals: Omit<SignalAlert, "id" | "timestamp" | "unread">[];
  investorTrends: InvestorTrend[];
  skillRecommendations: Record<string, string>;
  openingMessages: Record<PersonaId, { tag: string; content: string }>;
  source: "gemini" | "fallback";
}

function buildFallbackBootstrap(ctx: FounderContextPayload): BootstrapResponse {
  const name = ctx.profile.startupName || "your startup";
  const icp = ctx.profile.targetIcp || "your target customers";
  const pricing = ctx.profile.initialPricing || "your pricing hypothesis";
  const domain = ctx.profile.domains[0] || "your category";
  const firstMilestone = ctx.roadmap[0]?.title || "your first 30-day milestone";

  return {
    signals: [
      {
        title: `${domain} pre-seed focus calibrated`,
        summary: `Benchmarked ${name} (${ctx.profile.businessModel}) against ${ctx.profile.maturityStage} execution criteria.`,
        category: "investor",
        personaId: "boss",
        severity: "positive",
        metricTag: "Calibrated",
      },
      {
        title: `ICP discovery prompt ready`,
        summary: `Validate whether ${icp} experience "${ctx.profile.coreProblem || "the core problem"}" frequently enough to pay ${pricing}.`,
        category: "demand",
        personaId: "customer",
        severity: "high",
        metricTag: "ICP Check",
      },
      {
        title: `30-day sprint queued`,
        summary: `First priority locked: "${firstMilestone}". Break it into daily 60-minute execution blocks.`,
        category: "ops",
        personaId: "intern",
        severity: "medium",
        metricTag: "Sprint 1",
      },
    ],
    investorTrends: [
      {
        sector: `${domain} (${ctx.profile.businessModel})`,
        momentum: "+22%",
        fit: Math.max(55, Math.min(92, ctx.health.marketViability || 72)),
        tone: "emerald",
      },
      {
        sector: `Early-Stage ${ctx.profile.domains[1] || "Productivity"}`,
        momentum: "+16%",
        fit: Math.max(50, Math.min(88, ctx.health.technicalReadiness || 68)),
        tone: "cyan",
      },
      {
        sector: `Capital-Efficient Pre-Seed`,
        momentum: "+14%",
        fit: Math.max(48, Math.min(85, ctx.health.milestoneProgress || 64)),
        tone: "amber",
      },
    ],
    skillRecommendations: {
      "customer-discovery": `Run 5 structured interviews with ${icp} to validate willingness to pay ${pricing}.`,
      "product-strategy": `Keep v1 of ${name} ruthlessly scoped to solving: ${ctx.profile.coreProblem || "the single sharpest user pain"}.`,
      "growth-systems": `Pick one direct channel where ${icp} already gather and test 20 outbound conversations.`,
      "technical-fluency": `Ship a clickable or working slice of ${name} fast enough to put in front of users this week.`,
      fundraising: `Track weekly traction proof for ${name} before drafting a pre-seed deck.`,
    },
    openingMessages: {
      boss: {
        tag: "Strategic Directive",
        content: `Workspace calibrated for ${name}. At the ${ctx.profile.maturityStage} stage, your only job is proving ${icp} will commit to ${pricing}. Let's pressure-test your wedge before expanding scope.`,
      },
      intern: {
        tag: "Execution Ready",
        content: `I've loaded your context for ${name} and your ${ctx.roadmap.length} roadmap milestone(s). Drop any doc, pitch copy, or interview notes here and I'll turn them into a clean checklist.`,
      },
      assistant: {
        tag: "Cadence Sync",
        content: `Your ${ctx.profile.weeklyHours}/week build commitment is logged. Tell me your class or work blocks and I'll protect deep-work sprints around "${firstMilestone}".`,
      },
      customer: {
        tag: "ICP Mirror",
        content: `Speaking as ${icp}: I'm interested in ${name}, but I need to see how it solves "${ctx.profile.coreProblem || "my problem"}" faster than what I already use before I'd pay ${pricing}.`,
      },
    },
    source: "fallback",
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { context?: FounderContextPayload };
    if (!body?.context) {
      return NextResponse.json({ error: "Missing founder context" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(buildFallbackBootstrap(body.context));
    }

    const ai = new GoogleGenAI({ apiKey });
    const contextText = serializeFounderContext(body.context);

    const prompt = [
      `You are the onboarding intelligence engine for FounderLens, an AI operating system for pre-startup founders.`,
      `Given this founder's REAL context graph below, generate tailored initial workspace intelligence strictly in JSON.`,
      ``,
      contextText,
      ``,
      `Return ONLY a valid JSON object matching this exact schema (no markdown fences):`,
      `{`,
      `  "signals": [`,
      `    { "title": "string (max 6 words)", "summary": "string (1-2 sentences tailored to this startup)", "category": "investor" | "demand" | "market" | "ops", "personaId": "boss" | "intern" | "assistant" | "customer", "severity": "high" | "medium" | "positive", "metricTag": "string (short 2-word tag)" }`,
      `  ] (3 items),`,
      `  "investorTrends": [`,
      `    { "sector": "string (relevant to founder's domains)", "momentum": "e.g. +24%", "fit": 50-95, "tone": "emerald" | "cyan" | "amber" }`,
      `  ] (3 items),`,
      `  "skillRecommendations": {`,
      `    "customer-discovery": "1 concise sentence tailored to this startup",`,
      `    "product-strategy": "1 concise sentence tailored to this startup",`,
      `    "growth-systems": "1 concise sentence tailored to this startup",`,
      `    "technical-fluency": "1 concise sentence tailored to this startup",`,
      `    "fundraising": "1 concise sentence tailored to this startup"`,
      `  },`,
      `  "openingMessages": {`,
      `    "boss": { "tag": "Strategic Directive", "content": "2 concise sentences as Strategic Advisor referencing their actual startup" },`,
      `    "intern": { "tag": "Execution Ready", "content": "2 concise sentences as Execution Partner referencing their milestones/docs" },`,
      `    "assistant": { "tag": "Cadence Sync", "content": "2 concise sentences as Operations Lead referencing their weekly hours" },`,
      `    "customer": { "tag": "ICP Mirror", "content": "2 candid sentences speaking AS their target ICP reacting to their pitch & pricing" }`,
      `  }`,
      `}`,
    ].join("\n");

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      return NextResponse.json(buildFallbackBootstrap(body.context));
    }

    const parsed = JSON.parse(rawText) as Omit<BootstrapResponse, "source">;
    return NextResponse.json({
      ...parsed,
      source: "gemini",
    } satisfies BootstrapResponse);
  } catch (err) {
    console.error("[/api/ai/bootstrap] Error:", err);
    return NextResponse.json(
      { error: "Failed to bootstrap AI workspace" },
      { status: 500 }
    );
  }
}
