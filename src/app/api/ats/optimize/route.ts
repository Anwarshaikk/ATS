import { NextResponse } from "next/server";
import { extractTextFromFile } from "@/lib/ats/parser";
import { optimizeResume } from "@/lib/ats/optimizer";
import { generateLaTeXContent } from "@/lib/ats/generator";
import { compileLatexToPDF } from "@/lib/ats/latex-compiler";
import { validateOptimized } from "@/lib/ats/validator";
import { randomUUID } from "crypto";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const resume = formData.get("resume") as File | null;
    const rawJd = formData.get("jobDescription");
    const jobDescription = typeof rawJd === "string" ? rawJd : "";

    if (!resume?.size) {
      return NextResponse.json(
        { error: "Missing or empty resume file." },
        { status: 400 }
      );
    }

    const limit = 5 * 1024 * 1024; // 5MB
    if (resume.size > limit) {
      return NextResponse.json(
        { error: "Resume file exceeds 5MB. Please upload a smaller file." },
        { status: 400 }
      );
    }

    if (!jobDescription || !jobDescription.trim()) {
      return NextResponse.json(
        { error: "Missing or empty job description." },
        { status: 400 }
      );
    }

    const parsed = await extractTextFromFile(resume);
    const optimized = await optimizeResume({
      parsedResume: parsed,
      jobDescription: jobDescription.trim(),
    });

    const latex = generateLaTeXContent(optimized);
    const validation = validateOptimized(optimized, latex);
    // On valid: false we still return 200 with pdfUrl/latexUrl and validationErrors
    // so the user can download while being warned. See PLAN.md Phase 2.2.

    const sessionId = randomUUID().replace(/-/g, "").slice(0, 12);
    const { pdfUrl, texUrl } = compileLatexToPDF(latex, sessionId);

    return NextResponse.json({
      pdfUrl: pdfUrl ?? undefined,
      latexUrl: texUrl,
      ...(validation.errors.length > 0 && { validationErrors: validation.errors }),
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Optimization failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
