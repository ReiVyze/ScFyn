import { GoogleGenAI, Type } from '@google/genai';
import mammoth from 'mammoth';
import JSZip from 'jszip';
import * as pdfParseModule from 'pdf-parse';
const pdfParse: any = (pdfParseModule as any).default || pdfParseModule;
import type {
  AgentExecutionStep,
  Candidate,
  CandidateStatus,
  JobProfile
} from '../src/types/index.ts';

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

function containsSkill(text: string, skill: string): boolean {
  const lowerSkill = skill.toLowerCase().trim();
  const normText = text.toLowerCase();

  if (lowerSkill === 'java') {
    return /(?:^|[\s,;.(/])java(?:\s+(?:8|11|17|21|ee|se|core|spring))?(?:[\s,;.)/]|$)/i.test(normText);
  }

  const aliases = SKILL_ALIASES[lowerSkill] || [lowerSkill];
  return aliases.some(alias => {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (/[+#.]/.test(alias)) {
      const reg = new RegExp(`(?:^|[\\s,;.(/])${escaped}(?:[\\s,;.)/]|$)`, 'i');
      return reg.test(normText);
    }
    const reg = new RegExp(`\\b${escaped}\\b`, 'i');
    return reg.test(normText);
  });
}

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

function extractExperienceYears(text: string): number {
  const explicitMatches = [...text.matchAll(/(\d+(?:\.\d+)?)\s*(?:\+)?\s*(?:years?|yrs?)\s*(?:of\s+)?(?:experience|exp)?/gi)];
  if (explicitMatches.length > 0) {
    const nums = explicitMatches.map(m => parseFloat(m[1])).filter(n => n > 0 && n <= 40);
    if (nums.length > 0) return Math.max(...nums);
  }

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

// =============================================================
// AGENT 1: DOCUMENT SCANNER & WORD-BY-WORD PARSER AGENT
// =============================================================

interface ScannedResumeData {
  name: string;
  email: string;
  phone: string;
  location: string;
  wordCount: number;
  uniqueTokenCount: number;
  lineCount: number;
  sectionsDetected: string[];
  detectedDomain: DomainType;
  experienceYears: number;
  candidateRole: string;
  certifications: string[];
  hasProjectsOrInitiatives: boolean;
  hasInternship: boolean;
  extractedSkills: string[];
  rawText: string;
}

export function runDocumentScannerAgent(
  fileText: string,
  fileName: string
): { scanned: ScannedResumeData; trace: AgentExecutionStep } {
  const start = Date.now();
  const text = fileText || '';
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

  // Word-by-word tokenization
  const words = text
    .split(/\s+/)
    .map(w => w.replace(/^[^a-zA-Z0-9+#.]+|[^a-zA-Z0-9+#.]+$/g, ''))
    .filter(Boolean);
  const uniqueTokens = new Set(words.map(w => w.toLowerCase()));

  // Detect resume sections
  const sectionKeywords = ['education', 'experience', 'work history', 'skills', 'projects', 'certifications', 'summary', 'internships'];
  const sectionsDetected = sectionKeywords.filter(sec => new RegExp(`\\b${sec}\\b`, 'i').test(text));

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

  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : 'Not provided in resume';

  const phoneMatch = text.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3,5}\)?[-.\s]?\d{3,5}[-.\s]?\d{3,5}/);
  const phone = phoneMatch ? phoneMatch[0] : 'Not provided';

  const locationMatch = text.match(/\b(Bengaluru|Bangalore|Hyderabad|Mumbai|Delhi|Noida|Gurugram|New York|Jersey City|Chicago|London|San Francisco|Seattle|Austin|Boston|Pune|Chennai|Redmond|Remote)\b/i);
  const location = locationMatch ? locationMatch[0] : 'Not specified';

  // Domain detection across all scanned words
  const lower = text.toLowerCase();
  let detectedDomain: DomainType = 'General';
  let bestScore = 0;
  for (const [domain, signals] of Object.entries(DOMAIN_SIGNALS)) {
    let hits = 0;
    for (const sig of signals) {
      if (lower.includes(sig)) hits++;
    }
    if (hits > bestScore) {
      bestScore = hits;
      detectedDomain = domain as DomainType;
    }
  }
  if (bestScore < 2) detectedDomain = 'General';

  const experienceYears = extractExperienceYears(text);
  const candidateRole = detectCandidateRoleTitle(text, detectedDomain, experienceYears);
  const hasProjectsOrInitiatives = /\b(project|developed|architected|implemented|built|led|spearheaded|managed|launched|designed|optimized)\b/i.test(text);
  const hasInternship = /\bintern(ship)?\b/i.test(text);
  const certifications = text.match(/(?:certified|certification|shrm|cpa|cfa|aws|azure|scrum|pmp)[^\n.]*/gi)?.slice(0, 4) || [];

  const allKnownSkills = Object.keys(SKILL_ALIASES);
  const extractedSkills = Array.from(
    new Set(
      allKnownSkills
        .filter(s => containsSkill(text, s))
        .map(s => s.replace(/\b\w/g, c => c.toUpperCase()))
    )
  ).slice(0, 18);

  const durationMs = Math.max(1, Date.now() - start);

  const trace: AgentExecutionStep = {
    agentId: 'scanner',
    agentName: 'Document Scanner Agent',
    role: 'Word-by-word tokenization, section parsing & entity extraction',
    status: 'completed',
    durationMs,
    metrics: {
      wordsScanned: words.length,
      uniqueTokens: uniqueTokens.size,
      sectionsFound: sectionsDetected.length,
      detectedDomain
    },
    summary: `Scanned ${words.length} words (${uniqueTokens.size} unique tokens) across ${lines.length} lines. Extracted contact details, ${experienceYears} yrs experience, and classified profile domain as "${detectedDomain}".`
  };

  return {
    scanned: {
      name,
      email,
      phone,
      location,
      wordCount: words.length,
      uniqueTokenCount: uniqueTokens.size,
      lineCount: lines.length,
      sectionsDetected,
      detectedDomain,
      experienceYears,
      candidateRole,
      certifications,
      hasProjectsOrInitiatives,
      hasInternship,
      extractedSkills,
      rawText: text
    },
    trace
  };
}

// =============================================================
// AGENT 2: SKILL & DOMAIN VERIFICATION AGENT
// =============================================================

interface VerificationResult {
  jobDomain: DomainType;
  isDomainMismatch: boolean;
  matchingRequiredSkills: string[];
  missingRequiredSkills: string[];
  matchingPreferredSkills: string[];
  missingPreferredSkills: string[];
  educationDegree: string;
  educationField: string;
  meetsEducationRequirement: boolean;
}

export function runSkillDomainVerifierAgent(
  scanned: ScannedResumeData,
  job: JobProfile
): { verification: VerificationResult; trace: AgentExecutionStep } {
  const start = Date.now();
  const text = scanned.rawText;
  const lower = text.toLowerCase();
  const jobDomain = detectJobDomain(job);

  const isDomainMismatch =
    jobDomain !== 'General' &&
    scanned.detectedDomain !== 'General' &&
    jobDomain !== scanned.detectedDomain &&
    !(
      (jobDomain === 'Software Engineering' && scanned.detectedDomain === 'Data & Analytics') ||
      (jobDomain === 'Data & Analytics' && scanned.detectedDomain === 'Software Engineering')
    );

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

  // Education verification
  const hasMBA = /\b(mba|master of business administration)\b/i.test(lower);
  const hasTechDegree = /\b(b\.?tech|b\.?e\.?|m\.?tech|mca|bca|b\.?s\.?\s*(?:in\s*)?(?:computer|cs|it|software)|computer science|information technology|software engineering)\b/i.test(lower);
  const hasHRDegree = /\b(human resources|hrm|industrial relations|psychology|organizational behavior|mba.*hr|hr.*mba)\b/i.test(lower);
  const hasFinanceDegree = /\b(b\.?com|m\.?com|finance|accounting|chartered accountant|cpa|cfa|economics)\b/i.test(lower);
  const hasMarketingDegree = /\b(marketing|communications|advertising|mass media|journalism|bba)\b/i.test(lower);
  const hasMasters = /\b(m\.?s\.?|master|m\.?tech|mba|mca|m\.?com|m\.?a\.?)\b/i.test(lower);
  const hasBachelors = /\b(b\.?tech|b\.?e\.?|b\.?s\.?|b\.?a\.?|b\.?com|bba|bca|bachelor)\b/i.test(lower);
  const hasDiploma = /\b(diploma|associate degree|certificate)\b/i.test(lower);

  let educationDegree = 'Undergraduate Degree';
  if (hasMBA) educationDegree = 'Master of Business Administration (MBA)';
  else if (hasMasters) educationDegree = 'Master’s Degree';
  else if (hasTechDegree) educationDegree = 'Bachelor of Technology / Computer Science';
  else if (hasBachelors) educationDegree = 'Bachelor’s Degree';
  else if (hasDiploma) educationDegree = 'Diploma / Certificate';

  let educationField = 'General Studies';
  if (hasTechDegree) educationField = 'Computer Science & Engineering';
  else if (hasHRDegree) educationField = 'Human Resources & Organizational Management';
  else if (hasFinanceDegree) educationField = 'Finance & Accounting';
  else if (hasMarketingDegree) educationField = 'Marketing & Communications';
  else if (hasMBA) educationField = 'Business Administration';

  let meetsEducationRequirement = hasBachelors || hasMasters;
  if (jobDomain === 'Software Engineering' || jobDomain === 'Data & Analytics') {
    meetsEducationRequirement = hasTechDegree || (hasMasters && /data|math|stat|physics|engineering/i.test(lower));
  } else if (jobDomain === 'Human Resources') {
    meetsEducationRequirement = hasHRDegree || hasMBA || hasBachelors;
  } else if (jobDomain === 'Finance & Accounting') {
    meetsEducationRequirement = hasFinanceDegree || hasMBA;
  } else if (jobDomain === 'Marketing & Growth') {
    meetsEducationRequirement = hasMarketingDegree || hasMBA || hasBachelors;
  }

  if (!job.education || job.education.trim() === '') {
    meetsEducationRequirement = true;
  }

  const durationMs = Math.max(1, Date.now() - start);
  const trace: AgentExecutionStep = {
    agentId: 'verifier',
    agentName: 'Skill & Domain Verifier Agent',
    role: 'Department alignment check & multi-alias skill verification',
    status: 'completed',
    durationMs,
    metrics: {
      requiredMatched: `${matchingRequiredSkills.length}/${job.requiredSkills.length}`,
      preferredMatched: `${matchingPreferredSkills.length}/${job.preferredSkills.length}`,
      domainAligned: !isDomainMismatch,
      educationMet: meetsEducationRequirement
    },
    summary: isDomainMismatch
      ? `Flagged department mismatch (${scanned.detectedDomain} vs ${job.department}). Matched ${matchingRequiredSkills.length}/${job.requiredSkills.length} required skills.`
      : `Verified department alignment (${job.department}). Matched ${matchingRequiredSkills.length}/${job.requiredSkills.length} required skills and ${matchingPreferredSkills.length}/${job.preferredSkills.length} preferred skills.`
  };

  return {
    verification: {
      jobDomain,
      isDomainMismatch,
      matchingRequiredSkills,
      missingRequiredSkills,
      matchingPreferredSkills,
      missingPreferredSkills,
      educationDegree,
      educationField,
      meetsEducationRequirement
    },
    trace
  };
}

// =============================================================
// AGENT 3: SHORTLISTING & SCORING ASSESSOR AGENT
// =============================================================

function assessWithCalibratedModel(
  scanned: ScannedResumeData,
  verification: VerificationResult,
  job: JobProfile,
  fileName: string,
  fileType: string,
  priorTraces: AgentExecutionStep[]
): Omit<Candidate, 'id' | 'companyId' | 'jobId' | 'jobTitle' | 'uploadedAt'> {
  const start = Date.now();
  const reqTotal = job.requiredSkills.length || 1;
  const reqRatio = verification.matchingRequiredSkills.length / reqTotal;
  const requiredSkillsScore = Math.round(reqRatio * 100);

  const prefTotal = job.preferredSkills.length || 1;
  const prefRatio = job.preferredSkills.length > 0 ? verification.matchingPreferredSkills.length / prefTotal : 0.7;
  const preferredSkillsScore = Math.round(prefRatio * 100);

  let experienceScore = 70;
  if (job.minExperienceYears <= 0) {
    experienceScore = 90;
  } else if (scanned.experienceYears >= job.minExperienceYears) {
    experienceScore = Math.min(100, Math.round(82 + (scanned.experienceYears - job.minExperienceYears) * 6));
  } else {
    experienceScore = Math.max(15, Math.round((scanned.experienceYears / job.minExperienceYears) * 70));
  }

  const educationScore = verification.meetsEducationRequirement ? 95 : 40;
  const projectQualityScore = scanned.hasProjectsOrInitiatives
    ? Math.round(65 + Math.min(35, verification.matchingRequiredSkills.length * 6))
    : 35;

  let semanticRelevanceScore = Math.round(
    requiredSkillsScore * 0.55 +
    preferredSkillsScore * 0.2 +
    experienceScore * 0.15 +
    (verification.isDomainMismatch ? 0 : 10)
  );

  let matchScore = Math.round(
    requiredSkillsScore * 0.45 +
    preferredSkillsScore * 0.15 +
    experienceScore * 0.15 +
    educationScore * 0.15 +
    projectQualityScore * 0.10
  );

  if (verification.isDomainMismatch && reqRatio < 0.4) {
    matchScore = Math.min(matchScore, 34);
    semanticRelevanceScore = Math.min(semanticRelevanceScore, 25);
  }

  matchScore = Math.min(100, Math.max(10, matchScore));

  let status: CandidateStatus = 'Rejected';
  if (!verification.isDomainMismatch && matchScore >= 75 && reqRatio >= 0.6 && verification.meetsEducationRequirement) {
    status = 'Shortlisted';
  } else if (!verification.isDomainMismatch && matchScore >= 50 && reqRatio >= 0.35) {
    status = 'Under Review';
  } else {
    status = 'Rejected';
  }

  const reasons: string[] = [];
  const rejectionOrReviewReasons: string[] = [];

  if (!verification.isDomainMismatch && scanned.detectedDomain !== 'General') {
    reasons.push(`Strong department alignment: Resume profile matches ${scanned.detectedDomain} (${job.department})`);
  }
  if (verification.matchingRequiredSkills.length > 0) {
    reasons.push(`Matches ${verification.matchingRequiredSkills.length}/${job.requiredSkills.length} required skills (${verification.matchingRequiredSkills.join(', ')})`);
  }
  if (verification.matchingPreferredSkills.length > 0) {
    reasons.push(`Matches preferred skills: ${verification.matchingPreferredSkills.join(', ')}`);
  }
  if (verification.meetsEducationRequirement) {
    reasons.push(`Meets educational qualification (${verification.educationDegree} in ${verification.educationField})`);
  } else {
    rejectionOrReviewReasons.push(`Qualification mismatch: found ${verification.educationDegree} (${verification.educationField}), role requires ${job.education}`);
  }
  if (scanned.experienceYears >= job.minExperienceYears) {
    reasons.push(`Meets experience requirement (${scanned.experienceYears} yrs vs ${job.requiredExperience} required)`);
  } else {
    rejectionOrReviewReasons.push(`Experience of ${scanned.experienceYears} year(s) is below the required ${job.requiredExperience}`);
  }
  if (verification.isDomainMismatch) {
    rejectionOrReviewReasons.unshift(
      `Department mismatch: Resume aligns with ${scanned.detectedDomain}, whereas this role is in ${job.department} (${job.title}).`
    );
  }
  if (verification.missingRequiredSkills.length > 0) {
    rejectionOrReviewReasons.push(`Missing required skills: ${verification.missingRequiredSkills.join(', ')}`);
  }

  const executiveSummary = status === 'Shortlisted'
    ? `${scanned.name} scored ${matchScore}% for ${job.title} (${job.department}), matching ${verification.matchingRequiredSkills.length}/${job.requiredSkills.length} core requirements with ${scanned.experienceYears} years of relevant ${scanned.detectedDomain} experience.`
    : status === 'Under Review'
    ? `${scanned.name} scored ${matchScore}% for ${job.title} (${job.department}). Shows partial alignment (${verification.matchingRequiredSkills.length}/${job.requiredSkills.length} required skills) with gaps in ${verification.missingRequiredSkills.slice(0, 3).join(', ') || 'experience'}.`
    : verification.isDomainMismatch
    ? `${scanned.name} scored ${matchScore}% and was rejected due to a department mismatch: background aligns with ${scanned.detectedDomain} rather than ${job.department} (${job.title}).`
    : `${scanned.name} scored ${matchScore}% and does not meet the core requirements for ${job.title} (${job.department}). Missing critical skills: ${verification.missingRequiredSkills.join(', ') || 'domain alignment'}.`;

  const assessorTrace: AgentExecutionStep = {
    agentId: 'assessor',
    agentName: 'Shortlisting Assessor Agent',
    role: 'Weighted scoring, guardrail enforcement & final decision',
    status: 'completed',
    durationMs: Math.max(1, Date.now() - start),
    metrics: {
      engine: 'Department NLP Model',
      matchScore,
      decision: status
    },
    summary: `Synthesized Scanner & Verifier outputs into a ${matchScore}% match score and assigned status "${status}".`
  };

  return {
    name: scanned.name,
    email: scanned.email,
    phone: scanned.phone,
    location: scanned.location,
    department: job.department,
    detectedDomain: scanned.detectedDomain,
    wordCount: scanned.wordCount,
    education: [
      {
        degree: verification.educationDegree,
        institution: 'Extracted from Resume',
        field: verification.educationField,
        meetsRequirement: verification.meetsEducationRequirement
      }
    ],
    skills: Array.from(new Set([...verification.matchingRequiredSkills, ...verification.matchingPreferredSkills, ...scanned.extractedSkills])).slice(0, 18),
    experienceYears: scanned.experienceYears,
    workHistory: [
      {
        role: scanned.candidateRole,
        company: 'Extracted from Resume',
        duration: `${scanned.experienceYears} years`,
        years: scanned.experienceYears,
        highlights: reasons.slice(0, 2)
      }
    ],
    internships: scanned.hasInternship
      ? [{ role: `${scanned.detectedDomain} Intern`, company: 'Prior Organization', duration: 'Internship', description: 'Mentioned in resume' }]
      : [],
    projects: scanned.hasProjectsOrInitiatives
      ? [{
          title: `${scanned.detectedDomain} Initiatives & Deliverables`,
          techStack: verification.matchingRequiredSkills.slice(0, 4),
          description: 'Demonstrated practical execution and domain deliverables in resume.'
        }]
      : [],
    certifications: scanned.certifications,
    rawText: scanned.rawText.slice(0, 2500),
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
    matchingRequiredSkills: verification.matchingRequiredSkills,
    missingRequiredSkills: verification.missingRequiredSkills,
    matchingPreferredSkills: verification.matchingPreferredSkills,
    missingPreferredSkills: verification.missingPreferredSkills,
    reasons,
    rejectionOrReviewReasons,
    executiveSummary,
    fileName,
    fileType,
    agentPipeline: [...priorTraces, assessorTrace]
  };
}

export async function runShortlistingAssessorAgent(
  scanned: ScannedResumeData,
  verification: VerificationResult,
  job: JobProfile,
  fileName: string,
  fileType: string,
  priorTraces: AgentExecutionStep[]
): Promise<Omit<Candidate, 'id' | 'companyId' | 'jobId' | 'jobTitle' | 'uploadedAt'>> {
  if (!ai) {
    return assessWithCalibratedModel(scanned, verification, job, fileName, fileType, priorTraces);
  }

  const start = Date.now();
  try {
    const prompt = `
You are Agent 3 (Shortlisting Assessor Agent) in a 3-agent resume evaluation pipeline.
Agent 1 (Document Scanner) scanned ${scanned.wordCount} words and detected domain "${scanned.detectedDomain}" with ${scanned.experienceYears} years experience.
Agent 2 (Skill & Domain Verifier) found:
- Required skills matched: ${verification.matchingRequiredSkills.join(', ') || 'None'}
- Required skills missing: ${verification.missingRequiredSkills.join(', ') || 'None'}
- Preferred skills matched: ${verification.matchingPreferredSkills.join(', ') || 'None'}
- Department/Domain mismatch detected: ${verification.isDomainMismatch ? 'YES' : 'NO'}

TARGET JOB PROFILE:
Company ID: ${job.companyId}
Department: ${job.department}
Job Title: ${job.title}
Location: ${job.location}
Required Experience: ${job.requiredExperience} (Minimum: ${job.minExperienceYears} years)
Education Required: ${job.education}
Required Core Skills: ${job.requiredSkills.join(', ')}
Preferred Bonus Skills: ${job.preferredSkills.join(', ')}
Job Description: ${job.description}

RESUME FILE NAME: ${fileName}
RESUME TEXT CONTENT:
"""
${scanned.rawText.slice(0, 7500)}
"""

ASSESSMENT RULES:
1. Enforce strict Department & Domain fit. An HR resume must NEVER score well for a Software Developer role, and vice versa. If domain mismatch is YES and required skill overlap is low, cap matchScore <= 35 and set status to "Rejected".
2. Weighting: requiredSkillsScore (45%), preferredSkillsScore (15%), experienceScore (15%), educationScore (15%), projectQualityScore (10%).
3. Status: "Shortlisted" (>= 75, >= 60% required skills, no domain mismatch, meets education), "Under Review" (50-74, no domain mismatch), "Rejected" (< 50 or domain mismatch).
4. Return structured JSON with evidence-backed reasons, gaps, and a 2-3 sentence executiveSummary.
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
      const assessorTrace: AgentExecutionStep = {
        agentId: 'assessor',
        agentName: 'Shortlisting Assessor Agent',
        role: 'Weighted scoring, guardrail enforcement & final decision',
        status: 'completed',
        durationMs: Math.max(1, Date.now() - start),
        metrics: {
          engine: 'Gemini 2.5 Flash',
          matchScore: clampedScore,
          decision: parsed.status
        },
        summary: `Gemini AI synthesized Scanner & Verifier outputs into a ${clampedScore}% match score with status "${parsed.status}".`
      };

      return {
        ...parsed,
        matchScore: clampedScore,
        department: job.department,
        wordCount: scanned.wordCount,
        fileName,
        fileType,
        rawText: scanned.rawText.slice(0, 2500),
        agentPipeline: [...priorTraces, assessorTrace]
      };
    }

    return assessWithCalibratedModel(scanned, verification, job, fileName, fileType, priorTraces);
  } catch (err) {
    console.error('Gemini Assessor failed, falling back to calibrated NLP Assessor:', err);
    return assessWithCalibratedModel(scanned, verification, job, fileName, fileType, priorTraces);
  }
}

/**
 * Orchestrates the 3-Agent Pipeline:
 * 1. Document Scanner Agent (word-by-word scan & entity extraction)
 * 2. Skill & Domain Verifier Agent (department & skill taxonomy verification)
 * 3. Shortlisting Assessor Agent (final scoring, guardrails & decision)
 */
export async function evaluateResumeWithAI(
  fileText: string,
  fileName: string,
  fileType: string,
  job: JobProfile
): Promise<Omit<Candidate, 'id' | 'companyId' | 'jobId' | 'jobTitle' | 'uploadedAt'>> {
  const { scanned, trace: scannerTrace } = runDocumentScannerAgent(fileText, fileName);
  const { verification, trace: verifierTrace } = runSkillDomainVerifierAgent(scanned, job);
  return runShortlistingAssessorAgent(scanned, verification, job, fileName, fileType, [scannerTrace, verifierTrace]);
}
