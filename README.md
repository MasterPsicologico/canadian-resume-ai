# Canadian Resume AI

Personal, browser-based Canadian resume and cover-letter builder.

## Stack
- Next.js 15 / React 19 / TypeScript
- Hosted on Vercel; source on GitHub
- No database, no account system, no external AI/API dependency
- PDF export with jsPDF; DOCX export with docx

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Deploy to Vercel
1. Import `MasterPsicologico/canadian-resume-ai` in Vercel.
2. Select the Next.js framework preset.
3. No environment variables are required for this first release.
4. Deploy. Every push to `main` will trigger a new deployment when Git integration is enabled.

## How it works
All candidate information and job-description analysis are handled in the browser. The app does not transmit or persist the entered profile. Refreshing or closing the page clears the form. PDF and Word documents are created locally and downloaded by the browser.

The keyword coverage indicator is a simple text-match aid, not an ATS score or hiring prediction. It does not validate credentials or infer missing experience. Only enter truthful, verifiable information. The generator does not add fabricated employers, qualifications, licences, achievements, dates, or language levels.

## Canadian resume conventions
The template omits a photo, date of birth, marital status, and other irrelevant personal details. It prioritizes contact information, a concise professional summary, skills relevant to the vacancy, experience, education, and credentials. Review each generated document for accuracy before sending it to an employer.
