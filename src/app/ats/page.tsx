import { ResumeOptimizerForm } from "@/components/ats/ResumeOptimizerForm";

const pageWrap = {
  maxWidth: "720px",
  margin: "0 auto",
  padding: "32px 20px",
  fontFamily: "system-ui, -apple-system, sans-serif",
};
const title = { fontSize: "24px", fontWeight: 700, color: "#111827", marginBottom: "8px" };
const subtitle = { fontSize: "14px", color: "#6b7280", marginBottom: "24px" };

export default function AtsPage() {
  return (
    <main style={pageWrap}>
      <h1 style={title}>ATS Resume Optimizer</h1>
      <p style={subtitle}>
        Upload your resume (PDF or DOCX) and paste the job description to get an ATS-optimized PDF and LaTeX source.
      </p>
      <ResumeOptimizerForm />
    </main>
  );
}
