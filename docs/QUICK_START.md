# ATS Resume Optimizer - Quick Start

## Setup (5 minutes)

1. **Add OpenAI API Key** to `.env.local`:
   ```bash
   OPENAI_API_KEY=sk-your-key-here
   OPENAI_MODEL=gpt-4-turbo-preview  # Optional
   ```

2. **Start the dev server**:
   ```bash
   npm run dev
   ```

3. **Navigate to the ATS page**:
   ```
   http://localhost:3000/ats
   ```

## Usage

1. **Upload Resume**: PDF or DOCX only, **max 5MB**.
2. **Paste Job Description**: Full job posting text.
3. **Click Optimize**: Wait 30–60 seconds.
4. **Download**: Use **Download PDF** (`pdfUrl`) or **Download LaTeX Source** (`latexUrl`) from the results.

## What It Does

✅ **Optimizes** your resume sections to match job description keywords  
✅ **Maintains** all factual details (titles, companies, dates) unchanged  
✅ **Outputs** ATS-friendly **PDF** and **LaTeX source** (`pdfUrl`, `latexUrl`)  
✅ **Prevents** AI hallucinations (never adds false information)  

## Current Status

### ✅ Working (MVP)
- Resume upload and parsing (mammoth.js + pdf-parse)
- AI optimization with GPT-4
- LaTeX PDF generation
- **5MB** file size limit; `/ats` as main entry
- API returns `pdfUrl` and `latexUrl`

### 🔮 Future
- DOCX generation (Pandoc or docx lib)
- Validator; “Select sections”; Contact/Education

## File Structure

```
src/
├── app/
│   ├── api/ats/optimize/route.ts  # API endpoint
│   └── ats/page.tsx               # Main page
├── components/ats/
│   ├── ResumeOptimizerForm.tsx    # Upload form
│   └── ResumeOptimizerResults.tsx # Results display
├── lib/ats/
│   ├── parser.ts                  # Resume parsing
│   ├── optimizer.ts               # AI optimization
│   ├── validator.ts               # Validation
│   └── generator.ts               # Document generation
└── types/ats.ts                   # TypeScript types
```

## Testing

Use a sample resume and job description:

1. Create a simple resume with:
   - Contact info (name, email, phone)
   - Summary/Profile
   - Work Experience (2-3 jobs with bullets)
   - Education
   - Skills

2. Use a real job posting text

3. Test the full flow end-to-end

## Troubleshooting

**"Failed to parse resume"**
- Ensure file is PDF or DOCX (not scanned image)
- Check file size < 5MB
- Try a simpler resume format

**"Failed to optimize resume"**
- Check OpenAI API key is set
- Verify API key has credits
- Check API rate limits

**"Validation errors"**
- Review error messages
- Some warnings are acceptable
- Errors indicate content integrity issues

## Next Steps

1. Test with real resumes
2. Integrate proper PDF parsing (pdf-parse or similar)
3. Integrate DOCX parsing (mammoth.js or similar)
4. Add LaTeX PDF generation
5. Add Pandoc DOCX generation

## Support

Refer to:
- `AI-Enhanced.md` for system design
- `Key_Finding.md` for ATS research
- `README.md` for detailed documentation
