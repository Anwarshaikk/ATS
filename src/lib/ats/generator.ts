import { readFileSync } from "fs";
import { join } from "path";

// ---------------------------------------------------------------------------
// LaTeX escaping
// ---------------------------------------------------------------------------

const LATEX_SPECIAL = /[&%$#_{}~^\\]/g;

function escapeLatex(s: string): string {
  return s.replace(LATEX_SPECIAL, (c) => {
    switch (c) {
      case "&": return "\\&";
      case "%": return "\\%";
      case "$": return "\\$";
      case "#": return "\\#";
      case "_": return "\\_";
      case "{": return "\\{";
      case "}": return "\\}";
      case "~": return "\\textasciitilde{}";
      case "^": return "\\^{}";
      case "\\": return "\\textbackslash{}";
      default: return c;
    }
  });
}

/** Converts newlines to LaTeX line breaks. */
function nl2br(s: string): string {
  return s.replace(/\r\n|\r|\n/g, " \\\\\n");
}

// ---------------------------------------------------------------------------
// Template path
// ---------------------------------------------------------------------------

function getTemplatePath(): string {
  return join(process.cwd(), "src", "lib", "ats", "templates", "resume_template.tex");
}

// ---------------------------------------------------------------------------
// Main API
// ---------------------------------------------------------------------------

/**
 * Injects summary, experience, and skills into the LaTeX resume template.
 * Escapes LaTeX special characters and normalizes line breaks for the
 * experience block.
 *
 * @param content - OptimizedResume (summary, experience, skills).
 * @returns Filled LaTeX source string.
 */
export function generateLaTeXContent(content: {
  summary: string;
  experience: string;
  skills: string[];
}): string {
  const templatePath = getTemplatePath();
  let tex = readFileSync(templatePath, "utf-8");

  const summary = escapeLatex((content.summary || "").trim());
  const experience = nl2br(escapeLatex((content.experience || "").trim()));
  const skills = (content.skills || [])
    .filter((s) => typeof s === "string" && s.trim())
    .map((s) => escapeLatex(s.trim()))
    .join(", ");

  tex = tex.replace(/%PROFILE_SUMMARY%/g, summary);
  tex = tex.replace(/%EXPERIENCE_BLOCK%/g, experience);
  tex = tex.replace(/%TECHNICAL_SKILLS%/g, skills);

  return tex;
}
