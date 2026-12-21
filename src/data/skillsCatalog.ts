export interface SkillCategory {
  category: string;
  department: string;
  skills: string[];
}

export interface DepartmentTemplate {
  name: string;
  defaultEducation: string;
  defaultExperience: string;
  minExperienceYears: number;
  sampleRequiredSkills: string[];
  samplePreferredSkills: string[];
}

export const DEPARTMENT_TEMPLATES: DepartmentTemplate[] = [
  {
    name: 'Software Engineering',
    defaultEducation: 'B.Tech / B.E. / B.S. in Computer Science, IT, or equivalent',
    defaultExperience: '2+ years',
    minExperienceYears: 2,
    sampleRequiredSkills: ['Java', 'Python', 'SQL', 'Git', 'REST APIs', 'Data Structures & Algorithms (DSA)'],
    samplePreferredSkills: ['Docker', 'AWS', 'TypeScript', 'Microservices']
  },
  {
    name: 'Human Resources',
    defaultEducation: 'Bachelor’s or MBA in Human Resources, Business Administration, or Psychology',
    defaultExperience: '2+ years',
    minExperienceYears: 2,
    sampleRequiredSkills: ['Talent Acquisition', 'HRIS', 'Employee Relations', 'Onboarding', 'Performance Management', 'Labor Law Compliance'],
    samplePreferredSkills: ['Workday', 'SHRM-CP', 'Compensation & Benefits', 'Employer Branding']
  },
  {
    name: 'Data & Analytics',
    defaultEducation: 'B.S. / M.S. in Data Science, Statistics, Computer Science, or Mathematics',
    defaultExperience: '2+ years',
    minExperienceYears: 2,
    sampleRequiredSkills: ['Python', 'SQL', 'Machine Learning', 'Pandas', 'Statistics', 'Power BI'],
    samplePreferredSkills: ['PyTorch', 'Tableau', 'Snowflake', 'ETL Pipelines']
  },
  {
    name: 'Finance & Accounting',
    defaultEducation: 'B.Com / MBA in Finance, CPA, CFA, or Chartered Accountant',
    defaultExperience: '2+ years',
    minExperienceYears: 2,
    sampleRequiredSkills: ['Financial Modeling', 'GAAP', 'Auditing', 'Excel', 'FP&A', 'Risk Management'],
    samplePreferredSkills: ['SAP FICO', 'QuickBooks', 'IFRS', 'Tax Compliance']
  },
  {
    name: 'Marketing & Growth',
    defaultEducation: 'Bachelor’s or MBA in Marketing, Communications, or Business',
    defaultExperience: '2+ years',
    minExperienceYears: 2,
    sampleRequiredSkills: ['SEO / SEM', 'Google Analytics', 'Content Strategy', 'Campaign Management', 'CRM', 'Copywriting'],
    samplePreferredSkills: ['HubSpot', 'Paid Media (PPC)', 'Brand Management', 'Email Marketing']
  },
  {
    name: 'Product & Operations',
    defaultEducation: 'Bachelor’s / MBA in Engineering, Operations, or Business Management',
    defaultExperience: '3+ years',
    minExperienceYears: 3,
    sampleRequiredSkills: ['Product Management', 'Agile / Scrum', 'Roadmapping', 'Stakeholder Management', 'Jira', 'OKRs'],
    samplePreferredSkills: ['Lean Six Sigma', 'Supply Chain', 'A/B Testing', 'Vendor Management']
  }
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    category: 'Programming Languages',
    department: 'Software Engineering',
    skills: [
      'Java', 'Python', 'C++', 'C#', 'Go', 'JavaScript', 'TypeScript',
      'Rust', 'PHP', 'Ruby', 'Swift', 'Kotlin', 'SQL', 'Shell / Bash', 'Scala', 'R'
    ]
  },
  {
    category: 'Backend & Frameworks',
    department: 'Software Engineering',
    skills: [
      'Spring Boot', 'Django', 'FastAPI', 'Node.js', 'Express.js', 'Flask',
      '.NET Core', 'Ruby on Rails', 'NestJS', 'GraphQL', 'REST APIs',
      'Microservices', 'gRPC', 'Apache Kafka', 'RabbitMQ', 'Celery', 'Hibernate'
    ]
  },
  {
    category: 'Frontend & UI',
    department: 'Software Engineering',
    skills: [
      'React', 'Next.js', 'Angular', 'Vue.js', 'Tailwind CSS', 'HTML5',
      'CSS3', 'Redux', 'Svelte', 'Webpack', 'Vite', 'Bootstrap', 'Jest', 'Cypress'
    ]
  },
  {
    category: 'Cloud & DevOps',
    department: 'Software Engineering',
    skills: [
      'AWS', 'Microsoft Azure', 'Google Cloud (GCP)', 'Docker', 'Kubernetes',
      'Terraform', 'CI/CD Pipelines', 'GitHub Actions', 'Jenkins', 'Ansible',
      'Linux', 'Prometheus', 'Grafana', 'Serverless', 'AWS ECS', 'AWS Lambda'
    ]
  },
  {
    category: 'Databases & Storage',
    department: 'Software Engineering',
    skills: [
      'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Elasticsearch',
      'Apache Cassandra', 'DynamoDB', 'SQLite', 'Snowflake', 'Oracle DB',
      'Firebase Firestore', 'Neo4j'
    ]
  },
  {
    category: 'Core CS & Methodologies',
    department: 'Software Engineering',
    skills: [
      'Data Structures & Algorithms (DSA)', 'Object-Oriented Programming (OOP)',
      'System Design', 'Multithreading & Concurrency', 'Database Systems (DBMS)',
      'Git', 'Agile / Scrum', 'Unit Testing', 'Design Patterns', 'Cybersecurity'
    ]
  },
  {
    category: 'Human Resources & Talent',
    department: 'Human Resources',
    skills: [
      'Talent Acquisition', 'Full-Cycle Recruiting', 'HRIS', 'Workday', 'BambooHR',
      'ADP Payroll', 'Employee Relations', 'Onboarding', 'Performance Management',
      'Compensation & Benefits', 'Labor Law Compliance', 'SHRM-CP', 'PHR',
      'Applicant Tracking Systems (ATS)', 'Diversity & Inclusion', 'Learning & Development',
      'Succession Planning', 'Employer Branding', 'Conflict Resolution', 'HR Analytics'
    ]
  },
  {
    category: 'AI, Machine Learning & Data',
    department: 'Data & Analytics',
    skills: [
      'Machine Learning', 'Deep Learning', 'PyTorch', 'TensorFlow',
      'Natural Language Processing (NLP)', 'Large Language Models (LLMs)',
      'Computer Vision', 'Pandas', 'NumPy', 'Scikit-Learn', 'Power BI',
      'Tableau', 'ETL Pipelines', 'Apache Spark', 'Hugging Face', 'LangChain',
      'Statistics', 'Data Modeling', 'A/B Testing'
    ]
  },
  {
    category: 'Finance & Accounting',
    department: 'Finance & Accounting',
    skills: [
      'Financial Modeling', 'GAAP', 'IFRS', 'Auditing', 'Tax Compliance',
      'FP&A', 'QuickBooks', 'SAP FICO', 'Excel', 'Valuation',
      'Risk Management', 'Budgeting & Forecasting', 'Accounts Payable / Receivable',
      'CPA', 'CFA', 'Corporate Finance'
    ]
  },
  {
    category: 'Marketing & Growth',
    department: 'Marketing & Growth',
    skills: [
      'SEO / SEM', 'Google Analytics', 'Content Strategy', 'HubSpot', 'CRM',
      'Paid Media (PPC)', 'Social Media Marketing', 'Copywriting',
      'Brand Management', 'Email Marketing', 'Campaign Management',
      'Lead Generation', 'Market Research', 'Conversion Rate Optimization'
    ]
  },
  {
    category: 'Product & Operations',
    department: 'Product & Operations',
    skills: [
      'Product Management', 'Roadmapping', 'Stakeholder Management', 'Jira',
      'OKRs', 'Lean Six Sigma', 'Supply Chain', 'Vendor Management',
      'Process Improvement', 'Project Management', 'User Research', 'KPI Tracking'
    ]
  }
];

export const ALL_PRESET_SKILLS = Array.from(
  new Set(SKILL_CATEGORIES.flatMap(c => c.skills))
).sort();
