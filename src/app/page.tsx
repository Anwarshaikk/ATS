import Link from "next/link";

export default function Home() {
  return (
    <main style={{ padding: "32px 20px", fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ fontSize: "22px", marginBottom: "12px" }}>ATS Resume Optimizer</h1>
      <p style={{ color: "#6b7280", marginBottom: "16px" }}>
        Optimize your resume for Applicant Tracking Systems with AI.
      </p>
      <Link
        href="/ats"
        style={{
          display: "inline-block",
          padding: "10px 18px",
          background: "#2563eb",
          color: "#fff",
          borderRadius: "6px",
          textDecoration: "none",
          fontWeight: 600,
          fontSize: "14px",
        }}
      >
        Open ATS Optimizer
      </Link>
    </main>
  );
}
