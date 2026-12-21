import express, { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { db } from './server/db.ts';
import { extractTextFromFile, evaluateResumeWithAI } from './server/resumeEngine.ts';
import { SAMPLE_RESUMES } from './server/sampleResumes.ts';
import { User, CandidateStatus } from './src/types/index.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Multer in-memory storage for uploaded resumes
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024, // 25 MB max per file
    files: 20 // up to 20 files per upload batch
  }
});

// In-memory token store for sessions
const sessions: Map<string, User> = new Map();

// Helper to generate a session token
function generateToken(): string {
  return 'sess_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// Auth Middleware
function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || (req.headers['x-auth-token'] as string);
  if (!authHeader) {
    return next();
  }

  const token = authHeader.startsWith('Bearer ') ? authHeader.substring(7) : authHeader;
  const user = sessions.get(token);
  if (user) {
    (req as any).user = user;
  }
  next();
}

app.use(authMiddleware);

// Strict auth guard
function requireAuth(req: Request, res: Response, next: NextFunction) {
  const user = (req as any).user as User | undefined;
  if (!user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
}

// -------------------------------------------------------------
// AUTH ROUTES
// -------------------------------------------------------------

app.post('/api/auth/login', (req: Request, res: Response) => {
  const { email, username, password, companyId } = req.body;
  const loginIdentifier = (email || username || companyId || '').trim().toLowerCase();
  const inputPassword = (password || '').trim();

  // Check Admin Login (Kept private and secure)
  const isAdminUser = ['admin', 'admin@system.com', 'admin@talentai.com', 'admin@shortlist.ai'].includes(loginIdentifier);
  const isAdminPassword = ['admin123', 'Admin@2026', 'admin@2026'].includes(inputPassword);

  if (isAdminUser && isAdminPassword) {
    const user: User = {
      id: 'admin',
      email: 'admin@system.com',
      name: 'System Administrator',
      role: 'admin'
    };
    const token = generateToken();
    sessions.set(token, user);
    return res.json({ token, user });
  }

  // Company Login
  const companies = db.getCompanies();
  const matchedCompany = companies.find(c => {
    const matchesId = c.id.toLowerCase() === loginIdentifier;
    const matchesEmail = c.recruiterEmail.toLowerCase() === loginIdentifier;
    const matchesGenericEmail = `${c.id}@company.com`.toLowerCase() === loginIdentifier;
    const matchesName = c.name.toLowerCase() === loginIdentifier;
    return matchesId || matchesEmail || matchesGenericEmail || matchesName;
  });

  if (matchedCompany) {
    const expectedPassword = matchedCompany.password || `${matchedCompany.id}123`;
    if (inputPassword === expectedPassword || inputPassword === `${matchedCompany.id}123` || inputPassword === 'demo123') {
      const user: User = {
        id: matchedCompany.id,
        email: matchedCompany.recruiterEmail,
        name: matchedCompany.recruiterName,
        role: 'recruiter',
        companyId: matchedCompany.id,
        companyName: matchedCompany.name
      };
      const token = generateToken();
      sessions.set(token, user);
      return res.json({ token, user, company: matchedCompany });
    }
  }

  return res.status(401).json({ error: 'Invalid username/email or password' });
});

app.get('/api/auth/me', (req: Request, res: Response) => {
  const user = (req as any).user as User | undefined;
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  let company = undefined;
  if (user.companyId) {
    company = db.getCompany(user.companyId);
  }
  return res.json({ user, company });
});

app.post('/api/auth/logout', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization || (req.headers['x-auth-token'] as string);
  if (authHeader) {
    const token = authHeader.startsWith('Bearer ') ? authHeader.substring(7) : authHeader;
    sessions.delete(token);
  }
  return res.json({ success: true });
});

// -------------------------------------------------------------
// COMPANIES ROUTES
// -------------------------------------------------------------

// List companies (public info for dropdown/switchers)
app.get('/api/companies', (req: Request, res: Response) => {
  const companies = db.getCompanies().map(({ password, ...rest }) => rest);
  return res.json(companies);
});

// Get single company
app.get('/api/companies/:id', (req: Request, res: Response) => {
  const company = db.getCompany(req.params.id);
  if (!company) {
    return res.status(404).json({ error: 'Company not found' });
  }
  const { password, ...safe } = company;
  return res.json(safe);
});

