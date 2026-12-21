import { GoogleGenAI, Type } from '@google/genai';
import mammoth from 'mammoth';
import JSZip from 'jszip';
import * as pdfParseModule from 'pdf-parse';
const pdfParse: any = (pdfParseModule as any).default || pdfParseModule;
import type { Candidate, CandidateStatus, JobProfile } from '../src/types/index.ts';

const apiKey = process.env.GEMINI_API_KEY || '';
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export interface ExtractedFile {
  name: string;
  type: string;
  buffer: Buffer;
  text?: string;
}

/**
 * Extract plain text from PDF, DOCX, TXT or ZIP files.
 */
export async function extractTextFromFile(file: { originalname: string; mimetype: string; buffer: Buffer }): Promise<ExtractedFile[]> {
  const ext = file.originalname.split('.').pop()?.toLowerCase() || '';
  const files: ExtractedFile[] = [];

  if (ext === 'zip' || file.mimetype === 'application/zip' || file.mimetype === 'application/x-zip-compressed') {
    try {
      const zip = await JSZip.loadAsync(file.buffer);
      const zipEntries = Object.keys(zip.files);

      for (const entryName of zipEntries) {
        const zipEntry = zip.files[entryName];
        if (zipEntry.dir || entryName.startsWith('__MACOSX/') || entryName.startsWith('.')) {
          continue;
        }

        const entryExt = entryName.split('.').pop()?.toLowerCase();
        if (['pdf', 'docx', 'txt'].includes(entryExt || '')) {
          const entryBuffer = await zipEntry.async('nodebuffer');
          let text = '';
          if (entryExt === 'txt') {
            text = entryBuffer.toString('utf-8');
          } else if (entryExt === 'docx') {
            const mammothRes = await mammoth.extractRawText({ buffer: entryBuffer });
            text = mammothRes.value;
          } else if (entryExt === 'pdf') {
            try {
              const pdfData = await pdfParse(entryBuffer);
              text = pdfData.text;
            } catch (err) {
              console.warn(`Could not parse inner PDF ${entryName}:`, err);
            }
          }

          files.push({
            name: entryName.split('/').pop() || entryName,
            type: entryExt === 'pdf' ? 'application/pdf' : entryExt === 'docx' ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'text/plain',
            buffer: entryBuffer,
            text
          });
        }
      }
      return files;
    } catch (err) {
      console.error('Error extracting ZIP archive:', err);
    }
  }

  let text = '';
  if (ext === 'txt' || file.mimetype.includes('text/plain')) {
    text = file.buffer.toString('utf-8');
  } else if (ext === 'docx' || file.mimetype.includes('wordprocessingml')) {
    try {
      const res = await mammoth.extractRawText({ buffer: file.buffer });
      text = res.value;
    } catch (err) {
      console.error('Mammoth docx parse error:', err);
      text = file.buffer.toString('utf-8');
    }
  } else if (ext === 'pdf' || file.mimetype.includes('pdf')) {
    try {
      const pdfData = await pdfParse(file.buffer);
      text = pdfData.text;
    } catch (err) {
      console.error('pdf-parse error:', err);
      text = file.buffer.toString('latin1').replace(/[^\x20-\x7E\n]/g, ' ');
    }
  } else {
    text = file.buffer.toString('utf-8');
  }

  files.push({
    name: file.originalname,
    type: file.mimetype,
    buffer: file.buffer,
    text
  });

  return files;
}

// -------------------------------------------------------------
// MULTI-DEPARTMENT SKILL SYNONYM & DOMAIN TAXONOMY
// -------------------------------------------------------------

