"use client";

export interface ResumeOptimizerResultsProps {
  pdfUrl?: string;
  latexUrl?: string;
  validationErrors?: string[];
}

const wrap = { display: "flex", flexDirection: "column" as const, gap: "12px" };
const btnRow = { display: "flex", flexWrap: "wrap" as const, gap: "12px" };
const validationBox = {
  padding: "12px 14px",
  fontSize: "14px",
  color: "#92400e",
  background: "#fef3c7",
  border: "1px solid #fcd34d",
  borderRadius: "6px",
};
const validationList = { margin: "6px 0 0 0", paddingLeft: "18px" };
const btnPrimary = {
  display: "inline-flex",
  alignItems: "center",
  padding: "8px 16px",
  fontSize: "14px",
  fontWeight: 500,
  color: "#fff",
  background: "#059669",
  border: "none",
  borderRadius: "6px",
  textDecoration: "none",
  cursor: "pointer",
};
const btnSecondary = {
  ...btnPrimary,
  color: "#374151",
  background: "#fff",
  border: "1px solid #d1d5db",
};

export function ResumeOptimizerResults({
  pdfUrl,
  latexUrl,
  validationErrors,
}: ResumeOptimizerResultsProps) {
  const hasPdf = Boolean(pdfUrl);
  const hasLatex = Boolean(latexUrl);
  const hasValidation = Array.isArray(validationErrors) && validationErrors.length > 0;

  if (!hasPdf && !hasLatex && !hasValidation) {
    return null;
  }

  return (
    <div style={wrap}>
      {hasValidation && (
        <div style={validationBox} role="alert">
          <strong>Validation warnings</strong>
          <ul style={validationList}>
            {validationErrors!.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}
      {(hasPdf || hasLatex) && (
        <div style={btnRow}>
          {hasPdf && (
            <a href={pdfUrl} download="resume.pdf" style={btnPrimary}>
              Download PDF
            </a>
          )}
          {hasLatex && (
            <a href={latexUrl} download="resume.tex" style={btnSecondary}>
              Download LaTeX Source
            </a>
          )}
        </div>
      )}
    </div>
  );
}
