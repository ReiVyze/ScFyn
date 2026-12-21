import { Company, JobProfile, Candidate } from '../src/types/index.ts';

export const INITIAL_COMPANIES: Company[] = [
  {
    id: 'deloitte',
    name: 'Deloitte',
    logo: 'D',
    color: '#86bc25', // Deloitte Green
    industry: 'Consulting & Technology Services',
    location: 'Global / New York / Bengaluru',
    website: 'https://www.deloitte.com',
    recruiterEmail: 'recruiter@deloitte.com',
    recruiterName: 'Deloitte Talent Team',
    password: 'deloitte123',
    description: 'Global provider of audit, consulting, financial advisory, risk management, and tax services.'
  },
  {
    id: 'jpmorgan',
    name: 'JPMorgan Chase',
    logo: 'JPM',
    color: '#0a2f64', // JPM Blue
    industry: 'Investment Banking & Financial Services',
    location: 'New York / London / Mumbai',
    website: 'https://www.jpmorganchase.com',
    recruiterEmail: 'recruiter@jpmorgan.com',
    recruiterName: 'JPMorgan Recruiting Team',
    password: 'jpmorgan123',
    description: 'Leading global financial services firm and one of the largest banking institutions in the United States.'
  },
  {
    id: 'virtusa',
    name: 'Virtusa',
    logo: 'V',
    color: '#f36f21',
    industry: 'Digital Business Transformation',
    location: 'Southborough, MA / Hyderabad',
    website: 'https://www.virtusa.com',
    recruiterEmail: 'recruiter@virtusa.com',
    recruiterName: 'Virtusa Talent Team',
    password: 'virtusa123',
    description: 'Global provider of digital business strategy, digital engineering, and IT services.'
  },
  {
    id: 'tcs',
    name: 'TCS',
    logo: 'TCS',
    color: '#00539c',
    industry: 'IT Services & Consulting',
    location: 'Mumbai / Global',
    website: 'https://www.tcs.com',
    recruiterEmail: 'recruiter@tcs.com',
    recruiterName: 'TCS Talent Acquisition',
    password: 'tcs123',
    description: 'Tata Consultancy Services is an Indian multinational IT services and consulting enterprise.'
  },
  {
    id: 'infosys',
    name: 'Infosys',
    logo: 'INF',
    color: '#007cc3',
    industry: 'Next-Generation Digital Services',
    location: 'Bengaluru / Worldwide',
    website: 'https://www.infosys.com',
    recruiterEmail: 'recruiter@infosys.com',
    recruiterName: 'Infosys Recruitment Team',
    password: 'infosys123',
    description: 'Global leader in next-generation digital services and consulting across 56 countries.'
  },
  {
    id: 'accenture',
    name: 'Accenture',
    logo: 'ACN',
    color: '#a100ff',
    industry: 'Management & Technology Consulting',
    location: 'Dublin / Global',
    website: 'https://www.accenture.com',
    recruiterEmail: 'recruiter@accenture.com',
    recruiterName: 'Accenture Talent Team',
    password: 'accenture123',
    description: 'Global professional services company with leading capabilities in digital, cloud and security.'
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    logo: 'MSFT',
    color: '#00a4ef',
    industry: 'Technology & Cloud Computing',
    location: 'Redmond, WA / Global',
    website: 'https://www.microsoft.com',
    recruiterEmail: 'recruiter@microsoft.com',
    recruiterName: 'Microsoft Talent Team',
    password: 'microsoft123',
    description: 'Empowering every person and organization on the planet to achieve more with Azure, AI, and developer tools.'
  },
  {
    id: 'google',
    name: 'Google',
    logo: 'GOOG',
    color: '#4285f4',
    industry: 'Internet & Artificial Intelligence',
    location: 'Mountain View, CA / Worldwide',
    website: 'https://about.google',
    recruiterEmail: 'recruiter@google.com',
    recruiterName: 'Google Staffing Team',
    password: 'google123',
    description: 'Organizing the world’s information and making it universally accessible and useful.'
  }
];

