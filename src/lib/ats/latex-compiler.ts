import { execSync } from "child_process";
import { existsSync, mkdirSync, writeFileSync } from "fs";
import { join } from "path";

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const RESUMES_DIR = join(process.cwd(), "public", "resumes");
const RESUMES_URL = "/resumes";

export interface CompileResult {
  pdfUrl: string | null;
  texUrl: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function ensureResumesDir(): void {
  if (!existsSync(RESUMES_DIR)) {
    mkdirSync(RESUMES_DIR, { recursive: true });
  }
}

function runPdflatex(outputName: string): boolean {
  try {
    execSync(`pdflatex -interaction=nonstopmode "${outputName}.tex"`, {
      cwd: RESUMES_DIR,
      stdio: "pipe",
      timeout: 60000,
    });
    return existsSync(join(RESUMES_DIR, `${outputName}.pdf`));
  } catch {
    return false;
  }
}

function runTectonic(outputName: string): boolean {
  try {
    execSync(`tectonic -o . "${outputName}.tex"`, {
      cwd: RESUMES_DIR,
      stdio: "pipe",
      timeout: 60000,
    });
    return existsSync(join(RESUMES_DIR, `${outputName}.pdf`));
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Main API
// ---------------------------------------------------------------------------

/**
 * Writes LaTeX to public/resumes/{outputName}.tex, compiles to PDF via
 * pdflatex or tectonic, and returns the public URLs.
 *
 * @param latexContent - Full LaTeX source.
 * @param outputName - Base name for .tex and .pdf (no extension).
 * @returns { pdfUrl: "/resumes/{outputName}.pdf" or null, texUrl: "/resumes/{outputName}.tex" }.
 */
export function compileLatexToPDF(
  latexContent: string,
  outputName: string
): CompileResult {
  ensureResumesDir();

  const base = outputName.replace(/[^a-zA-Z0-9_-]/g, "_");
  const texPath = join(RESUMES_DIR, `${base}.tex`);
  const texUrl = `${RESUMES_URL}/${base}.tex`;

  writeFileSync(texPath, latexContent, "utf-8");

  const pdfOk = runPdflatex(base) || runTectonic(base);
  const pdfUrl = pdfOk ? `${RESUMES_URL}/${base}.pdf` : null;

  return { pdfUrl, texUrl };
}
