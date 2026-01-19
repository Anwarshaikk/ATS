"use client";

import { useState, useRef } from "react";
import { ResumeOptimizerResults } from "./ResumeOptimizerResults";

export interface ResumeOptimizerFormProps {
  onSuccess?: (data: { pdfUrl?: string; latexUrl?: string }) => void;
}

export function ResumeOptimizerForm({ onSuccess }: ResumeOptimizerFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | undefined>(undefined);
  const [latexUrl, setLatexUrl] = useState<string | undefined>(undefined);
  const [validationErrors, setValidationErrors] = useState<string[] | undefined>(undefined);
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setValidationErrors(undefined);
    const form = formRef.current;
    if (!form) return;

    const fd = new FormData(form);
    const resume = fd.get("resume") as File | null;
    const jobDescription = (fd.get("jobDescription") as string) || "";

    if (!resume?.size) {
      setError("Please select a resume file (PDF or DOCX).");
      return;
    }
    if (!jobDescription.trim()) {
      setError("Please paste the job description.");
      return;
    }

    setLoading(true);
    try {
      const body = new FormData();
      body.set("resume", resume);
      body.set("jobDescription", jobDescription);

      const res = await fetch("/api/ats/optimize", {
        method: "POST",
        body,
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json?.error || "Optimization failed.");
        setPdfUrl(undefined);
        setLatexUrl(undefined);
        return;
      }

      const pdf = json.pdfUrl ?? undefined;
      const latex = json.latexUrl ?? undefined;
      setPdfUrl(pdf);
      setLatexUrl(latex);
      onSuccess?.({ pdfUrl: pdf, latexUrl: latex });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Optimization failed.");
      setPdfUrl(undefined);
      setLatexUrl(undefined);
      setValidationErrors(undefined);
    } finally {
      setLoading(false);
    }
  }

  const formWrap = {
    maxWidth: "560px",
    display: "flex",
    flexDirection: "column" as const,
    gap: "16px",
  };
  const label = { fontWeight: 600, fontSize: "14px", color: "#374151" };
  const input = {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    fontSize: "14px",
    boxSizing: "border-box" as const,
  };
  const textarea = {
    ...input,
    minHeight: "140px",
    resize: "vertical" as const,
  };
  const btn = {
    padding: "10px 20px",
    fontSize: "15px",
    fontWeight: 600,
    color: "#fff",
    background: loading ? "#9ca3af" : "#2563eb",
    border: "none",
    borderRadius: "6px",
    cursor: loading ? "not-allowed" : "pointer",
    alignSelf: "flex-start" as const,
  };
  const err = { color: "#dc2626", fontSize: "14px" };

  return (
    <div style={formWrap}>
      <form ref={formRef} onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <div>
          <label style={label}>Resume (PDF or DOCX)</label>
          <input
            type="file"
            name="resume"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            style={{ ...input, padding: "8px" }}
            disabled={loading}
          />
        </div>
        <div>
          <label style={label}>Job description</label>
          <textarea
            name="jobDescription"
            placeholder="Paste the full job posting here…"
            style={textarea}
            disabled={loading}
          />
        </div>
        {error && <p style={err}>{error}</p>}
        <button type="submit" style={btn} disabled={loading}>
          {loading ? "Optimizing…" : "Optimize"}
        </button>
      </form>
      <ResumeOptimizerResults
        pdfUrl={pdfUrl}
        latexUrl={latexUrl}
        validationErrors={validationErrors}
      />
    </div>
  );
}
