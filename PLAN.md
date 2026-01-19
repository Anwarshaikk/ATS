# ATS Resume Optimizer — Implementation Plan

> **For Cursor / AI:** Treat this as the source of truth for implementation status and next steps.  
> **When you complete work:** (1) Mark the task `[x]` in the plan, (2) Append a dated entry to the **Progress Log** at the bottom.  
> **When starting a session:** Read this file first for context, then pick the next `[ ]` task under **Next up** or **Phase 1**.

---

## 1. Project context

- **Goal:** Upload resume (PDF/DOCX) + paste JD → GPT-4 optimizes (summary, experience, skills) → ATS-safe PDF (LaTeX) and optional .tex.
- **Core path:** `parser` → `optimizer` → `generator` (LaTeX) → `latex-compiler` → API returns `pdfUrl` / `latexUrl`.
- **References:** `docs/AI-Enhanced.md` (design, validation rules), `docs/Key_Finding.md` (ATS research), `docs/WORK_ANALYSIS.md` (done vs left).

---

## 2. Status snapshot (quick reference)

| Layer | Module / File | Status |
|-------|---------------|--------|
| Parser | `src/lib/ats/parser.ts` | ✅ Done |
| Optimizer | `src/lib/ats/optimizer.ts` | ✅ Done |
| Generator | `src/lib/ats/generator.ts` | ✅ Done |
| LaTeX compiler | `src/lib/ats/latex-compiler.ts` | ✅ Done |
| API | `src/app/api/ats/optimize/route.ts` | ✅ Done |
| Results UI | `src/components/ats/ResumeOptimizerResults.tsx` | ✅ Done |
| **Form UI** | `src/components/ats/ResumeOptimizerForm.tsx` | ✅ Done |
| **/ats page** | `src/app/ats/page.tsx` | ✅ Done |
| **File size limit** | In API route | ✅ Done |
| Validator | `src/lib/ats/validator.ts` | ✅ Done |
| DOCX output | Pandoc or docx lib | ❌ Not started |
| Contact/Education | Parser, template, generator | ❌ Not started |

---

## 3. Phased plan (checkboxes)

### Phase 1 — Usable MVP (form + page + limits)

- [x] **1.1** Create `src/app/ats/page.tsx`: layout, title, mount `ResumeOptimizerForm` and `ResumeOptimizerResults`, basic styles.
- [x] **1.2** Create `src/components/ats/ResumeOptimizerForm.tsx`:
  - [x] File input (resume, PDF/DOCX only, accept).
  - [x] Textarea for job description.
  - [x] "Optimize" button; on submit: `FormData` with `resume` + `jobDescription` → `POST /api/ats/optimize`.
  - [x] Loading state while request in flight.
  - [x] On success: pass `pdfUrl` and `latexUrl` to `ResumeOptimizerResults`; on error: show `error` from JSON.
- [ ] **1.3** Add file size limit (e.g. 5MB) in `src/app/api/ats/optimize/route.ts`: reject with 400 and clear message if `file.size > 5 * 1024 * 1024`.
- [x] **1.4** Add navigation to `/ats` from `src/app/page.tsx` (e.g. link or button).
- [x] **1.5** Update `docs/QUICK_START.md` and `docs/README.md`: `/ats` as main entry, no “Select sections”, no “returns markdown”; document `pdfUrl`/`latexUrl` and 5MB limit.

### Phase 2 — Validation and robustness

- [x] **2.1** Create `src/lib/ats/validator.ts` with a small subset of checks, e.g.:
  - [x] ATS: no `\column`/multicolumn in LaTeX string; standard section headings in content.
  - [x] Integrity: no “As an AI”, “As artificial intelligence” (case-insensitive) in optimized text.
  - [x] Export e.g. `validateOptimized(content: OptimizedResume, latex?: string): { valid: boolean; errors: string[] }`.
- [x] **2.2** Call `validateOptimized` in `src/app/api/ats/optimize/route.ts` after `optimizeResume` (and optionally after `generateLaTeXContent`). On `valid: false`, either return `validationErrors` in 200 or 400; decide and document.
- [x] **2.3** (Optional) Show validation warnings in `ResumeOptimizerResults` when API returns `validationErrors`.

### Phase 3 — DOCX and docs

