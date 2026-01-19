import OpenAI from "openai";
import type { ParsedResume } from "./parser";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface OptimizedResume {
  summary: string;
  experience: string;
  skills: string[];
}

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const GPT_MODEL = "gpt-4o"; // or "gpt-4-1106-preview" for a pinned snapshot
const TEMPERATURE = 0.2;

const SYSTEM_PROMPT = `You are an expert resume writer and ATS (Applicant Tracking System) specialist. Your task is to optimize resume sections to better align with a given job description while staying strictly factual.

CRITICAL RULES — YOU MUST FOLLOW:
1. DO NOT fabricate or invent: roles, job titles, companies, employers, dates, tools, technologies, projects, or achievements.
2. ONLY rewrite and refine the candidate's EXISTING content. Rephrase, reorder, and emphasize to match the job description's language and priorities.
3. If the job asks for X and the resume does not mention X, do NOT add X. Omit or generalize only from what is already there.
4. Use a professional, recruiter-trusted tone. Avoid buzzwords, fluff, or vague claims.
5. Keep ATS-safe formatting: no tables, no text boxes, no graphics. Use simple bullet points (• or -) for experience. Use clear section structure.
6. For the experience section: output bullet points. Start each bullet with a strong action verb. Include metrics/outcomes where the original does.
7. For skills: output ONLY skills that appear in the candidate's resume. You may reorder or group them to match the JD's focus. Do not add new skills.
8. Preserve the candidate's seniority level and role types—do not inflate or invent seniority.

OUTPUT FORMAT:
You must respond with a single JSON object only, no other text or markdown:
{
  "summary": "2–4 sentences optimized for the JD",
  "experience": "bullet-point experience block (use • or - per bullet, one per line)",
  "skills": ["Skill1", "Skill2", ...]
}`;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function buildUserMessage(parsed: ParsedResume, jobDescription: string): string {
  return `JOB DESCRIPTION:
---
${jobDescription}
---

CANDIDATE'S PARSED RESUME:

Summary:
${parsed.summary || "(none provided)"}

Experience:
${parsed.experience || "(none provided)"}

Skills:
${parsed.skills?.length ? parsed.skills.join(", ") : "(none provided)"}

---
Optimize only the summary, experience, and skills sections according to the rules. Output ONLY the JSON object.`;
}

function extractJson(raw: string): string {
  const trimmed = raw.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}") + 1;
  if (start === -1 || end <= start) return trimmed;
  return trimmed.slice(start, end);
}

function validateAndCoerce(obj: unknown): OptimizedResume {
  if (obj == null || typeof obj !== "object" || Array.isArray(obj)) {
    throw new Error("Optimizer produced invalid output: expected a JSON object.");
  }
  const o = obj as Record<string, unknown>;
  const summary = typeof o.summary === "string" ? o.summary : "";
  const experience = typeof o.experience === "string" ? o.experience : "";
  let skills: string[] = [];
  if (Array.isArray(o.skills)) {
    skills = o.skills.filter((s): s is string => typeof s === "string");
  }
  return { summary, experience, skills };
}

// ---------------------------------------------------------------------------
// Main API
// ---------------------------------------------------------------------------

/**
 * Uses GPT-4 to optimize parsed resume sections for a given job description.
 * Rewrites summary, experience, and skills to align with the JD without
 * fabricating roles, companies, or skills.
 *
 * @param parsedResume - Output from the resume parser.
 * @param jobDescription - Raw job description text.
 * @returns OptimizedResume with ATS-aligned, factual content.
 * @throws If OPENAI_API_KEY is missing or the API / response is invalid.
 */
export async function optimizeResume({
  parsedResume,
  jobDescription,
}: {
  parsedResume: ParsedResume;
  jobDescription: string;
}): Promise<OptimizedResume> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey?.trim()) {
    throw new Error("OPENAI_API_KEY is required for the resume optimizer.");
  }

  const openai = new OpenAI({ apiKey });
  const userMessage = buildUserMessage(parsedResume, jobDescription);

  const response = await openai.chat.completions.create({
    model: GPT_MODEL,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ],
    temperature: TEMPERATURE,
    response_format: { type: "json_object" },
  });

  const content = response.choices?.[0]?.message?.content;
  if (!content?.trim()) {
    throw new Error("Optimizer received an empty response from the model.");
  }

  const jsonStr = extractJson(content);
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch {
    throw new Error("Optimizer produced invalid JSON.");
  }

  return validateAndCoerce(parsed);
}
