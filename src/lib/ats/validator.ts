import type { OptimizedResume } from "./optimizer";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/** Phrases that indicate AI self-disclosure (content-integrity check). */
const INTEGRITY_PATTERNS = [
  /as an ai\b/i,
  /as artificial intelligence\b/i,
  /as a language model\b/i,
  /as an? llm\b/i,
];

/** LaTeX that hurts ATS parsing: multicolumn / multi-column layout. */
const ATS_LATEX_FORBIDDEN = [
  /\\column\b/,
  /\\multicolumn\b/,
  /\\begin\s*\{\s*multicols?\s*\}/i,
  /\\begin\s*\{\s*multicol\s*\}/i,
];

/**
 * Validates optimized resume content and optional LaTeX for ATS safety and
 * content integrity (e.g. no AI self-disclosure).
 *
 * @param content - OptimizedResume (summary, experience, skills).
 * @param latex - Optional full LaTeX string to check for \column, \multicolumn, etc.
 * @returns { valid: true } or { valid: false, errors: string[] }.
 */
export function validateOptimized(
  content: OptimizedResume,
  latex?: string
): ValidationResult {
  const errors: string[] = [];

  // --- Integrity: no AI self-disclosure in optimized text ---
  const combined =
    [content.summary || "", content.experience || "", (content.skills || []).join(" ")].join(" ");
  for (const re of INTEGRITY_PATTERNS) {
    if (re.test(combined)) {
      errors.push("Content contains AI self-disclosure; please remove phrases like 'As an AI' or 'As a language model'.");
      break;
    }
  }

  // --- ATS: no multicolumn in LaTeX ---
  if (latex != null && typeof latex === "string") {
    for (const re of ATS_LATEX_FORBIDDEN) {
      if (re.test(latex)) {
        errors.push("LaTeX uses multicolumn/column layout, which can harm ATS parsing; use single-column only.");
        break;
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