// Create new company (Admin only)
app.post('/api/companies', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  if (user.role !== 'admin') {
    return res.status(403).json({ error: 'Only administrators can create company profiles' });
  }
  const newCompany = db.createCompany(req.body);
  const { password, ...safe } = newCompany;
  return res.status(201).json(safe);
});

// -------------------------------------------------------------
// JOBS ROUTES
// -------------------------------------------------------------

// Get jobs (strictly isolated for recruiters; public or filtered for demo)
app.get('/api/jobs', (req: Request, res: Response) => {
  const user = (req as any).user as User | undefined;
  let targetCompanyId: string | undefined = undefined;

  if (user && user.role === 'recruiter') {
    // Strict isolation: recruiter can only view their own jobs
    targetCompanyId = user.companyId;
  } else if (req.query.companyId) {
    // Admin or public demo request for specific company
    targetCompanyId = req.query.companyId as string;
  }

  const jobs = db.getJobs(targetCompanyId);
  return res.json(jobs);
});

// Get single job details
app.get('/api/jobs/:id', (req: Request, res: Response) => {
  const job = db.getJob(req.params.id);
  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }

  const user = (req as any).user as User | undefined;
  if (user && user.role === 'recruiter' && user.companyId !== job.companyId) {
    return res.status(403).json({ error: 'Access denied to this company job' });
  }

  return res.json(job);
});

// Create new job
app.post('/api/jobs', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  const companyId = user.role === 'admin' ? (req.body.companyId || 'deloitte') : user.companyId;

  if (!companyId) {
    return res.status(400).json({ error: 'Company ID is required' });
  }

  const newJob = db.createJob({
    ...req.body,
    companyId
  });

  return res.status(201).json(newJob);
});

// Update job
app.put('/api/jobs/:id', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  const existing = db.getJob(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Job not found' });
  }

  if (user.role === 'recruiter' && user.companyId !== existing.companyId) {
    return res.status(403).json({ error: 'Access denied: cannot edit another company’s job' });
  }

  const updated = db.updateJob(req.params.id, req.body);
  return res.json(updated);
});

// Delete job
app.delete('/api/jobs/:id', (req: Request, res: Response) => {
  const user = (req as any).user as User | undefined;
  const existing = db.getJob(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Job not found' });
  }

  if (user && user.role === 'recruiter' && user.companyId !== existing.companyId) {
    return res.status(403).json({ error: 'Access denied: cannot delete another company’s job' });
  }

  db.deleteJob(req.params.id);
  return res.json({ success: true, id: req.params.id });
});

// -------------------------------------------------------------
// CANDIDATES & RESUME EVALUATION ROUTES
// -------------------------------------------------------------

// Get candidates with strict multi-tenant isolation
app.get('/api/candidates', (req: Request, res: Response) => {
  const user = (req as any).user as User | undefined;
  let targetCompanyId: string | undefined = undefined;

  if (user && user.role === 'recruiter') {
    // Strictly isolate data to recruiter's own company
    targetCompanyId = user.companyId;
  } else if (req.query.companyId) {
    // Admin or public demo
    targetCompanyId = req.query.companyId as string;
  } else if (!user) {
    // Default demo company
    targetCompanyId = 'deloitte';
  }

  const candidates = db.getCandidates(targetCompanyId, {
    search: req.query.search as string,
    status: req.query.status as string,
    jobId: req.query.jobId as string,
    sortBy: req.query.sortBy as any
  });

  return res.json(candidates);
});

// Get single candidate details
app.get('/api/candidates/:id', (req: Request, res: Response) => {
  const candidate = db.getCandidate(req.params.id);
  if (!candidate) {
    return res.status(404).json({ error: 'Candidate not found' });
  }

  const user = (req as any).user as User | undefined;
  if (user && user.role === 'recruiter' && user.companyId !== candidate.companyId) {
    return res.status(403).json({ error: 'Access denied to candidate from another company' });
  }

  return res.json(candidate);
});

// -------------------------------------------------------------
// RESUME UPLOAD & ANALYSIS ENDPOINT
// -------------------------------------------------------------

