import { NextRequest, NextResponse } from "next/server";
import { fetchUnifiedOpportunities } from "@/lib/opportunities/unified/aggregate";
import {
  buildGroundedRagAnswer,
  buildKnowledgeBase,
  buildRagLlmSystemPrompt,
  retrieveRelevantChunks,
  RetrievedChunk,
} from "@/lib/rag";
import { enforceApiRateLimit } from "@/lib/security/rateLimit";
import { createClient } from "@/lib/supabase/server";
import { Language, StudentProfile } from "@/types";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
const LLM_TIMEOUT_MS = 6000;

interface ChatRequestBody {
  message?: unknown;
  lang?: unknown;
  profile?: Partial<StudentProfile>;
  history?: Array<{ role?: string; text?: string }>;
}

function sanitizeLang(raw: unknown): Language {
  return raw === "hi" || raw === "bn" ? raw : "en";
}

function sanitizeProfile(raw?: Partial<StudentProfile>): StudentProfile {
  return {
    name: typeof raw?.name === "string" ? raw.name.slice(0, 80) : "",
    collegeName: typeof raw?.collegeName === "string" ? raw.collegeName.slice(0, 120) : "",
    course: typeof raw?.course === "string" ? raw.course.slice(0, 40) : "",
    branch: typeof raw?.branch === "string" ? raw.branch.slice(0, 40) : "",
    year: typeof raw?.year === "string" ? raw.year.slice(0, 20) : "",
    graduationYear: typeof raw?.graduationYear === "string" ? raw.graduationYear.slice(0, 10) : "",
    institutionType:
      raw?.institutionType === "Government" ||
      raw?.institutionType === "Private" ||
      raw?.institutionType === "Aided"
        ? raw.institutionType
        : "",
    annualIncome: typeof raw?.annualIncome === "string" ? raw.annualIncome.slice(0, 40) : "",
    state: typeof raw?.state === "string" ? raw.state.slice(0, 50) : "",
    category:
      raw?.category === "General" ||
      raw?.category === "OBC" ||
      raw?.category === "SC" ||
      raw?.category === "ST" ||
      raw?.category === "EWS"
        ? raw.category
        : "",
    firstGen: Boolean(raw?.firstGen),
    skills: typeof raw?.skills === "string" ? raw.skills.slice(0, 200) : "",
    preferredCategories: Array.isArray(raw?.preferredCategories)
      ? raw.preferredCategories.filter((x): x is string => typeof x === "string").slice(0, 10)
      : [],
    preferredWorkMode:
      raw?.preferredWorkMode === "Remote" ||
      raw?.preferredWorkMode === "Hybrid" ||
      raw?.preferredWorkMode === "On-site" ||
      raw?.preferredWorkMode === "Any"
        ? raw.preferredWorkMode
        : "",
  };
}

async function tryGeminiGroundedSynthesis(params: {
  query: string;
  chunks: RetrievedChunk[];
  profile: StudentProfile;
  lang: Language;
  history: Array<{ role: string; text: string }>;
}): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || params.chunks.length === 0) return null;

  const contextText = params.chunks
    .map(({ doc, profileMatchPct }, i) => {
      return [
        `[${i + 1}] ${doc.title} (${doc.sourceBadge} — ${doc.sourceName})`,
        `Organisation: ${doc.organisation}`,
        `Description: ${doc.description}`,
        doc.facts.benefit ? `Benefit: ${doc.facts.benefit}` : "",
        doc.facts.eligibility ? `Eligibility: ${doc.facts.eligibility}` : "",
        doc.facts.documents?.length ? `Documents: ${doc.facts.documents.join(", ")}` : "",
        doc.facts.deadline ? `Deadline: ${doc.facts.deadline}` : "",
        doc.facts.freshVsRenewal ? `Cycle: ${doc.facts.freshVsRenewal}` : "",
        typeof profileMatchPct === "number" ? `Indicative Profile Fit: ${profileMatchPct}%` : "",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n");

  const historyText = params.history
    .slice(-4)
    .map((h) => `${h.role === "user" ? "Student" : "Assistant"}: ${h.text}`)
    .join("\n");

  const prompt = [
    buildRagLlmSystemPrompt(params.lang),
    "",
    `STUDENT_PROFILE: ${JSON.stringify(params.profile)}`,
    historyText ? `RECENT_CONVERSATION:\n${historyText}` : "",
    `RETRIEVED_CONTEXT:\n${contextText}`,
    `STUDENT_QUESTION: ${params.query}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), LLM_TIMEOUT_MS);

  try {
    const res = await fetch(GEMINI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 320,
        },
      }),
      signal: controller.signal,
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(request: NextRequest) {
  const rateLimited = enforceApiRateLimit(request, {
    prefix: "api-chat",
    limit: 20,
    windowMs: 60_000,
  });
  if (rateLimited) return rateLimited;

  try {
    const body = (await request.json()) as ChatRequestBody;
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!message || message.length > 1000) {
      return NextResponse.json(
        { ok: false, error: "Please provide a message between 1 and 1000 characters." },
        { status: 400 }
      );
    }

    const lang = sanitizeLang(body.lang);
    const profile = sanitizeProfile(body.profile);
    const history = Array.isArray(body.history)
      ? body.history
          .filter(
            (h): h is { role: string; text: string } =>
              typeof h?.role === "string" &&
              typeof h?.text === "string" &&
              h.text.trim().length > 0
          )
          .slice(-6)
          .map((h) => ({
            role: h.role === "assistant" ? "assistant" : "user",
            text: h.text.trim().slice(0, 500),
          }))
      : [];

    // Determine authentication state server-side — never trust a client boolean
    let isSignedIn = false;
    const supabase = await createClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      isSignedIn = Boolean(user);
    }

    let liveItems = undefined;
    if (isSignedIn) {
      try {
        const unified = await fetchUnifiedOpportunities();
        liveItems = unified.items;
      } catch {
        // Proceed gracefully with static official directories if live fetch fails
      }
    }

    const docs = buildKnowledgeBase({ isSignedIn, lang, liveItems });
    const chunks = retrieveRelevantChunks({
      query: message,
      docs,
      profile,
      lang,
      topK: 4,
    });

    const grounded = buildGroundedRagAnswer({
      query: message,
      chunks,
      profile,
      lang,
      isSignedIn,
    });

    const llmAnswer = await tryGeminiGroundedSynthesis({
      query: message,
      chunks,
      profile,
      lang,
      history,
    });

    return NextResponse.json({
      ok: true,
      answerText: llmAnswer || grounded.answerText,
      citations: grounded.citations,
      matchedScholarships: grounded.matchedScholarships,
      actions: grounded.actions,
      retrievalMode: llmAnswer ? "rag-llm" : grounded.retrievalMode,
      isSignedIn,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not process chat request right now." },
      { status: 500 }
    );
  }
}