export const INITIAL_JOBS: JobProfile[] = [
  // Deloitte Jobs
  {
    id: 'job-del-01',
    companyId: 'deloitte',
    title: 'Software Engineer',
    department: 'Technology Consulting',
    location: 'Bengaluru, India (Hybrid)',
    type: 'Full-Time',
    requiredExperience: '2+ years',
    minExperienceYears: 2,
    education: 'B.Tech / B.E in CS / IT or equivalent STEM degree',
    description: 'Join Deloitte Technology Consulting to build scalable enterprise microservices, high-throughput backend APIs, and modern data processing engines for Fortune 500 clients. You will work across distributed systems, database query tuning, and cloud deployment pipelines.',
    requiredSkills: ['Java', 'Python', 'SQL', 'DSA', 'OOP', 'Git'],
    preferredSkills: ['Spring Boot', 'AWS', 'Docker', 'Microservices', 'REST APIs'],
    createdAt: '2026-09-15T10:00:00Z',
    active: true
  },
  {
    id: 'job-del-02',
    companyId: 'deloitte',
    title: 'Data Analyst',
    department: 'Analytics & Cognitive',
    location: 'Hyderabad, India (Hybrid)',
    type: 'Full-Time',
    requiredExperience: '1-3 years',
    minExperienceYears: 1,
    education: 'B.S / B.Tech in Computer Science, Statistics, or Math',
    description: 'Looking for a curious Data Analyst proficient in SQL, Python data manipulation, statistical modeling, and interactive PowerBI/Tableau dashboard storytelling to deliver actionable strategic insights.',
    requiredSkills: ['SQL', 'Python', 'Power BI', 'Excel', 'Data Modeling', 'Statistics'],
    preferredSkills: ['Tableau', 'Snowflake', 'Pandas', 'ETL Pipelines'],
    createdAt: '2026-09-20T11:30:00Z',
    active: true
  },
  {
    id: 'job-del-03',
    companyId: 'deloitte',
    title: 'AI/ML Engineer',
    department: 'Artificial Intelligence Practice',
    location: 'New York, NY (Hybrid)',
    type: 'Full-Time',
    requiredExperience: '3+ years',
    minExperienceYears: 3,
    education: 'M.S / B.Tech in Computer Science, AI, or Machine Learning',
    description: 'Engineer and deploy production LLM pipelines, retrieval-augmented generation (RAG) architectures, and fine-tuned predictive machine learning models across enterprise scale cloud infrastructures.',
    requiredSkills: ['Python', 'PyTorch', 'NLP', 'TensorFlow', 'Machine Learning', 'API Development'],
    preferredSkills: ['LangChain', 'Vector Databases', 'AWS SageMaker', 'Docker'],
    createdAt: '2026-09-22T14:15:00Z',
    active: true
  },
  // JPMorgan Chase Jobs
  {
    id: 'job-jpm-01',
    companyId: 'jpmorgan',
    title: 'Software Engineer - Financial Core Systems',
    department: 'Corporate & Investment Bank Tech',
    location: 'New York, NY / Jersey City',
    type: 'Full-Time',
    requiredExperience: '3+ years',
    minExperienceYears: 3,
    education: 'B.S. or M.S. in Computer Science, Software Engineering, or related technical field',
    description: 'Engineer ultra-low-latency transaction execution platforms, trade risk calculators, and real-time streaming architectures handling billions in daily transaction volume.',
    requiredSkills: ['Java', 'Spring Boot', 'SQL', 'Kafka', 'Multithreading', 'Data Structures'],
    preferredSkills: ['Kubernetes', 'AWS', 'Microservices', 'Distributed Systems'],
    createdAt: '2026-09-10T09:00:00Z',
    active: true
  },
  {
    id: 'job-jpm-02',
    companyId: 'jpmorgan',
    title: 'Quantitative Analyst',
    department: 'Quantitative Research',
    location: 'London, UK / Hybrid',
    type: 'Full-Time',
    requiredExperience: '2+ years',
    minExperienceYears: 2,
    education: 'Master’s or PhD in Financial Mathematics, Physics, or CS',
    description: 'Design mathematical pricing models, algorithmic trading strategies, and portfolio optimization simulations using high-performance Python and C++.',
    requiredSkills: ['Python', 'C++', 'Stochastic Calculus', 'Time Series Analysis', 'SQL'],
    preferredSkills: ['Pandas', 'NumPy', 'Risk Analytics', 'Git'],
    createdAt: '2026-09-18T10:00:00Z',
    active: true
  },
  // Virtusa Jobs
  {
    id: 'job-vir-01',
    companyId: 'virtusa',
    title: 'Java Full Stack Developer',
    department: 'Digital Engineering',
    location: 'Hyderabad, India',
    type: 'Full-Time',
    requiredExperience: '2+ years',
    minExperienceYears: 2,
    education: 'B.Tech/B.E in Computer Science or Information Technology',
    description: 'Develop responsive frontends in React or Angular combined with resilient microservices backends using Java and Spring Cloud.',
    requiredSkills: ['Java', 'Spring Boot', 'React', 'JavaScript', 'SQL', 'REST APIs'],
    preferredSkills: ['Docker', 'AWS', 'TypeScript', 'Jest'],
    createdAt: '2026-09-14T08:00:00Z',
    active: true
  },
  // Google Jobs
  {
    id: 'job-goog-01',
    companyId: 'google',
    title: 'Software Engineer III',
    department: 'Core Infrastructure',
    location: 'Mountain View, CA / Remote',
    type: 'Full-Time',
    requiredExperience: '4+ years',
    minExperienceYears: 4,
    education: 'B.S., M.S., or equivalent experience in Computer Science',
    description: 'Work on planetary scale distributed storage, high-throughput RPC pipelines, and low-latency global systems powering search and cloud services.',
    requiredSkills: ['C++', 'Go', 'Python', 'Distributed Systems', 'Algorithms', 'System Design'],
    preferredSkills: ['Kubernetes', 'gRPC', 'Linux Kernel', 'Cloud Architecture'],
    createdAt: '2026-09-01T10:00:00Z',
    active: true
  },
  // Microsoft Jobs
  {
    id: 'job-msft-01',
    companyId: 'microsoft',
    title: 'Software Development Engineer II',
    department: 'Azure Developer Division',
    location: 'Redmond, WA / Hybrid',
    type: 'Full-Time',
    requiredExperience: '3+ years',
    minExperienceYears: 3,
    education: 'Bachelor’s degree in Computer Science, Engineering or related field',
    description: 'Build enterprise-grade developer tooling, cloud-native SDKs, and automated CI/CD microservices integrated with Azure Cloud.',
    requiredSkills: ['C#', '.NET Core', 'TypeScript', 'Cloud Architecture', 'OOP', 'Data Structures'],
    preferredSkills: ['Azure DevOps', 'Docker', 'GraphQL', 'Microservices'],
    createdAt: '2026-09-05T10:00:00Z',
    active: true
  }
];

export const INITIAL_CANDIDATES: Candidate[] = [];