const SKILL_ALIASES: Record<string, string[]> = {
  // Tech / Engineering
  'data structures & algorithms (dsa)': ['dsa', 'data structures', 'algorithms', 'data structures and algorithms', 'problem solving'],
  'dsa': ['dsa', 'data structures', 'algorithms', 'data structures and algorithms'],
  'object-oriented programming (oop)': ['oop', 'object oriented', 'object-oriented', 'encapsulation', 'polymorphism'],
  'oop': ['oop', 'object oriented', 'object-oriented'],
  'javascript': ['javascript', 'js', 'ecmascript', 'es6'],
  'typescript': ['typescript', 'ts'],
  'python': ['python', 'py'],
  'postgresql': ['postgresql', 'postgres', 'psql'],
  'sql': ['sql', 'mysql', 'postgresql', 'postgres', 'oracle', 'sqlite', 'rdbms', 'tsql', 'pl/sql'],
  'spring boot': ['spring boot', 'springboot', 'spring framework', 'spring mvc'],
  'rest apis': ['rest', 'rest api', 'rest apis', 'restful', 'restful apis'],
  'kubernetes': ['kubernetes', 'k8s'],
  'docker': ['docker', 'containerization', 'containers'],
  'aws': ['aws', 'amazon web services', 'ec2', 's3', 'lambda'],
  'microsoft azure': ['azure', 'microsoft azure'],
  'google cloud (gcp)': ['gcp', 'google cloud', 'google cloud platform'],
  'node.js': ['node.js', 'nodejs', 'node js'],
  'react': ['react', 'reactjs', 'react.js'],
  'next.js': ['next.js', 'nextjs'],
  'ci/cd pipelines': ['ci/cd', 'cicd', 'continuous integration', 'continuous deployment', 'github actions', 'jenkins'],
  'git': ['git', 'github', 'gitlab', 'bitbucket', 'version control'],
  'c++': ['c++', 'cpp'],
  'c#': ['c#', 'csharp'],
  '.net core': ['.net', '.net core', 'dotnet', 'asp.net'],
  'apache kafka': ['kafka', 'apache kafka'],
  'multithreading & concurrency': ['multithreading', 'concurrency', 'async', 'parallel processing'],

  // Data & AI
  'machine learning': ['machine learning', 'ml', 'supervised learning', 'unsupervised learning'],
  'deep learning': ['deep learning', 'neural networks', 'cnn', 'rnn', 'transformers'],
  'natural language processing (nlp)': ['nlp', 'natural language processing', 'text mining'],
  'large language models (llms)': ['llm', 'llms', 'large language models', 'gpt', 'gemini', 'rag'],
  'power bi': ['power bi', 'powerbi'],
  'etl pipelines': ['etl', 'elt', 'data pipeline', 'data pipelines'],

  // Human Resources
  'talent acquisition': ['talent acquisition', 'recruiting', 'recruitment', 'sourcing', 'headhunting', 'end-to-end recruiting'],
  'full-cycle recruiting': ['full-cycle recruiting', 'full cycle recruiting', 'end-to-end recruiting', 'recruitment lifecycle'],
  'hris': ['hris', 'human resource information system', 'workday', 'bamboohr', 'adp', 'sap successfactors', 'darwinbox'],
  'applicant tracking systems (ats)': ['ats', 'applicant tracking', 'greenhouse', 'lever', 'icims', 'taleo'],
  'employee relations': ['employee relations', 'grievance', 'conflict resolution', 'employee engagement', 'retention'],
  'onboarding': ['onboarding', 'induction', 'new hire orientation', 'offboarding'],
  'performance management': ['performance management', 'appraisal', 'performance review', 'kpi', 'okr'],
  'compensation & benefits': ['compensation', 'benefits', 'comp & ben', 'payroll', 'salary benchmarking'],
  'labor law compliance': ['labor law', 'labour law', 'employment law', 'hr compliance', 'eeoc', 'fmla', 'posh'],
  'shrm-cp': ['shrm', 'shrm-cp', 'shrm-scp'],
  'learning & development': ['learning & development', 'l&d', 'training and development', 'employee training'],
  'diversity & inclusion': ['diversity', 'dei', 'd&i', 'inclusion', 'belonging'],

  // Finance & Accounting
  'fp&a': ['fp&a', 'financial planning', 'financial planning and analysis', 'budgeting', 'forecasting'],
  'financial modeling': ['financial modeling', 'financial models', 'dcf', 'valuation'],
  'gaap': ['gaap', 'us gaap', 'generally accepted accounting principles'],
  'ifrs': ['ifrs', 'international financial reporting standards'],
  'auditing': ['audit', 'auditing', 'internal audit', 'external audit', 'sox'],
  'budgeting & forecasting': ['budgeting', 'forecasting', 'variance analysis', 'p&l'],

  // Marketing & Growth
  'seo / sem': ['seo', 'sem', 'search engine optimization', 'search engine marketing'],
  'google analytics': ['google analytics', 'ga4', 'web analytics'],
  'paid media (ppc)': ['ppc', 'paid media', 'google ads', 'meta ads', 'paid search', 'paid social'],
  'crm': ['crm', 'salesforce', 'hubspot', 'zoho crm'],
  'content strategy': ['content strategy', 'content marketing', 'editorial'],

  // Product & Operations
  'agile / scrum': ['agile', 'scrum', 'kanban', 'sprint planning'],
  'product management': ['product management', 'product manager', 'product roadmap', 'prd'],
  'roadmapping': ['roadmap', 'roadmapping', 'product strategy'],
  'stakeholder management': ['stakeholder management', 'cross-functional', 'executive communication'],
  'okrs': ['okr', 'okrs', 'kpis']
};

