export interface SkillCategory {
  category: string;
  skills: string[];
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    category: 'Programming Languages',
    skills: [
      'Java', 'Python', 'C++', 'C#', 'Go', 'JavaScript', 'TypeScript', 
      'Rust', 'PHP', 'Ruby', 'Swift', 'Kotlin', 'SQL', 'Shell / Bash', 'Scala', 'R'
    ]
  },
  {
    category: 'Backend & Frameworks',
    skills: [
      'Spring Boot', 'Django', 'FastAPI', 'Node.js', 'Express.js', 'Flask', 
      '.NET Core', 'Ruby on Rails', 'NestJS', 'GraphQL', 'REST APIs', 
      'Microservices', 'gRPC', 'Apache Kafka', 'RabbitMQ', 'Celery', 'Hibernate'
    ]
  },
  {
    category: 'Frontend & UI',
    skills: [
      'React', 'Next.js', 'Angular', 'Vue.js', 'Tailwind CSS', 'HTML5', 
      'CSS3', 'Redux', 'Svelte', 'Webpack', 'Vite', 'Bootstrap', 'Jest', 'Cypress'
    ]
  },
  {
    category: 'Cloud & DevOps',
    skills: [
      'AWS', 'Microsoft Azure', 'Google Cloud (GCP)', 'Docker', 'Kubernetes', 
      'Terraform', 'CI/CD Pipelines', 'GitHub Actions', 'Jenkins', 'Ansible', 
      'Linux', 'Prometheus', 'Grafana', 'Serverless', 'AWS ECS', 'AWS Lambda'
    ]
  },
  {
    category: 'Databases & Storage',
    skills: [
      'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Elasticsearch', 
      'Apache Cassandra', 'DynamoDB', 'SQLite', 'Snowflake', 'Oracle DB', 
      'Firebase Firestore', 'Neo4j'
    ]
  },
  {
    category: 'AI, Machine Learning & Data',
    skills: [
      'Machine Learning', 'Deep Learning', 'PyTorch', 'TensorFlow', 
      'Natural Language Processing (NLP)', 'Large Language Models (LLMs)', 
      'Computer Vision', 'Pandas', 'NumPy', 'Scikit-Learn', 'Power BI', 
      'Tableau', 'ETL Pipelines', 'Apache Spark', 'Hugging Face', 'LangChain'
    ]
  },
  {
    category: 'Core CS & Methodologies',
    skills: [
      'Data Structures & Algorithms (DSA)', 'Object-Oriented Programming (OOP)', 
      'System Design', 'Multithreading & Concurrency', 'Database Systems (DBMS)', 
      'Git', 'Agile / Scrum', 'Unit Testing', 'Design Patterns', 'Cybersecurity'
    ]
  }
];

export const ALL_PRESET_SKILLS = Array.from(
  new Set(SKILL_CATEGORIES.flatMap(c => c.skills))
).sort();