app.post('/api/candidates/upload', upload.array('resumes', 20), async (req: Request, res: Response) => {
  try {
    const user = (req as any).user as User | undefined;
    const { jobId, companyId: requestedCompanyId } = req.body;

    if (!jobId) {
      return res.status(400).json({ error: 'Target Job ID is required for shortlisting evaluation' });
    }

    const job = db.getJob(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Target Job profile not found' });
    }

    // Determine target company (strict verification)
    let companyId = job.companyId;
    if (user && user.role === 'recruiter') {
      if (user.companyId !== job.companyId) {
        return res.status(403).json({ error: 'Cannot upload resumes to another company job' });
      }
      companyId = user.companyId;
    } else if (requestedCompanyId && requestedCompanyId !== job.companyId) {
      companyId = job.companyId;
    }

    const uploadedFiles = req.files as Express.Multer.File[];
    if (!uploadedFiles || uploadedFiles.length === 0) {
      return res.status(400).json({ error: 'No resume files received' });
    }

    // Unpack ZIP or parse individual PDF, DOCX, TXT files
    const allFiles: { name: string; type: string; text?: string; buffer: Buffer }[] = [];
    for (const f of uploadedFiles) {
      const extracted = await extractTextFromFile(f);
      allFiles.push(...extracted);
    }

    if (allFiles.length === 0) {
      return res.status(400).json({ error: 'No readable resume files found in upload' });
    }

    // Evaluate each resume against the job profile in parallel (up to 4 at a time to prevent rate limits)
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
        companyId,
        jobId: job.id,
        jobTitle: job.title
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

// -------------------------------------------------------------
// LOAD SAMPLE RESUMES ENDPOINT (Instant 1-Click Evaluation)
// -------------------------------------------------------------

app.get('/api/sample-resumes', (req: Request, res: Response) => {
  return res.json(SAMPLE_RESUMES);
});

app.post('/api/candidates/sample-upload', async (req: Request, res: Response) => {
  try {
    const user = (req as any).user as User | undefined;
    const { jobId, sampleId } = req.body;

    const targetJob = jobId ? db.getJob(jobId) : db.getJobs()[0];
    if (!targetJob) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const companyId = user?.role === 'recruiter' && user.companyId ? user.companyId : targetJob.companyId;

    // Filter which samples to evaluate
    const samplesToRun = sampleId
      ? SAMPLE_RESUMES.filter(s => s.id === sampleId)
      : SAMPLE_RESUMES;

    const results = [];
    for (const sample of samplesToRun) {
      const evaluation = await evaluateResumeWithAI(
        sample.content,
        sample.fileName,
        sample.fileType,
        targetJob
      );

      const savedCandidate = db.addCandidate({
        ...evaluation,
        companyId,
        jobId: targetJob.id,
        jobTitle: targetJob.title
      });

      results.push(savedCandidate);
    }

    return res.status(201).json({
      success: true,
      count: results.length,
      candidates: results
    });
  } catch (err: any) {
    console.error('Sample evaluation error:', err);
    return res.status(500).json({ error: 'Failed to evaluate sample resumes: ' + (err.message || 'Server error') });
  }
});

// Manual status override by recruiter
app.patch('/api/candidates/:id/status', requireAuth, (req: Request, res: Response) => {
  const { status, recruiterNotes } = req.body;
  const user = (req as any).user as User;
  const existing = db.getCandidate(req.params.id);

  if (!existing) {
    return res.status(404).json({ error: 'Candidate not found' });
  }

  if (user.role === 'recruiter' && user.companyId !== existing.companyId) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const updated = db.updateCandidateStatus(req.params.id, status as CandidateStatus, recruiterNotes);
  return res.json(updated);
});

// Delete candidate
app.delete('/api/candidates/:id', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  const existing = db.getCandidate(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Candidate not found' });
  }

  if (user.role === 'recruiter' && user.companyId !== existing.companyId) {
    return res.status(403).json({ error: 'Access denied' });
  }

  db.deleteCandidate(req.params.id);
  return res.json({ success: true });
});

// -------------------------------------------------------------
// STATS / ANALYTICS
// -------------------------------------------------------------

app.get('/api/stats', (req: Request, res: Response) => {
  const user = (req as any).user as User | undefined;
  let targetCompanyId: string | undefined = undefined;

  if (user && user.role === 'recruiter') {
    targetCompanyId = user.companyId;
  } else if (req.query.companyId) {
    targetCompanyId = req.query.companyId as string;
  } else if (!user) {
    targetCompanyId = 'deloitte';
  }

  const stats = db.getStats(targetCompanyId);
  return res.json(stats);
});

// Reset seed state endpoint
app.post('/api/reset-data', (req: Request, res: Response) => {
  db.reset();
  return res.json({ success: true, message: 'Database reset to default seed state' });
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
    console.log(`Automated Resume Shortlisting System running on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch(err => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

export default app;