function containsSkill(text: string, skill: string): boolean {
  const lowerSkill = skill.toLowerCase().trim();
  const normText = text.toLowerCase();

  // Special handling for Java vs JavaScript
  if (lowerSkill === 'java') {
    const hasJava = /(?:^|[\s,;.(/])java(?:\s+(?:8|11|17|21|ee|se|core|spring))?(?:[\s,;.)/]|$)/i.test(normText);
    return hasJava;
  }

  const aliases = SKILL_ALIASES[lowerSkill] || [lowerSkill];
  return aliases.some(alias => {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Allow punctuation boundaries for terms like c++, c#, .net
    if (/[+#.]/.test(alias)) {
      const reg = new RegExp(`(?:^|[\\s,;.(/])${escaped}(?:[\\s,;.)/]|$)`, 'i');
      return reg.test(normText);
    }
    const reg = new RegExp(`\\b${escaped}\\b`, 'i');
    return reg.test(normText);
  });
}

type DomainType =
  | 'Software Engineering'
  | 'Human Resources'
  | 'Data & Analytics'
  | 'Finance & Accounting'
  | 'Marketing & Growth'
  | 'Product & Operations'
  | 'General';

const DOMAIN_SIGNALS: Record<Exclude<DomainType, 'General'>, string[]> = {
  'Software Engineering': [
    'software engineer', 'software developer', 'full stack', 'backend', 'frontend',
    'java', 'python', 'typescript', 'javascript', 'react', 'node.js', 'spring boot',
    'c++', 'c#', '.net', 'microservices', 'docker', 'kubernetes', 'git', 'rest api',
    'data structures', 'algorithms', 'devops', 'ci/cd', 'b.tech', 'computer science'
  ],
  'Human Resources': [
    'human resources', 'hr ', 'hris', 'talent acquisition', 'recruiter', 'recruiting',
    'employee relations', 'onboarding', 'offboarding', 'payroll', 'workday', 'bamboohr',
    'shrm', 'phr', 'compensation', 'benefits', 'labor law', 'employment law',
    'performance management', 'applicant tracking', 'ats', 'people operations', 'hr generalist'
  ],
  'Data & Analytics': [
    'data analyst', 'data scientist', 'machine learning', 'deep learning', 'pytorch',
    'tensorflow', 'power bi', 'tableau', 'pandas', 'numpy', 'scikit-learn',
    'statistics', 'etl', 'data modeling', 'snowflake', 'nlp', 'llm'
  ],
  'Finance & Accounting': [
    'financial analyst', 'accountant', 'accounting', 'gaap', 'ifrs', 'fp&a',
    'financial modeling', 'auditing', 'audit', 'balance sheet', 'income statement',
    'cpa', 'cfa', 'chartered accountant', 'quickbooks', 'sap fico', 'tax compliance',
    'accounts payable', 'variance analysis'
  ],
  'Marketing & Growth': [
    'marketing', 'seo', 'sem', 'ppc', 'google analytics', 'ga4', 'hubspot',
    'brand management', 'copywriting', 'social media', 'content strategy',
    'lead generation', 'campaign management', 'email marketing', 'digital marketing'
  ],
  'Product & Operations': [
    'product manager', 'product management', 'product owner', 'roadmap', 'okr',
    'supply chain', 'operations manager', 'lean six sigma', 'vendor management',
    'procurement', 'logistics'
  ]
};

function detectJobDomain(job: JobProfile): DomainType {
  const combined = `${job.department} ${job.title} ${job.requiredSkills.join(' ')}`.toLowerCase();
  if (/human resource|\bhr\b|talent acquisition|recruiting|people ops/.test(combined)) return 'Human Resources';
  if (/finance|accounting|fp&a|audit|cpa|cfa|tax/.test(combined)) return 'Finance & Accounting';
  if (/marketing|growth|seo|brand|copywriting|social media/.test(combined)) return 'Marketing & Growth';
  if (/data scientist|data analyst|analytics|machine learning|\bai\b|\bml\b/.test(combined)) return 'Data & Analytics';
  if (/product manager|operations|supply chain|logistics/.test(combined)) return 'Product & Operations';
  if (/software|developer|engineer|devops|frontend|backend|full stack|sde/.test(combined)) return 'Software Engineering';
  return 'General';
}

function detectResumeDomain(text: string): { domain: DomainType; scores: Record<string, number> } {
  const lower = text.toLowerCase();
  const scores: Record<string, number> = {};
  let bestDomain: DomainType = 'General';
  let bestScore = 0;

  for (const [domain, signals] of Object.entries(DOMAIN_SIGNALS)) {
    let hits = 0;
    for (const sig of signals) {
      if (lower.includes(sig)) hits++;
    }
    scores[domain] = hits;
    if (hits > bestScore) {
      bestScore = hits;
      bestDomain = domain as DomainType;
    }
  }

  if (bestScore < 2) {
    return { domain: 'General', scores };
  }
  return { domain: bestDomain, scores };
}

function extractExperienceYears(text: string): number {
  const explicitMatches = [...text.matchAll(/(\d+(?:\.\d+)?)\s*(?:\+)?\s*(?:years?|yrs?)\s*(?:of\s+)?(?:experience|exp)?/gi)];
  if (explicitMatches.length > 0) {
    const nums = explicitMatches.map(m => parseFloat(m[1])).filter(n => n > 0 && n <= 40);
    if (nums.length > 0) return Math.max(...nums);
  }

  // Try extracting year ranges like 2020 - 2024 or 2021 - Present
  const currentYear = new Date().getFullYear();
  const rangeMatches = [...text.matchAll(/\b(20\d{2}|199\d)\s*[-–—to]+\s*(20\d{2}|present|current|now)\b/gi)];
  if (rangeMatches.length > 0) {
    let total = 0;
    for (const m of rangeMatches) {
      const start = parseInt(m[1], 10);
      const end = /present|current|now/i.test(m[2]) ? currentYear : parseInt(m[2], 10);
      if (end >= start && end - start <= 25) {
        total += Math.max(0.5, end - start);
      }
    }
    if (total > 0) return Math.min(30, Math.round(total * 10) / 10);
  }

  if (/\b(senior|lead|principal|director|manager|head of)\b/i.test(text)) return 4.0;
  if (/\b(intern|internship|fresher|graduate)\b/i.test(text)) return 0.5;
  return 1.0;
}

function evaluateEducation(text: string, job: JobProfile, jobDomain: DomainType): {
  degree: string;
  field: string;
  meetsRequirement: boolean;
} {
  const lower = text.toLowerCase();

  const hasMBA = /\b(mba|master of business administration)\b/i.test(lower);
  const hasTechDegree = /\b(b\.?tech|b\.?e\.?|m\.?tech|mca|bca|b\.?s\.?\s*(?:in\s*)?(?:computer|cs|it|software)|computer science|information technology|software engineering)\b/i.test(lower);
  const hasHRDegree = /\b(human resources|hrm|industrial relations|psychology|organizational behavior|mba.*hr|hr.*mba)\b/i.test(lower);
  const hasFinanceDegree = /\b(b\.?com|m\.?com|finance|accounting|chartered accountant|cpa|cfa|economics)\b/i.test(lower);
  const hasMarketingDegree = /\b(marketing|communications|advertising|mass media|journalism|bba)\b/i.test(lower);
  const hasMasters = /\b(m\.?s\.?|master|m\.?tech|mba|mca|m\.?com|m\.?a\.?)\b/i.test(lower);
  const hasBachelors = /\b(b\.?tech|b\.?e\.?|b\.?s\.?|b\.?a\.?|b\.?com|bba|bca|bachelor)\b/i.test(lower);
  const hasDiploma = /\b(diploma|associate degree|certificate)\b/i.test(lower);

  let degree = 'Undergraduate Degree';
  if (hasMBA) degree = 'Master of Business Administration (MBA)';
  else if (hasMasters) degree = 'Master’s Degree';
  else if (hasTechDegree) degree = 'Bachelor of Technology / Computer Science';
  else if (hasBachelors) degree = 'Bachelor’s Degree';
  else if (hasDiploma) degree = 'Diploma / Certificate';

  let field = 'General Studies';
  if (hasTechDegree) field = 'Computer Science & Engineering';
  else if (hasHRDegree) field = 'Human Resources & Organizational Management';
  else if (hasFinanceDegree) field = 'Finance & Accounting';
  else if (hasMarketingDegree) field = 'Marketing & Communications';
  else if (hasMBA) field = 'Business Administration';

  let meetsRequirement = hasBachelors || hasMasters;
  if (jobDomain === 'Software Engineering' || jobDomain === 'Data & Analytics') {
    meetsRequirement = hasTechDegree || (hasMasters && /data|math|stat|physics|engineering/i.test(lower));
  } else if (jobDomain === 'Human Resources') {
    meetsRequirement = hasHRDegree || hasMBA || hasBachelors;
  } else if (jobDomain === 'Finance & Accounting') {
    meetsRequirement = hasFinanceDegree || hasMBA;
  } else if (jobDomain === 'Marketing & Growth') {
    meetsRequirement = hasMarketingDegree || hasMBA || hasBachelors;
  }

  // If job explicitly doesn't require a specific degree
  if (!job.education || job.education.trim() === '') {
    meetsRequirement = true;
  }

  return { degree, field, meetsRequirement };
}

function detectCandidateRoleTitle(text: string, detectedDomain: DomainType, experienceYears: number): string {
  const rolePatterns = [
    /\b(Senior\s+Software\s+Engineer|Software\s+Engineer|Software\s+Developer|Full\s*Stack\s+Developer|Backend\s+Developer|Frontend\s+Developer|DevOps\s+Engineer)\b/i,
    /\b(HR\s+Manager|HR\s+Generalist|HR\s+Business\s+Partner|Talent\s+Acquisition\s+Specialist|Technical\s+Recruiter|Human\s+Resources\s+Specialist)\b/i,
    /\b(Data\s+Analyst|Data\s+Scientist|ML\s+Engineer|AI\s+Engineer|Business\s+Analyst)\b/i,
    /\b(Financial\s+Analyst|Senior\s+Accountant|Chartered\s+Accountant|FP&A\s+Analyst|Finance\s+Manager)\b/i,
    /\b(Marketing\s+Manager|Growth\s+Marketing\s+Manager|Digital\s+Marketing\s+Specialist|SEO\s+Specialist)\b/i,
    /\b(Product\s+Manager|Operations\s+Manager|Project\s+Manager|Scrum\s+Master)\b/i
  ];
  for (const pat of rolePatterns) {
    const match = text.match(pat);
    if (match) return match[1];
  }
  const prefix = experienceYears >= 3 ? 'Senior ' : experienceYears < 1 ? 'Junior ' : '';
  if (detectedDomain === 'Human Resources') return `${prefix}HR Specialist`;
  if (detectedDomain === 'Finance & Accounting') return `${prefix}Financial Analyst`;
  if (detectedDomain === 'Marketing & Growth') return `${prefix}Marketing Specialist`;
  if (detectedDomain === 'Data & Analytics') return `${prefix}Data Analyst`;
  if (detectedDomain === 'Product & Operations') return `${prefix}Product / Ops Specialist`;
  return `${prefix}Software Engineer`;
}

/**
 * High-precision department-aware rule & NLP parser (standalone or Gemini fallback)
 */
export function evaluateResumeWithNLP(
  fileText: string,
  fileName: string,
  fileType: string,
  job: JobProfile
): Omit<Candidate, 'id' | 'companyId' | 'jobId' | 'jobTitle' | 'uploadedAt'> {
  const text = fileText || '';
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

  // Extract Name
  let name = fileName.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ').replace(/resume|cv|profile/gi, '').trim() || 'Candidate';
  for (let i = 0; i < Math.min(lines.length, 6); i++) {
    const line = lines[i];
    if (
      line.length > 2 &&
      line.length < 40 &&
      !line.includes('@') &&
      !line.includes('http') &&
      !/page\s*\d|resume|curriculum|vitae|summary|objective|contact/i.test(line)
    ) {
      const cleaned = line.replace(/[^a-zA-Z\s.]/g, '').trim();
      if (cleaned.length >= 3) {
        name = cleaned;
        break;
      }
    }
  }

  // Extract Email, Phone, Location
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : 'Not provided in resume';

  const phoneMatch = text.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3,5}\)?[-.\s]?\d{3,5}[-.\s]?\d{3,5}/);
  const phone = phoneMatch ? phoneMatch[0] : 'Not provided';

  const locationMatch = text.match(/\b(Bengaluru|Bangalore|Hyderabad|Mumbai|Delhi|Noida|Gurugram|New York|Jersey City|Chicago|London|San Francisco|Seattle|Austin|Boston|Pune|Chennai|Redmond|Remote)\b/i);
  const location = locationMatch ? locationMatch[0] : 'Not specified';

  // Detect Domains (Job vs Resume)
  const jobDomain = detectJobDomain(job);
  const { domain: resumeDomain } = detectResumeDomain(text);
  const isDomainMismatch =
    jobDomain !== 'General' &&
    resumeDomain !== 'General' &&
    jobDomain !== resumeDomain &&
    // Allow Software Engineering <-> Data & Analytics partial overlap without hard mismatch
    !(
      (jobDomain === 'Software Engineering' && resumeDomain === 'Data & Analytics') ||
      (jobDomain === 'Data & Analytics' && resumeDomain === 'Software Engineering')
    );

  // Evaluate Required & Preferred Skills
  const matchingRequiredSkills: string[] = [];
  const missingRequiredSkills: string[] = [];
  job.requiredSkills.forEach(reqSkill => {
    if (containsSkill(text, reqSkill)) {
      matchingRequiredSkills.push(reqSkill);
    } else {
      missingRequiredSkills.push(reqSkill);
    }
  });

  const matchingPreferredSkills: string[] = [];
  const missingPreferredSkills: string[] = [];
  job.preferredSkills.forEach(prefSkill => {
    if (containsSkill(text, prefSkill)) {
      matchingPreferredSkills.push(prefSkill);
    } else {
      missingPreferredSkills.push(prefSkill);
    }
  });

  // Extract all recognized skills from text for candidate profile
  const allKnownSkills = Object.keys(SKILL_ALIASES);
  const extractedSkills = Array.from(
    new Set([
      ...matchingRequiredSkills,
      ...matchingPreferredSkills,
      ...allKnownSkills.filter(s => containsSkill(text, s)).map(s =>
        s.replace(/\b\w/g, c => c.toUpperCase())
      )
    ])
  ).slice(0, 18);

  // Education & Experience
  const edu = evaluateEducation(text, job, jobDomain);
  const experienceYears = extractExperienceYears(text);

  // Check Projects / Initiatives
  const hasProjectsOrInitiatives = /\b(project|developed|architected|implemented|built|led|spearheaded|managed|launched|designed|optimized)\b/i.test(text);

  // Score Calculation
  const reqTotal = job.requiredSkills.length || 1;
  const reqRatio = matchingRequiredSkills.length / reqTotal;
  const requiredSkillsScore = Math.round(reqRatio * 100);

  const prefTotal = job.preferredSkills.length || 1;
  const prefRatio = job.preferredSkills.length > 0 ? matchingPreferredSkills.length / prefTotal : 0.7;
  const preferredSkillsScore = Math.round(prefRatio * 100);

  let experienceScore = 70;
  if (job.minExperienceYears <= 0) {
    experienceScore = 90;
  } else if (experienceYears >= job.minExperienceYears) {
    experienceScore = Math.min(100, Math.round(82 + (experienceYears - job.minExperienceYears) * 6));
  } else {
    experienceScore = Math.max(15, Math.round((experienceYears / job.minExperienceYears) * 70));
  }

  const educationScore = edu.meetsRequirement ? 95 : 40;
  const projectQualityScore = hasProjectsOrInitiatives
    ? Math.round(65 + Math.min(35, matchingRequiredSkills.length * 6))
    : 35;

  let semanticRelevanceScore = Math.round(
    requiredSkillsScore * 0.55 +
    preferredSkillsScore * 0.2 +
    experienceScore * 0.15 +
    (isDomainMismatch ? 0 : 10)
  );

  let matchScore = Math.round(
    requiredSkillsScore * 0.45 +
    preferredSkillsScore * 0.15 +
    experienceScore * 0.15 +
    educationScore * 0.15 +
    projectQualityScore * 0.10
  );

  // Enforce strict domain mismatch penalty so e.g. HR resume doesn't pass for Software Developer
  if (isDomainMismatch && reqRatio < 0.4) {
    matchScore = Math.min(matchScore, 34);
    semanticRelevanceScore = Math.min(semanticRelevanceScore, 25);
  }

  matchScore = Math.min(100, Math.max(10, matchScore));

  // Status determination
  let status: CandidateStatus = 'Rejected';
  if (!isDomainMismatch && matchScore >= 75 && reqRatio >= 0.6 && edu.meetsRequirement) {
    status = 'Shortlisted';
  } else if (!isDomainMismatch && matchScore >= 50 && reqRatio >= 0.35) {
    status = 'Under Review';
  } else {
    status = 'Rejected';
  }

  // Explainable Reasons
  const reasons: string[] = [];
  const rejectionOrReviewReasons: string[] = [];

  if (!isDomainMismatch && resumeDomain !== 'General') {
    reasons.push(`Strong department alignment: Resume profile matches ${resumeDomain} (${job.department})`);
  }

  if (matchingRequiredSkills.length > 0) {
    reasons.push(`Matches ${matchingRequiredSkills.length}/${job.requiredSkills.length} required skills (${matchingRequiredSkills.join(', ')})`);
  }

  if (matchingPreferredSkills.length > 0) {
    reasons.push(`Matches preferred skills: ${matchingPreferredSkills.join(', ')}`);
  }

  if (edu.meetsRequirement) {
    reasons.push(`Meets educational qualification (${edu.degree} in ${edu.field})`);
  } else {
    rejectionOrReviewReasons.push(`Qualification mismatch: found ${edu.degree} (${edu.field}), role requires ${job.education}`);
  }

  if (experienceYears >= job.minExperienceYears) {
    reasons.push(`Meets experience requirement (${experienceYears} yrs vs ${job.requiredExperience} required)`);
  } else {
    rejectionOrReviewReasons.push(`Experience of ${experienceYears} year(s) is below the required ${job.requiredExperience}`);
  }

  if (isDomainMismatch) {
    rejectionOrReviewReasons.unshift(
      `Department mismatch: Resume aligns with ${resumeDomain}, whereas this role is in ${job.department} (${job.title}).`
    );
  }

  if (missingRequiredSkills.length > 0) {
    rejectionOrReviewReasons.push(`Missing required skills: ${missingRequiredSkills.join(', ')}`);
  }

  const candidateRole = detectCandidateRoleTitle(text, resumeDomain, experienceYears);

  const executiveSummary = status === 'Shortlisted'
    ? `${name} scored ${matchScore}% for ${job.title} (${job.department}), matching ${matchingRequiredSkills.length}/${job.requiredSkills.length} core requirements with ${experienceYears} years of relevant ${resumeDomain} experience.`
    : status === 'Under Review'
    ? `${name} scored ${matchScore}% for ${job.title} (${job.department}). Shows partial alignment (${matchingRequiredSkills.length}/${job.requiredSkills.length} required skills) with gaps in ${missingRequiredSkills.slice(0, 3).join(', ') || 'experience'}.`
    : isDomainMismatch
    ? `${name} scored ${matchScore}% and was rejected due to a department mismatch: background aligns with ${resumeDomain} rather than ${job.department} (${job.title}).`
    : `${name} scored ${matchScore}% and does not meet the core requirements for ${job.title} (${job.department}). Missing critical skills: ${missingRequiredSkills.join(', ') || 'domain alignment'}.`;

  return {
    name,
    email,
    phone,
    location,
    department: job.department,
    detectedDomain: resumeDomain,
    education: [
      {
        degree: edu.degree,
        institution: 'Extracted from Resume',
        field: edu.field,
        meetsRequirement: edu.meetsRequirement
      }
    ],
    skills: extractedSkills,
    experienceYears,
    workHistory: [
      {
        role: candidateRole,
        company: 'Extracted from Resume',
        duration: `${experienceYears} years`,
        years: experienceYears,
        highlights: reasons.slice(0, 2)
      }
    ],
    internships: /\bintern(ship)?\b/i.test(text)
      ? [{ role: `${resumeDomain} Intern`, company: 'Prior Organization', duration: 'Internship', description: 'Mentioned in resume' }]
      : [],
    projects: hasProjectsOrInitiatives
      ? [
          {
            title: `${resumeDomain} Initiatives & Deliverables`,
            techStack: matchingRequiredSkills.slice(0, 4),
            description: 'Demonstrated practical execution and domain deliverables in resume.'
          }
        ]
      : [],
    certifications: text.match(/(?:certified|certification|shrm|cpa|cfa|aws|azure|scrum|pmp)[^\n.]*/gi)?.slice(0, 4) || [],
    rawText: text.slice(0, 2500),
    matchScore,
    status,
    scoreBreakdown: {
      requiredSkillsScore,
      preferredSkillsScore,
      experienceScore,
      educationScore,
      projectQualityScore,
      semanticRelevanceScore
    },
    matchingRequiredSkills,
    missingRequiredSkills,
    matchingPreferredSkills,
    missingPreferredSkills,
    reasons,
    rejectionOrReviewReasons,
    executiveSummary,
    fileName,
    fileType
  };
}

