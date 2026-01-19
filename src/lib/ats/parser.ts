import mammoth from "mammoth";
import pdfParse from "pdf-parse";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ParsedResume {
  summary: string;
  experience: string;
  skills: string[];
}

/** Minimum extractable text length to consider a PDF as text-based (not scanned). */
const SCANNED_PDF_TEXT_THRESHOLD = 50;

/** Section headers (case-insensitive) mapped to our output fields. */
const SECTION_HEADERS: Record<keyof ParsedResume, string[]> = {
  summary: [
    "summary",
    "professional summary",
    "objective",
    "profile",
    "career summary",
    "executive summary",
  ],
  experience: [
    "experience",
    "work experience",
    "employment",
    "professional experience",
    "work history",
    "career history",
    "employment history",
  ],
  skills: [
    "skills",
    "technical skills",
    "core competencies",
    "core skills",
    "key skills",
    "expertise",
    "technical competencies",
    "competencies",
  ],
};

// ---------------------------------------------------------------------------
// File handling
// ---------------------------------------------------------------------------

function getExtension(file: File): string {
  const name = file.name || "";
  const i = name.lastIndexOf(".");
  return i >= 0 ? name.slice(i + 1).toLowerCase() : "";
}

function getRawTextDocx(file: File): Promise<string> {
  return file
    .arrayBuffer()
    .then((arrayBuffer) =>
      mammoth.extractRawText({ arrayBuffer }).then((r) => r.value ?? "")
    );
}

async function getRawTextPdf(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const data = await pdfParse(buffer);
  const text = data?.text ?? "";
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length < SCANNED_PDF_TEXT_THRESHOLD) {
    throw new Error(
      "Scanned or image-only PDFs are not supported. Please upload a PDF with selectable text."
    );
  }
  return text;
}

// ---------------------------------------------------------------------------
// Section parsing
// ---------------------------------------------------------------------------

type SectionKey = keyof ParsedResume;

interface SectionMatch {
  key: SectionKey;
  start: number;
  end: number; // start of content (after header line)
}

function findSectionMatches(text: string): SectionMatch[] {
  const lines = text.split(/\r?\n/);
  const matches: SectionMatch[] = [];
  let offset = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineStart = offset;
    const afterLine = offset + line.length;
    const ch = text[afterLine];
    const contentStart =
      afterLine >= text.length ? text.length : afterLine + (ch === "\r" ? 2 : ch === "\n" ? 1 : 0);
    offset = contentStart;

    const lineLower = line.trim().toLowerCase();
    if (!lineLower) continue;

    for (const [key, headers] of Object.entries(SECTION_HEADERS) as [SectionKey, string[]][]) {
      if (matches.some((m) => m.key === key)) continue;
      for (const header of headers) {
        if (lineLower === header || lineLower === header + ":") {
          matches.push({ key, start: lineStart, end: contentStart });
          break;
        }
      }
    }
  }

  matches.sort((a, b) => a.start - b.start);
  return matches;
}

function extractSectionContent(
  text: string,
  contentStart: number,
  nextSectionStart: number
): string {
  const raw =
    nextSectionStart > contentStart
      ? text.slice(contentStart, nextSectionStart)
      : text.slice(contentStart);
  return raw.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

function parseSkillsBlock(raw: string): string[] {
  const sep = /[\s,;•·|\/]+|(\s+and\s+)/gi;
  const parts = raw.split(sep).map((s) => s.trim()).filter(Boolean);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const p of parts) {
    const n = p.toLowerCase();
    if (n.length > 0 && !seen.has(n)) {
      seen.add(n);
      out.push(p);
    }
  }
  return out;
}

function parseStructuredSections(rawText: string): ParsedResume {
  const result: ParsedResume = {
    summary: "",
    experience: "",
    skills: [],
  };

  const matches = findSectionMatches(rawText);
  if (matches.length === 0) {
    // No clear sections: put all text in experience as fallback; try to infer skills from common patterns
    result.experience = rawText.replace(/\n{3,}/g, "\n\n").trim();
    const skillCandidates = rawText.match(/\b(?:JavaScript|Python|Java|React|Node\.?js|TypeScript|SQL|AWS|Docker|Kubernetes|Agile|Scrum|etc\.?)\b/gi);
    if (skillCandidates) {
      result.skills = [...new Set(skillCandidates.map((s) => s.trim()))];
    }
    return result;
  }

  for (let i = 0; i < matches.length; i++) {
    const { key, end } = matches[i];
    const nextStart = i + 1 < matches.length ? matches[i + 1].start : rawText.length;
    const content = extractSectionContent(rawText, end, nextStart);
    if (key === "skills") {
      result.skills = parseSkillsBlock(content);
    } else if (key === "summary") {
      result.summary = content;
    } else {
      result.experience = content;
    }
  }

  return result;
}

// ---------------------------------------------------------------------------
// Main API
// ---------------------------------------------------------------------------

/**
 * Extracts structured resume sections from an uploaded PDF or DOCX file.
 *
 * - DOCX: parsed with `mammoth`.
 * - PDF: parsed with `pdf-parse`. Scanned/image-only PDFs are rejected.
 *
 * @param file - Uploaded file (PDF or DOCX).
 * @returns ParsedResume with `summary`, `experience`, and `skills`.
 * @throws If file type is not PDF or DOCX, or if PDF appears to be scanned.
 */
export async function extractTextFromFile(file: File): Promise<ParsedResume> {
  const ext = getExtension(file);
  let raw: string;

  if (ext === "docx") {
    raw = await getRawTextDocx(file);
  } else if (ext === "pdf") {
    raw = await getRawTextPdf(file);
  } else {
    throw new Error(
      "Unsupported file type. Please upload a PDF or DOCX file."
    );
  }

  if (!raw || raw.trim().length === 0) {
    throw new Error("No text could be extracted from the uploaded file.");
  }

  return parseStructuredSections(raw);
}
