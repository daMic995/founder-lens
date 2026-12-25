import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  FounderContextPayload,
  buildPersonaSystemPrompt,
} from "@/lib/ai/contextPrompt";
import { PersonaConfig } from "@/types/founderlens";

interface ChatRequestBody {
  persona: PersonaConfig;
  context: FounderContextPayload;
  message: string;
}

function buildContextAwareFallback(body: ChatRequestBody): string {
  const { persona, context, message } = body;
  const startup = context.profile.startupName || "your startup";
  const icp = context.profile.targetIcp || "your target customer";
  const pricing = context.profile.initialPricing || "your pricing tier";
  const { strictness, emotional_weight } = persona.parameters;

  if (persona.id === "boss") {
    const opener =
      strictness >= 0.7
        ? `Be ruthless with focus on ${startup}.`
        : `Good question for ${startup} at the ${context.profile.maturityStage} stage.`;
    return `${opener} Tie "${message.slice(0, 60)}" directly to proving ${icp} will commit to ${pricing}. If it doesn't move your Market Viability (${context.health.marketViability}/100) within 14 days, defer it. (Add GEMINI_API_KEY in your environment for full live Gemini 2.5 Flash reasoning.)`;
  }

  if (persona.id === "intern") {
    const opener = emotional_weight >= 0.5 ? "On it!" : "Logged.";
    return `${opener} I've broken "${message.slice(0, 60)}" down for ${startup} into concrete next steps aligned with your ${context.roadmap.length} roadmap milestone(s). Add GEMINI_API_KEY to enable live Gemini 2.5 Flash drafting.`;
  }

  if (persona.id === "assistant") {
    return `Got it — I've queued "${message.slice(0, 60)}" into your ${context.profile.weeklyHours}/week build cadence for ${startup} and protected a 60-minute deep-work block. Add GEMINI_API_KEY for live Gemini 2.5 Flash scheduling.`;
  }

  return `Speaking candidly as ${icp}: regarding "${message.slice(0, 60)}", I'd only switch to ${startup} at ${pricing} if it solves "${context.profile.coreProblem || "my core workflow pain"}" noticeably faster than my current workaround. (Add GEMINI_API_KEY for live Gemini 2.5 Flash ICP simulation.)`;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ChatRequestBody;
    if (!body?.persona || !body?.context || !body?.message?.trim()) {
      return NextResponse.json(
        { error: "Missing persona, context, or message" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        reply: buildContextAwareFallback(body),
        source: "fallback",
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const systemInstruction = buildPersonaSystemPrompt(body.persona, body.context);

    // Include up to last 8 messages for conversational continuity
    const history = (body.persona.messages || []).slice(-8).map((m) => ({
      role: m.sender === "user" ? ("user" as const) : ("model" as const),
      parts: [{ text: m.content }],
    }));

    const contents = [
      ...history,
      { role: "user" as const, parts: [{ text: body.message.trim() }] },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: body.persona.id === "boss" ? 0.5 : 0.7,
      },
    });

    const reply = response.text?.trim() || buildContextAwareFallback(body);

    return NextResponse.json({
      reply,
      source: "gemini",
    });
  } catch (err) {
    console.error("[/api/ai/chat] Error:", err);
    return NextResponse.json(
      { error: "Failed to generate persona response" },
      { status: 500 }
    );
  }
}