/**
 * Full AI Evaluation using Gemini 2.5 Flash (with department-aware domain validation)
 */
export async function evaluateResumeWithAI(
  fileText: string,
  fileName: string,
  fileType: string,
  job: JobProfile
): Promise<Omit<Candidate, 'id' | 'companyId' | 'jobId' | 'jobTitle' | 'uploadedAt'>> {
  if (!ai) {
    return evaluateResumeWithNLP(fileText, fileName, fileType, job);
  }

  try {
    const prompt = `
You are an enterprise-grade Recruiter AI Resume Shortlisting Engine.
Evaluate the uploaded resume strictly against the target Company, Department, and Job Profile.

TARGET JOB PROFILE:
Company ID: ${job.companyId}
Department: ${job.department}
Job Title: ${job.title}
Location: ${job.location}
Required Experience: ${job.requiredExperience} (Minimum: ${job.minExperienceYears} years)
Education Qualification Required: ${job.education}
Required Core Skills: ${job.requiredSkills.join(', ')}
Preferred Bonus Skills: ${job.preferredSkills.join(', ')}
Job Description:
${job.description}

RESUME FILE NAME: ${fileName}
RESUME TEXT CONTENT:
"""
${fileText.slice(0, 7500)}
"""

CRITICAL EVALUATION RULES:
1. DEPARTMENT & DOMAIN RECOGNITION:
   - First determine the candidate's actual primary career domain (e.g., "Software Engineering", "Human Resources", "Data & Analytics", "Finance & Accounting", "Marketing & Growth", "Product & Operations") and set "detectedDomain".
   - Compare it strictly with the target Department ("${job.department}") and Job Title ("${job.title}").
   - An HR resume MUST NOT score well for a Software Developer role, and a Software Developer resume MUST NOT score well for an HR role. Generic soft skills (e.g., "communication", "teamwork") must NEVER compensate for missing domain-specific required skills.
   - If there is a clear department/domain mismatch and low required skill overlap, cap matchScore at <= 35, set status to "Rejected", and explicitly state the department mismatch in rejectionOrReviewReasons.
2. SKILL MATCHING (with semantic synonyms):
   - Check each Required Core Skill and Preferred Bonus Skill against the resume (recognizing equivalents like JS/JavaScript, K8s/Kubernetes, TA/Talent Acquisition, HRIS/Workday, FP&A/Financial Planning, etc.).
   - Populate matchingRequiredSkills, missingRequiredSkills, matchingPreferredSkills, missingPreferredSkills using the exact skill names from the job profile.
3. SCORING (0 - 100):
   - requiredSkillsScore (45% weight)
   - preferredSkillsScore (15% weight)
   - experienceScore (15% weight)
   - educationScore (15% weight)
   - projectQualityScore (10% weight)
   - Status rules:
     * "Shortlisted": matchScore >= 75, >= 60% of required skills matched, no domain mismatch, and meets education.
     * "Under Review": matchScore 50-74, no domain mismatch.
     * "Rejected": matchScore < 50 or domain mismatch or missing majority of required skills.
4. EXPLAINABLE OUTPUT:
   - Provide specific, evidence-backed reasons and clear gaps.
   - Provide a concise 2-3 sentence executiveSummary for the recruiter.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            email: { type: Type.STRING },
            phone: { type: Type.STRING },
            location: { type: Type.STRING },
            detectedDomain: { type: Type.STRING },
            education: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  degree: { type: Type.STRING },
                  institution: { type: Type.STRING },
                  year: { type: Type.STRING },
                  grade: { type: Type.STRING },
                  field: { type: Type.STRING },
                  meetsRequirement: { type: Type.BOOLEAN }
                },
                required: ['degree', 'institution', 'meetsRequirement']
              }
            },
            skills: { type: Type.ARRAY, items: { type: Type.STRING } },
            experienceYears: { type: Type.NUMBER },
            workHistory: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  role: { type: Type.STRING },
                  company: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  years: { type: Type.NUMBER },
                  highlights: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ['role', 'company', 'duration', 'highlights']
              }
            },
            internships: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  role: { type: Type.STRING },
                  company: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ['role', 'company', 'duration', 'description']
              }
            },
            projects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
                  description: { type: Type.STRING }
                },
                required: ['title', 'techStack', 'description']
              }
            },
            certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
            matchScore: { type: Type.NUMBER },
            status: { type: Type.STRING, enum: ['Shortlisted', 'Under Review', 'Rejected'] },
            scoreBreakdown: {
              type: Type.OBJECT,
              properties: {
                requiredSkillsScore: { type: Type.NUMBER },
                preferredSkillsScore: { type: Type.NUMBER },
                experienceScore: { type: Type.NUMBER },
                educationScore: { type: Type.NUMBER },
                projectQualityScore: { type: Type.NUMBER },
                semanticRelevanceScore: { type: Type.NUMBER }
              },
              required: [
                'requiredSkillsScore',
                'preferredSkillsScore',
                'experienceScore',
                'educationScore',
                'projectQualityScore',
                'semanticRelevanceScore'
              ]
            },
            matchingRequiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingRequiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            matchingPreferredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingPreferredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            reasons: { type: Type.ARRAY, items: { type: Type.STRING } },
            rejectionOrReviewReasons: { type: Type.ARRAY, items: { type: Type.STRING } },
            executiveSummary: { type: Type.STRING }
          },
          required: [
            'name',
            'email',
            'phone',
            'detectedDomain',
            'education',
            'skills',
            'experienceYears',
            'matchScore',
            'status',
            'scoreBreakdown',
            'matchingRequiredSkills',
            'missingRequiredSkills',
            'reasons',
            'rejectionOrReviewReasons',
            'executiveSummary'
          ]
        }
      }
    });

    if (response.text) {
      const parsed = JSON.parse(response.text);
      const clampedScore = Math.min(100, Math.max(0, Math.round(parsed.matchScore || 0)));
      return {
        ...parsed,
        matchScore: clampedScore,
        department: job.department,
        fileName,
        fileType,
        rawText: fileText.slice(0, 2500)
      };
    }

    return evaluateResumeWithNLP(fileText, fileName, fileType, job);
  } catch (err) {
    console.error('Gemini AI evaluation failed, falling back to NLP engine:', err);
    return evaluateResumeWithNLP(fileText, fileName, fileType, job);
  }
}