- [ ] **3.1** DOCX generation: choose approach (Pandoc CLI, or `docx` npm), add e.g. `src/lib/ats/docx-generator.ts` and `generateDocx(optimized: OptimizedResume): Buffer`.
- [ ] **3.2** In API route: if DOCX is available, write to `public/resumes/{id}.docx`, add `docxUrl` to response.
- [ ] **3.3** In `ResumeOptimizerResults`: if `docxUrl` present, show “Download DOCX”.
- [ ] **3.4** Update `docs/LATEX_PDF_GENERATION.md` to match current template (only `%PROFILE_SUMMARY%`, `%EXPERIENCE_BLOCK%`, `%TECHNICAL_SKILLS%`) and `compileLatexToPDF` behavior; or add “Current MVP” vs “Planned (contact, education)” sections.

### Phase 4 — Extensions (later)

- [ ] **4.1** Contact / Education: extend parser, optimizer, and template placeholders (`%CONTACT_*%`, `%EDUCATION_BLOCK%`) if product requires.
- [ ] **4.2** “Select sections to optimize”: API + optimizer support a `sections?: ('summary'|'experience'|'skills')[]`; form checkboxes; only optimize selected.
- [ ] **4.3** Session persistence: keep `resume` server-side keyed by session, allow multiple JDs without re-upload (see `docs/AI-Enhanced.md`).
- [ ] **4.4** LaTeX compiler: `isLaTeXAvailable()`, `saveLaTeXFile()`, double pdflatex run, auxiliary file cleanup (see `docs/LATEX_PDF_GENERATION.md`).
- [ ] **4.5** Broader validation rules from `docs/AI-Enhanced.md` and `docs/Key_Finding.md` as needed.

---

## 4. Next up (recommended order)

1. ~~**1.1** — Create `/ats` page.~~ ✅
2. ~~**1.2** — Create `ResumeOptimizerForm` and wire to API + `ResumeOptimizerResults`.~~ ✅
3. ~~**1.3** — 5MB file size limit in API.~~ ✅
4. ~~**1.4** — Link to `/ats` from homepage.~~ ✅
5. ~~**1.5** — Update QUICK_START and README.~~ ✅
6. ~~**2.1** — Create `validator.ts` (ATS + integrity checks); **2.2** — Call in API; **2.3** — (Optional) show in Results.~~ ✅
7. **3.1** — DOCX generation; **3.2** — docxUrl in API; **3.3** — Download DOCX in Results; **3.4** — LATEX_PDF_GENERATION.md.

---

## 5. Key file map

| Purpose | Path |
|---------|------|
| Plan (this file) | `PLAN.md` |
| Work done vs left | `docs/WORK_ANALYSIS.md` |
| Parser | `src/lib/ats/parser.ts` |
| Optimizer | `src/lib/ats/optimizer.ts` |
| LaTeX generator | `src/lib/ats/generator.ts` |
| LaTeX compiler | `src/lib/ats/latex-compiler.ts` |
| LaTeX template | `src/lib/ats/templates/resume_template.tex` |
| Optimize API | `src/app/api/ats/optimize/route.ts` |
| Results component | `src/components/ats/ResumeOptimizerResults.tsx` |
| Form component | `src/components/ats/ResumeOptimizerForm.tsx` (to create) |
| /ats page | `src/app/ats/page.tsx` (to create) |

---

## 6. Progress log

> **Rule:** When you finish a task, add a line here. Format: `YYYY-MM-DD | <phase>.<task> | <one-line description>`.

- `Initial | PLAN.md created; Phase 1–4 and Progress Log defined.`
- `2025-01-14 | 1.1 | Created /ats page (layout, title, Form+Results, basic styles).`
- `2025-01-14 | 1.2 | Created ResumeOptimizerForm (file input, JD textarea, Optimize, loading, API+Results).`
- `2025-01-14 | 1.3 | Added 5MB file size limit in API route (400 + clear message).`
- `2025-01-14 | 1.4 | Added "Open ATS Optimizer" link to /ats from homepage.`
- `2025-01-14 | 1.5 | Updated QUICK_START and README: /ats main entry, pdfUrl/latexUrl, 5MB, no Select sections.`
- `2025-01-14 | 2.1 | Created validator.ts: ATS (no \\column/multicolumn), integrity (no "As an AI" etc), validateOptimized(content, latex?).`
- `2025-01-14 | 2.2 | Call validateOptimized in API after generateLaTeXContent; return validationErrors in 200 when valid: false.`
- `2025-01-14 | 2.3 | ResumeOptimizerResults shows validationErrors in a warning box; Form passes them from API response.`
