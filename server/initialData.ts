import type { Company, JobProfile, Candidate } from '../src/types/index.ts';

export const INITIAL_COMPANIES: Company[] = [
  {
    id: 'deloitte',
    name: 'Deloitte',
    logo: 'D',
    color: '#86bc25',
    industry: 'Consulting & Technology Services',
    location: 'Global / New York / Bengaluru',
    website: 'https://www.deloitte.com',
    description: 'Global provider of audit, consulting, financial advisory, risk management, and technology services.'
  },
  {
    id: 'jpmorgan',
    name: 'JPMorgan Chase',
    logo: 'JPM',
    color: '#0a2f64',
    industry: 'Investment Banking & Financial Services',
    location: 'New York / London / Mumbai',
    website: 'https://www.jpmorganchase.com',
    description: 'Leading global financial services firm and investment banking institution.'
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    logo: 'MSFT',
    color: '#00a4ef',
    industry: 'Technology & Cloud Computing',
    location: 'Redmond, WA / Global',
    website: 'https://www.microsoft.com',
    description: 'Cloud infrastructure, enterprise software, AI platforms, and developer tooling.'
  },
  {
    id: 'google',
    name: 'Google',
    logo: 'GOOG',
    color: '#4285f4',
    industry: 'Internet & Artificial Intelligence',
    location: 'Mountain View, CA / Worldwide',
    website: 'https://about.google',
    description: 'Global technology leader in search, cloud computing, and artificial intelligence.'
  }
];

export const INITIAL_JOBS: JobProfile[] = [
  {
    id: 'job-del-swe',
    companyId: 'deloitte',
    title: 'Software Developer',
    department: 'Software Engineering',
    location: 'Bengaluru, India (Hybrid)',
    type: 'Full-Time',
    requiredExperience: '2+ years',
    minExperienceYears: 2,
    education: 'B.Tech / B.E. / B.S. in Computer Science, IT, or equivalent STEM degree',
    description: 'Build scalable enterprise microservices, high-throughput backend APIs, and cloud deployment pipelines for enterprise clients.',
    requiredSkills: ['Java', 'Python', 'SQL', 'Data Structures & Algorithms (DSA)', 'Object-Oriented Programming (OOP)', 'Git'],
    preferredSkills: ['Spring Boot', 'AWS', 'Docker', 'Microservices', 'REST APIs'],
    createdAt: '2026-09-15T10:00:00Z',
    active: true
  },
  {
    id: 'job-del-hr',
    companyId: 'deloitte',
    title: 'HR Talent Acquisition Specialist',
    department: 'Human Resources',
    location: 'Bengaluru / Hybrid',
    type: 'Full-Time',
    requiredExperience: '2+ years',
    minExperienceYears: 2,
    education: 'Bachelor’s or MBA in Human Resources, Business Administration, or Psychology',
    description: 'Lead end-to-end talent acquisition, candidate screening, HRIS administration, onboarding, employee relations, and labor law compliance across consulting practices.',
    requiredSkills: ['Talent Acquisition', 'HRIS', 'Employee Relations', 'Onboarding', 'Performance Management', 'Labor Law Compliance'],
    preferredSkills: ['Workday', 'SHRM-CP', 'Compensation & Benefits', 'Applicant Tracking Systems (ATS)'],
    createdAt: '2026-09-16T10:00:00Z',
    active: true
  },
  {
    id: 'job-del-data',
    companyId: 'deloitte',
    title: 'Data Analyst',
    department: 'Data & Analytics',
    location: 'Hyderabad, India (Hybrid)',
    type: 'Full-Time',
    requiredExperience: '1-3 years',
    minExperienceYears: 1,
    education: 'B.S. / B.Tech in Computer Science, Statistics, or Mathematics',
    description: 'Deliver actionable insights using SQL, Python data manipulation, statistical modeling, and interactive Power BI / Tableau dashboards.',
    requiredSkills: ['SQL', 'Python', 'Power BI', 'Excel', 'Data Modeling', 'Statistics'],
    preferredSkills: ['Tableau', 'Snowflake', 'Pandas', 'ETL Pipelines'],
    createdAt: '2026-09-20T11:30:00Z',
    active: true
  },
  {
    id: 'job-jpm-swe',
    companyId: 'jpmorgan',
    title: 'Software Engineer - Core Systems',
    department: 'Software Engineering',
    location: 'New York, NY / Jersey City',
    type: 'Full-Time',
    requiredExperience: '3+ years',
    minExperienceYears: 3,
    education: 'B.S. or M.S. in Computer Science or Software Engineering',
    description: 'Engineer low-latency transaction execution platforms, trade risk calculators, and real-time streaming architectures.',
    requiredSkills: ['Java', 'Spring Boot', 'SQL', 'Apache Kafka', 'Multithreading & Concurrency', 'Data Structures & Algorithms (DSA)'],
    preferredSkills: ['Kubernetes', 'AWS', 'Microservices', 'System Design'],
    createdAt: '2026-09-10T09:00:00Z',
    active: true
  },
  {
    id: 'job-jpm-fin',
    companyId: 'jpmorgan',
    title: 'Financial Analyst (FP&A)',
    department: 'Finance & Accounting',
    location: 'New York, NY / London',
    type: 'Full-Time',
    requiredExperience: '2+ years',
    minExperienceYears: 2,
    education: 'B.Com / B.S. / MBA in Finance, Accounting, or CFA',
    description: 'Own financial modeling, budgeting, GAAP/IFRS reporting, variance analysis, and risk management for corporate divisions.',
    requiredSkills: ['Financial Modeling', 'GAAP', 'Excel', 'FP&A', 'Budgeting & Forecasting', 'Risk Management'],
    preferredSkills: ['SAP FICO', 'IFRS', 'Auditing', 'Valuation'],
    createdAt: '2026-09-18T10:00:00Z',
    active: true
  },
  {
    id: 'job-msft-swe',
    companyId: 'microsoft',
    title: 'Software Development Engineer II',
    department: 'Software Engineering',
    location: 'Redmond, WA / Hybrid',
    type: 'Full-Time',
    requiredExperience: '3+ years',
    minExperienceYears: 3,
    education: 'Bachelor’s degree in Computer Science, Engineering, or related field',
    description: 'Build enterprise-grade developer tooling, cloud-native SDKs, and automated CI/CD microservices integrated with Azure.',
    requiredSkills: ['C#', '.NET Core', 'TypeScript', 'Object-Oriented Programming (OOP)', 'Data Structures & Algorithms (DSA)', 'Git'],
    preferredSkills: ['Microsoft Azure', 'Docker', 'GraphQL', 'Microservices'],
    createdAt: '2026-09-05T10:00:00Z',
    active: true
  },
  {
    id: 'job-goog-mkt',
    companyId: 'google',
    title: 'Growth Marketing Manager',
    department: 'Marketing & Growth',
    location: 'Mountain View, CA / Hybrid',
    type: 'Full-Time',
    requiredExperience: '3+ years',
    minExperienceYears: 3,
    education: 'Bachelor’s or MBA in Marketing, Communications, or Business',
    description: 'Drive user acquisition, SEO/SEM strategy, paid media campaigns, and conversion optimization across cloud product lines.',
    requiredSkills: ['SEO / SEM', 'Google Analytics', 'Content Strategy', 'Campaign Management', 'CRM', 'Lead Generation'],
    preferredSkills: ['HubSpot', 'Paid Media (PPC)', 'Brand Management', 'A/B Testing'],
    createdAt: '2026-09-08T10:00:00Z',
    active: true
  }
];

export const INITIAL_CANDIDATES: Candidate[] = [];
