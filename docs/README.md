# ATS Resume Optimizer

AI-Enhanced Resume Optimization System for Jaithraya

## Overview

The ATS Resume Optimizer is a comprehensive system that optimizes resumes for Applicant Tracking Systems (ATS) while maintaining factual accuracy and recruiter appeal. Built according to the specifications in `AI-Enhanced.md` and `Key_Finding.md`.

## Features

- ✅ **ATS-Compliant Formatting**: Single-column layout, standard sections, no graphics/tables
- ✅ **AI-Powered Optimization**: GPT-4 powered section rewriting with anti-hallucination safeguards
- ✅ **Content Integrity**: Validates that no false information is added
- ✅ **Validation System**: Comprehensive checks for ATS formatting and content accuracy
- ✅ **Dual Format Output**: PDF and DOCX generation (LaTeX/Pandoc in production)

## Architecture

### Core Modules

1. **Parser** (`src/lib/ats/parser.ts`)
   - Extracts structured data from PDF/DOCX resumes
   - Identifies sections (Contact, Summary, Experience, Education, Skills)
   - Preserves factual details (titles, companies, dates)

2. **Optimizer** (`src/lib/ats/optimizer.ts`)
   - Uses GPT-4 to enhance resume sections
   - Strict prompts prevent hallucinations
   - Only optimizes existing content, never adds new facts

3. **Validator** (`src/lib/ats/validator.ts`)
   - ATS formatting compliance checks
   - Content integrity validation
   - Keyword stuffing detection

4. **Generator** (`src/lib/ats/generator.ts`)
   - Creates ATS-friendly markdown/LaTeX
   - Future: PDF and DOCX generation

### API Route

- `POST /api/ats/optimize` — Main optimization endpoint
  - **Accepts:** `resume` (PDF/DOCX, max **5MB**) and `jobDescription` (form fields).
  - **Returns:** `{ pdfUrl?, latexUrl? }` or `{ error }` on 4xx/5xx.

### Frontend Components

- `src/app/ats/page.tsx` - Main page
- `src/components/ats/ResumeOptimizerForm.tsx` - Upload and input form
- `src/components/ats/ResumeOptimizerResults.tsx` - Results display

## Setup

### Prerequisites

- Node.js 18+
- OpenAI API key
- Next.js 14+ (already in Jaithraya)

### Environment Variables

Add to `.env.local`:

```bash
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4-turbo-preview  # Optional, defaults to gpt-4-turbo-preview
```

### Installation

The system is integrated into Jaithraya. No additional installation needed.

### Running

```bash
npm run dev
```

Then navigate to: `http://localhost:3000/ats`

## Usage

1. Navigate to **`/ats`** (main entry).
2. Upload resume (PDF or DOCX only, **max 5MB**).
3. Paste job description.
4. Click **Optimize**.
5. Download **PDF** (`pdfUrl`) or **LaTeX source** (`latexUrl`) from the results.

## Development Status

### Phase 1: MVP (Current)
- ✅ PDF/DOCX parsing (mammoth.js + pdf-parse)
- ✅ AI optimization with GPT-4
- ✅ Frontend UI: `/ats` page, form, results with `pdfUrl` / `latexUrl`
- ✅ API endpoint; **5MB** file size limit
- ✅ LaTeX PDF generation (returns `pdfUrl`, `latexUrl`)

### Phase 2: Production (Future)
- [ ] Validator; DOCX (Pandoc or docx lib)
- [ ] Enhanced error handling; performance (caching, queues)

### Phase 3: Advanced (Future)
- [ ] ATS testing integration
- [ ] Multiple template options
- [ ] Batch processing
- [ ] User accounts and history

## Security & Safety

- ✅ File size limits (5MB max)
- ✅ File type validation
- ✅ Input sanitization (prevents LaTeX/Pandoc injection)
- ✅ Anti-hallucination prompts
- ✅ Content integrity checks

## References

- Design Document: `AI-Enhanced.md`
- Research Findings: `Key_Finding.md`
- Original PDFs: `AI-Enhanced Resume Optimization System Design.pdf`, `Key Findings (Executive Summary).pdf`

## Notes

- ✅ Parser uses proper libraries (mammoth.js for DOCX, pdf-parse for PDF)
- ⏳ Document generation currently returns markdown. Full PDF/DOCX generation requires LaTeX and Pandoc setup.
- All prompts are designed to prevent hallucinations and maintain factual accuracy.
