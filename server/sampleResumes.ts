export interface SampleResumeItem {
  id: string;
  candidateName: string;
  targetRole: string;
  expectedOutcome: string;
  fileName: string;
  fileType: string;
  content: string;
}

export const SAMPLE_RESUMES: SampleResumeItem[] = [
  {
    id: 'sample-01',
    candidateName: 'Applicant Profile #101',
    targetRole: 'Software Engineer',
    expectedOutcome: 'High Shortlist (88%) - Strong Java, Python, SQL, DSA, Tier-1 STEM',
    fileName: 'Candidate_Profile_101.txt',
    fileType: 'text/plain',
    content: `APPLICANT PROFILE #101
Email: applicant.101@candidate-mail.com | Phone: +1 (555) 019-4821 | Location: Tech Hub / Hybrid
Portfolio: candidate101.dev | Code: github.com/applicant-101

EDUCATION
National Institute of Technology (2019 - 2023)
Bachelor of Technology in Computer Science and Engineering
CGPA: 8.7 / 10.0

CORE SKILLS
Programming Languages: Java (Core Java, OOP, Collections, Multithreading), Python, SQL, C++
Core CS: Data Structures & Algorithms (DSA), Object-Oriented Programming (OOP), Database Systems (DBMS), Git, Linux
Frameworks & Databases: MySQL, PostgreSQL, Flask, RESTful APIs

PROFESSIONAL EXPERIENCE
Associate Software Developer | Cloud Systems Inc. (July 2023 - Present)
- Engineered backend microservices in Java and Python for customer data ingestion handling 5,000+ daily events.
- Optimized complex SQL queries and relational indexing, decreasing API endpoint latency by 28%.
- Utilized Git for team branch management, code reviews, and CI/CD automated deployments.
- Implemented robust OOP principles and modular design patterns reducing code churn.

Software Engineering Intern | Fintech Solutions (Jan 2023 - June 2023)
- Implemented transactional verification modules in Java with strict ACID validation.
- Assisted in database schema migrations and unit test coverage using JUnit and mockito.

KEY PROJECTS
Distributed E-Commerce Order Management API:
- Built a resilient backend architecture supporting 5,000 requests/sec with ACID compliance in Java and MySQL.
- Designed schema with relational integrity and normalized database entities.

Automated Log Analyzer & Anomaly Detector:
- Developed automated log parsing scripts in Python with SQL storage, detecting anomalous database connection drops.

CERTIFICATIONS
- Oracle Certified Associate, Java Programmer
- HackerRank Problem Solving (Advanced) 5-Star Badge`
  },
  {
    id: 'sample-02',
    candidateName: 'Applicant Profile #102',
    targetRole: 'Software Engineer / Cloud Backend',
    expectedOutcome: 'Exceptional Shortlist (95%) - All core + AWS, Docker, Spring Boot',
    fileName: 'Candidate_Profile_102.txt',
    fileType: 'text/plain',
    content: `APPLICANT PROFILE #102
Email: applicant.102@candidate-mail.com | Phone: +1 (555) 018-9321 | Location: Tech Hub / Hybrid
Portfolio: candidate102.dev | LinkedIn: linkedin.com/in/applicant-102

SUMMARY
Software Engineer with 3.5 years of experience architecting cloud-native microservices in Java Spring Boot, Python, and AWS. Certified AWS Solutions Architect.

EDUCATION
University College of Engineering (2018 - 2022)
B.E in Information Technology | CGPA: 8.9 / 10.0

TECHNICAL SKILLS
- Languages: Java (Java 17, 21), Python, SQL, Go (Basic)
- Core Concepts: DSA, Object Oriented Design (OOP), System Architecture, Git, Concurrency
- Frameworks & Cloud: Spring Boot, Spring Cloud, AWS (ECS, S3, RDS, Lambda), Docker, Microservices, REST APIs
- Databases: PostgreSQL, MySQL, Redis

EXPERIENCE
Software Engineer II | Global Tech Services (Aug 2022 - Present)
- Architected containerized microservices in Java Spring Boot deployed on AWS ECS cluster.
- Designed relational database models in PostgreSQL, implementing partitioning and read replicas.
- Integrated automated GitOps pipelines reducing deployment times by 40%.

Cloud Engineering Intern | Enterprise Cloud Labs (Jan 2022 - June 2022)
- Provisioned AWS cloud infrastructure via Terraform and built Python automation scripts.

PROJECTS
Cloud-Native Telemetry Pipeline:
- Engineered high-throughput microservices cluster in Java Spring Boot handling 20,000 events/sec with Redis cache.

CERTIFICATIONS
- AWS Certified Solutions Architect – Associate
- Spring Certified Professional 2024`
  },
  {
    id: 'sample-03',
    candidateName: 'Applicant Profile #103',
    targetRole: 'Software Engineer',
    expectedOutcome: 'Under Review (64%) - Python & Web okay, missing Java & formal DSA',
    fileName: 'Candidate_Profile_103.txt',
    fileType: 'text/plain',
    content: `APPLICANT PROFILE #103
Location: Midwest Tech Center | applicant.103@candidate-mail.com | (555) 019-2831

OBJECTIVE
Software developer with 1.4 years of practical experience building Python web applications and REST APIs seeking software engineering role.

EDUCATION
State Technical University (2020 - 2024)
B.S. in Computer Science | GPA: 3.4 / 4.0

TECHNICAL SKILLS
Languages: Python, JavaScript, HTML, CSS, SQL (SQLite, PostgreSQL)
Tools & Frameworks: Django, FastAPI, Git, Postman, Linux

WORK EXPERIENCE
Junior Python Developer | Web Applications LLC (June 2024 - Present)
- Developed REST APIs using Python Django and FastAPI for client portals.
- Managed PostgreSQL database queries and regular schema updates.
- Collaborated using Git for version control and bug triage.

PROJECTS
Inventory Tracking Web App:
- Built an internal inventory management portal using Django and SQLite.
- Integrated role-based user authentication and order tracking.

CERTIFICATIONS
- Python Certified Associate Programmer (PCAP)`
  },
  {
    id: 'sample-04',
    candidateName: 'Applicant Profile #104',
    targetRole: 'Software Engineer',
    expectedOutcome: 'Rejected (36%) - Missing Java, Python, DSA, OOP, Diploma qualification',
    fileName: 'Candidate_Profile_104.txt',
    fileType: 'text/plain',
    content: `APPLICANT PROFILE #104
Location: Metro District | applicant.104@candidate-mail.com | +1 (555) 011-3456

CAREER OBJECTIVE
Web designer looking for entry level IT position.

EDUCATION
Community Vocational Institute (2021 - 2023)
Diploma in Computer Applications (Pass)

SKILLS
HTML5, CSS3, Theme Customization, Basic PHP, MySQL, jQuery

EXPERIENCE
Freelance Web Designer | Self-Employed (7 months)
- Built marketing landing pages for local retail shops.
- Edited CSS styling and updated website text.

PROJECTS
Local Business Website:
- Created responsive pages using PHP and CSS contact forms.`
  },
  {
    id: 'sample-05',
    candidateName: 'Applicant Profile #105',
    targetRole: 'Software Engineer',
    expectedOutcome: 'Shortlisted (84%) - Strong Java/Python/SQL, Docker, Banking domain',
    fileName: 'Candidate_Profile_105.txt',
    fileType: 'text/plain',
    content: `APPLICANT PROFILE #105
Location: Tech Metro | applicant.105@candidate-mail.com | +1 (555) 014-9440

EDUCATION
Institute of Technology (2019 - 2023)
B.Tech in Information Technology | CGPA: 8.4 / 10.0

TECHNICAL SKILLS
Languages: Java, Python, SQL, C++
Concepts: Object-Oriented Programming (OOP), Git, Database Systems, Linux
DevOps & Tools: Docker, REST APIs, PostgreSQL, JIRA

EXPERIENCE
Software Development Associate | Financial Core Services (July 2023 - Present)
- Engineered backend processing routines in Java for financial messaging systems.
- Built Python data extraction scripts and deployed Dockerized services in staging.
- Managed database schemas and indexed SQL tables in PostgreSQL.

Software Intern | Tech Systems Corp (Jan 2023 - June 2023)
- Contributed to Java unit test coverage and git branching strategies.

PROJECTS
Banking Ledger Reconciliation System:
- Engineered transactional balance validator processing ledger logs using Java, PostgreSQL, and Docker.

CERTIFICATIONS
- Docker Certified Associate (DCA)`
  },
  {
    id: 'sample-06',
    candidateName: 'Applicant Profile #106',
    targetRole: 'Software Engineer',
    expectedOutcome: 'Rejected (28%) - Marketing background, zero engineering skills',
    fileName: 'Candidate_Profile_106.txt',
    fileType: 'text/plain',
    content: `APPLICANT PROFILE #106
Location: Metro City | applicant.106@candidate-mail.com | +1 (555) 019-9988

PROFILE
Content and digital marketing specialist with 2.5 years of experience in copywriting, SEO, and social media analytics.

EDUCATION
Metropolitan University (2018 - 2021)
Bachelor of Arts in English Literature

SKILLS
Content Writing, SEO, Social Media Marketing, Analytics, Basic HTML, Canva

EXPERIENCE
SEO Content Specialist | Digital Media Agency (2.5 years)
- Executed on-page SEO, blog writing, and keyword research.
- Monitored web traffic metrics and organic search trends.

CERTIFICATIONS
- Inbound Marketing Certification`
  }
];
