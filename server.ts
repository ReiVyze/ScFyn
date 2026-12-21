import express, { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { db } from './server/db.ts';
import { extractTextFromFile, evaluateResumeWithAI } from './server/resumeEngine.ts';
import type { CandidateStatus } from './src/types/index.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Multer in-memory storage for uploaded resumes only (PDF, DOCX, TXT, ZIP)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024, // 25 MB max per file
    files: 20 // up to 20 files per upload batch
  }
});

// -------------------------------------------------------------
// COMPANIES ROUTES (Recruiter Workspace Management)
// -------------------------------------------------------------

app.get('/api/companies', (_req: Request, res: Response) => {
  return res.json(db.getCompanies());
});

app.get('/api/companies/:id', (req: Request, res: Response) => {
  const company = db.getCompany(req.params.id);
  if (!company) {
    return res.status(404).json({ error: 'Company not found' });
  }
  return res.json(company);
});

app.post('/api/companies', (req: Request, res: Response) => {
  const { name, industry, location, website, description, color, logo } = req.body;
  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: 'Company name is required' });
  }
  const newCompany = db.createCompany({
    name: String(name).trim(),
    industry: industry || 'Enterprise',
    location: location || 'Global / Hybrid',
    website: website || '',
    description: description || `Recruiter workspace for ${name}`,
    color: color || '#4f46e5',
    logo: logo || String(name).trim().slice(0, 3).toUpperCase()
  });
  return res.status(201).json(newCompany);
});

app.put('/api/companies/:id', (req: Request, res: Response) => {
  const updated = db.updateCompany(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ error: 'Company not found' });
  }
  return res.json(updated);
});

app.delete('/api/companies/:id', (req: Request, res: Response) => {
  const deleted = db.deleteCompany(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Company not found' });
  }
  return res.json({ success: true, id: req.params.id });
});

// -------------------------------------------------------------
// JOBS & DEPARTMENTS ROUTES
// -------------------------------------------------------------

app.get('/api/jobs', (req: Request, res: Response) => {
  const companyId = req.query.companyId as string | undefined;
  return res.json(db.getJobs(companyId));
});

app.get('/api/jobs/:id', (req: Request, res: Response) => {
  const job = db.getJob(req.params.id);
  if (!job) {
    return res.status(404).json({ error: 'Job profile not found' });
  }
  return res.json(job);
});

app.post('/api/jobs', (req: Request, res: Response) => {
  const { companyId, title, department } = req.body;
  if (!companyId) {
    return res.status(400).json({ error: 'Company ID is required' });
  }
  if (!title || !String(title).trim()) {
    return res.status(400).json({ error: 'Job title is required' });
  }
  const newJob = db.createJob({
    ...req.body,
    companyId,
    title: String(title).trim(),
    department: department || 'General'
  });
  return res.status(201).json(newJob);
});

app.put('/api/jobs/:id', (req: Request, res: Response) => {
  const updated = db.updateJob(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ error: 'Job profile not found' });
  }
  return res.json(updated);
});

app.delete('/api/jobs/:id', (req: Request, res: Response) => {
  const deleted = db.deleteJob(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Job profile not found' });
  }
  return res.json({ success: true, id: req.params.id });
});

// -------------------------------------------------------------
// RESUME UPLOAD, SHORTLISTING & CANDIDATES ROUTES
// -------------------------------------------------------------

app.get('/api/candidates', (req: Request, res: Response) => {
  const companyId = req.query.companyId as string | undefined;
  const candidates = db.getCandidates(companyId, {
    search: req.query.search as string,
    status: req.query.status as string,
    jobId: req.query.jobId as string,
    department: req.query.department as string,
    sortBy: req.query.sortBy as any
  });
  return res.json(candidates);
});

app.get('/api/candidates/:id', (req: Request, res: Response) => {
  const candidate = db.getCandidate(req.params.id);
  if (!candidate) {
    return res.status(404).json({ error: 'Candidate not found' });
  }
  return res.json(candidate);
});

app.post('/api/candidates/upload', upload.array('resumes', 20), async (req: Request, res: Response) => {
  try {
    const { jobId } = req.body;

    if (!jobId) {
      return res.status(400).json({ error: 'Target Department / Job Profile ID is required for shortlisting' });
    }

    const job = db.getJob(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Target Job profile not found' });
    }

    const uploadedFiles = req.files as Express.Multer.File[];
    if (!uploadedFiles || uploadedFiles.length === 0) {
      return res.status(400).json({ error: 'No resume files received. Upload PDF, DOCX, TXT, or ZIP files.' });
    }

    const allFiles: { name: string; type: string; text?: string; buffer: Buffer }[] = [];
    for (const f of uploadedFiles) {
      const ext = f.originalname.split('.').pop()?.toLowerCase() || '';
      if (!['pdf', 'docx', 'txt', 'zip'].includes(ext)) {
        continue;
      }
      const extracted = await extractTextFromFile(f);
      allFiles.push(...extracted);
    }

    if (allFiles.length === 0) {
      return res.status(400).json({ error: 'No valid resume files (.pdf, .docx, .txt, .zip) found in upload' });
    }

    const evaluatedCandidates = [];
    for (const file of allFiles) {
      const evaluation = await evaluateResumeWithAI(
        file.text || '',
        file.name,
        file.type,
        job
      );

      const savedCandidate = db.addCandidate({
        ...evaluation,
        companyId: job.companyId,
        jobId: job.id,
        jobTitle: job.title,
        department: job.department
      });

      evaluatedCandidates.push(savedCandidate);
    }

    return res.status(201).json({
      success: true,
      count: evaluatedCandidates.length,
      candidates: evaluatedCandidates
    });
  } catch (err: any) {
    console.error('Resume upload and evaluation error:', err);
    return res.status(500).json({ error: 'Failed to process and analyze resumes: ' + (err.message || 'Server error') });
  }
});

app.patch('/api/candidates/:id/status', (req: Request, res: Response) => {
  const { status, recruiterNotes } = req.body;
  const updated = db.updateCandidateStatus(req.params.id, status as CandidateStatus, recruiterNotes);
  if (!updated) {
    return res.status(404).json({ error: 'Candidate not found' });
  }
  return res.json(updated);
});

app.delete('/api/candidates/:id', (req: Request, res: Response) => {
  const deleted = db.deleteCandidate(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Candidate not found' });
  }
  return res.json({ success: true });
});

// -------------------------------------------------------------
// STATS & RESET
// -------------------------------------------------------------

app.get('/api/stats', (req: Request, res: Response) => {
  const companyId = req.query.companyId as string | undefined;
  return res.json(db.getStats(companyId));
});

app.post('/api/reset-data', (_req: Request, res: Response) => {
  db.reset();
  return res.json({ success: true, message: 'Workspace reset to default state' });
});

// -------------------------------------------------------------
// DEV / PROD SERVER SETUP (VITE MIDDLEWARE)
// -------------------------------------------------------------

async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {}
      },
      appType: 'spa'
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.resolve(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ScFyn Recruiter Resume Shortlisting System running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
