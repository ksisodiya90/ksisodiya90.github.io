import type { ThemeSlug } from '../astryx-themes';
import { formatCareerYears } from '../utils/helpers';

export type PageRoute = 'overview' | 'experience' | 'contact';

export type SkillCategory =
  | 'all'
  | 'backend'
  | 'aws'
  | 'frontend'
  | 'testing'
  | 'data'
  | 'ai';

export type RoleFilter = 'all' | 'trelleborg' | 'tcs' | 'msu';

export type SystemId =
  | 'graphql-platform'
  | 'telemetry-pipeline'
  | 'test-harness'
  | 'maritime-alert-map';

export interface SkillItem {
  label: string;
  key: string;
}

export interface SkillGroup {
  id: Exclude<SkillCategory, 'all'>;
  title: string;
  skills: SkillItem[];
  supporting?: string[];
}

export interface SystemStep {
  label: string;
  nodes: string[];
  edges: string[];
  text: string;
}

export interface SystemItem {
  id: SystemId;
  indexLabel: string;
  kicker: string;
  stackLabel: string;
  title: string;
  description: string;
  leftLabel: string;
  leftText: string;
  rightLabel: string;
  rightText: string;
  cardTags: string[];
  tags: string[];
  steps: SystemStep[];
}

export interface RoleBullet {
  id: string;
  text: string;
  keywords: string[];
  systemId?: SystemId;
}

export interface RoleEntry {
  id: Exclude<RoleFilter, 'all'>;
  company: string;
  companyContext?: string;
  title: string;
  period: string;
  tenureStart?: string;
  durationLabel?: string;
  location: string;
  bullets: RoleBullet[];
  tags: string[];
}

export interface CredentialItem {
  title: string;
  org: string;
  meta: string;
}

export interface ThemeMeta {
  slug: ThemeSlug;
  name: string;
  tagline: string;
  typography: string;
}

export const CAREER_START_YM = '2021-08';

export function getExperienceYearsLabel(): string {
  const years = formatCareerYears(CAREER_START_YM).replace('years', 'Years');
  return `${years} Experience`;
}

export const PROFILE = {
  name: 'Karan Sisodiya',
  role: 'Backend & AWS Cloud Software Engineer',
  targetLine:
    'Targeting Senior Backend & Cloud Engineering roles · Remote (India / EU / Global) or Hybrid',
  location: 'Ahmedabad, Gujarat, India',
  specialty: 'Go, AWS Serverless & CDK',
  email: 'ksisodiya90@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/ksisodiya90',
  linkedinHandle: 'linkedin.com/in/ksisodiya90',
  githubUrl: 'https://github.com/ksisodiya90',
  githubHandle: 'github.com/ksisodiya90',
  sourceUrl: 'https://github.com/ksisodiya90/ksisodiya90.github.io/tree/astryx-redesign',
  resumePdfPath: '/assets/Resume_Karan_Sisodiya.pdf',
  noticePeriod: '60 days',
  availability: 'Open to Senior Backend & Cloud roles · Remote / Hybrid · 60 days notice',
  workModes: 'Remote (India / EU / Global overlap) or Hybrid · Ahmedabad, India',
  summary:
    'Backend and AWS cloud engineer shipping multi-region Go serverless APIs, AWS CDK (Go) infrastructure, and containerized Java microservices. Focused on clean GraphQL architecture, pragmatic DynamoDB modeling, and automated CI quality gates with distributed India–EU product teams.',
} as const;

export function buildQuickSummary(): string {
  const years = formatCareerYears(CAREER_START_YM);
  return `Karan Sisodiya — Backend & AWS Cloud Software Engineer (${years})
Target Roles: Senior Backend & Cloud Engineering · Remote (India/EU/Global) or Hybrid · 60 days notice
Experience: Cloud Developer at Trelleborg Marine Systems (Jun 2025–Present) · Software Engineer at TCS (Aug 2021–May 2025) · MCA, MSU Baroda
Core Stack: Go, AWS Lambda, AppSync GraphQL, DynamoDB, Cognito, AWS CDK (Go), CloudFormation, MQTT, Java/Spring Boot, AWS EKS, React/TS
Links: https://ksisodiya90.github.io/ | https://www.linkedin.com/in/ksisodiya90 | https://github.com/ksisodiya90 | ksisodiya90@gmail.com`;
}

export const SKILL_CATEGORIES: { id: SkillCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'backend', label: 'Backend' },
  { id: 'aws', label: 'AWS Cloud' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'testing', label: 'Testing & CI/CD' },
  { id: 'data', label: 'Data & Integration' },
  { id: 'ai', label: 'AI-Assisted' },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'backend',
    title: 'Backend',
    skills: [
      { label: 'Go', key: 'go' },
      { label: 'GraphQL', key: 'graphql' },
      { label: 'AWS AppSync', key: 'aws-appsync' },
      { label: 'Java', key: 'java' },
      { label: 'Spring Boot', key: 'spring-boot' },
      { label: 'Apache Camel', key: 'apache-camel' },
    ],
    supporting: ['AWS SDK for Go v2', 'RESTful & SOAP APIs'],
  },
  {
    id: 'aws',
    title: 'AWS Cloud & IaC',
    skills: [
      { label: 'AWS Lambda', key: 'lambda' },
      { label: 'AWS CDK (Go)', key: 'aws-cdk' },
      { label: 'CloudFormation', key: 'cloudformation' },
      { label: 'Amazon Cognito', key: 'cognito' },
      { label: 'CloudFront / Route 53 / ACM', key: 'dns-cdn' },
      { label: 'Amazon EKS', key: 'eks' },
    ],
    supporting: ['S3', 'Secrets Manager', 'IAM'],
  },
  {
    id: 'frontend',
    title: 'Frontend',
    skills: [
      { label: 'React', key: 'react' },
      { label: 'TypeScript', key: 'typescript' },
      { label: 'Material UI', key: 'material-ui' },
    ],
    supporting: ['Vite', 'Apollo Client', 'GraphQL Code Generator', 'React Hook Form', 'Zod'],
  },
  {
    id: 'testing',
    title: 'Testing, Containers & CI/CD',
    skills: [
      { label: 'Go Testing & Testify', key: 'go-testing' },
      { label: 'GitLab CI/CD', key: 'gitlab-ci' },
      { label: 'Azure DevOps', key: 'azure-devops' },
      { label: 'Docker & Kubernetes', key: 'containers' },
      { label: 'SonarQube / DevSecOps', key: 'sonarqube' },
    ],
    supporting: ['Checkmarx', 'AquaScan', 'Postman / Bruno', 'Git & Make'],
  },
  {
    id: 'data',
    title: 'Databases & Integration',
    skills: [
      { label: 'DynamoDB (NoSQL)', key: 'dynamodb' },
      { label: 'MQTT (Mosquitto)', key: 'mqtt' },
      { label: 'External REST APIs', key: 'external-rest-apis' },
      { label: 'MS SQL Server', key: 'ms-sql-server' },
    ],
    supporting: ['MySQL'],
  },
  {
    id: 'ai',
    title: 'AI-Assisted Delivery',
    skills: [
      { label: 'Claude Code', key: 'claude-code' },
      { label: 'ChatGPT / Codex', key: 'chatgpt-codex' },
    ],
  },
];

export const CASE_STUDY = {
  kicker: '02 / ARCHITECTURE CASE STUDY',
  title: 'Username lookup without adding a DynamoDB GSI or data migration',
  systemId: 'graphql-platform' as SystemId,
  steps: [
    {
      label: '01 · The Problem',
      text: 'The license admin service required exact account lookup by both email and username across a multi-region global user table—without complicating write paths or blocking releases.',
      isOutcome: false,
    },
    {
      label: '02 · Trade-off Considered',
      text: 'Adding a DynamoDB Global Secondary Index on username introduces extra storage cost, write amplification on every user update, an online backfill migration, and dual-source drift risk across dev, test, and prod.',
      isOutcome: false,
    },
    {
      label: '03 · Decision & Scope Boundary',
      text: 'Reused Amazon Cognito’s existing username lookup directly—shipping exact-match admin search with zero new GSI and zero migration, appropriate for low-QPS internal admin traffic within Cognito rate limits.',
      isOutcome: true,
    },
  ],
};

export const SYSTEMS: SystemItem[] = [
  {
    id: 'graphql-platform',
    indexLabel: '01 · BACKEND & IAC',
    kicker: 'SYSTEM 1 OF 4 · GO + APPSYNC + AWS CDK',
    stackLabel: 'Go · AppSync · CDK',
    title: 'Multi-Region Serverless Go GraphQL Platform',
    description:
      'Go Lambda resolvers behind AWS AppSync for maritime Routes (versioning, pagination, SPX/XML export), Berths, Ports, Tugs, Flowlists, subscriptions, and licensing—provisioned with AWS CDK (Go).',
    leftLabel: 'Services & Domain Modules',
    leftText:
      'Built Go resolvers on AWS Lambda behind AppSync covering spatial geometry workflows (point, line, polygon, circle), maritime Routes (CRUD, versioning, pagination, SPX/XML export), Annotations, Newsletter, Berths, Ports, Tugs, Pilot Boarding Places, Flowlists, subscriptions, and license admin accounts.',
    rightLabel: 'DynamoDB, Cognito & CDK Architecture',
    rightText:
      'Defined global (shared auth, frontend) and regional (APIs, data) stacks in AWS CDK (Go) across 5 data regions (dev, test, prod), diagnosing CloudFormation, Route 53/ACM, and CloudFront deployments. Modeled DynamoDB keys, GSIs, and conditional writes; reused Cognito username lookup to avoid a redundant GSI and migration.',
    cardTags: ['Go', 'AppSync', 'DynamoDB', 'AWS CDK'],
    tags: ['Go', 'AWS AppSync', 'AWS Lambda', 'DynamoDB', 'Amazon Cognito', 'AWS CDK (Go)'],
    steps: [
      {
        label: '1. Auth & Lookup',
        nodes: ['n1'],
        edges: ['e1'],
        text: 'Amazon Cognito handles OTP login, token refresh, and exact username lookup—avoiding a redundant DynamoDB GSI and backfill migration.',
      },
      {
        label: '2. GraphQL API',
        nodes: ['n1', 'n2', 'n3'],
        edges: ['e1', 'e2'],
        text: 'AWS AppSync enforces authorization rules and dispatches queries and mutations against the global user table and regional resolvers.',
      },
      {
        label: '3. Go Resolvers',
        nodes: ['n3', 'n4'],
        edges: ['e3'],
        text: 'Go services on AWS Lambda execute marine domain logic with clean repository, dependency-injection, and unit-test patterns.',
      },
      {
        label: '4. DynamoDB & CDK',
        nodes: ['n4', 'n5'],
        edges: ['e4'],
        text: 'AWS CDK (Go) provisions global and regional stacks; DynamoDB persists records with partition/sort keys, GSIs, and conditional writes.',
      },
    ],
  },
  {
    id: 'telemetry-pipeline',
    indexLabel: '02 · TELEMETRY',
    kicker: 'SYSTEM 2 OF 4 · HYDRO-METEO STREAM',
    stackLabel: 'Go · Lambda · MQTT',
    title: 'Port of Rotterdam Telemetry Pipeline',
    description:
      'Go AWS Lambda ingesting external Port of Rotterdam hydro-meteo observations (wind, tide, current, water level), validating and standardizing payloads, and publishing live updates over Mosquitto MQTT.',
    leftLabel: 'External REST Ingestion',
    leftText:
      'Integrated the external Port of Rotterdam hydro-meteo REST APIs (wind, tide, current, and water-level observations) into the marine cloud platform.',
    rightLabel: 'Validation & MQTT Delivery',
    rightText:
      'Built a Go AWS Lambda that fetches observations, validates and standardizes metric units (e.g., cm to m for water-level readings), and publishes real-time updates downstream over Mosquitto MQTT.',
    cardTags: ['Go', 'AWS Lambda', 'MQTT', 'REST APIs'],
    tags: ['Go', 'AWS Lambda', 'MQTT (Mosquitto)', 'External REST APIs'],
    steps: [
      {
        label: '1. Ingest API',
        nodes: ['n1', 'n2'],
        edges: ['e1'],
        text: 'Go AWS Lambda polls Port of Rotterdam hydro-meteo REST endpoints for wind, tide, current, and water-level observations.',
      },
      {
        label: '2. Validate & Normalize',
        nodes: ['n2'],
        edges: [],
        text: 'Incoming payloads are validated, mapped to the internal schema, and standardized into consistent metric units.',
      },
      {
        label: '3. Publish MQTT',
        nodes: ['n2', 'n3'],
        edges: ['e2'],
        text: 'Standardized telemetry payloads are published to the Mosquitto MQTT broker for real-time fan-out.',
      },
      {
        label: '4. Live Product',
        nodes: ['n3', 'n4'],
        edges: ['e3'],
        text: 'Downstream marine cloud services consume live standardized telemetry for operational workflows.',
      },
    ],
  },
  {
    id: 'test-harness',
    indexLabel: '03 · QUALITY & CI',
    kicker: 'SYSTEM 3 OF 4 · API INTEGRATION CI',
    stackLabel: '~2 min Parallel CI',
    title: 'GraphQL API Integration Test Harness',
    description:
      'Reusable automated service and cross-user flow framework exercising 13 deployed GraphQL schemas and 3 roles on every GitLab MR—running in parallel (~2 min) with an HTML report.',
    leftLabel: 'Schema & Access Verification',
    leftText:
      'Co-developed a reusable integration test framework (started with Newsletter as proof of concept and expanded across 13 GraphQL schemas) verifying Cognito auth, role-based access across 3 roles, tenant isolation, and resource sharing against the deployed API.',
    rightLabel: 'OIDC CI Gate',
    rightText:
      'Wired into GitLab CI on every merge request using passwordless AWS OIDC authentication. Parallel execution completes in about 2 minutes and attaches a structured HTML report directly to the MR.',
    cardTags: ['GraphQL', '13 Schemas', '3 Roles', 'GitLab CI'],
    tags: ['GraphQL', '13 Schemas', '3 Roles', 'GitLab CI', 'AWS OIDC', 'HTML Report'],
    steps: [
      {
        label: '1. MR Trigger',
        nodes: ['n1', 'n2'],
        edges: ['e1'],
        text: 'Every GitLab merge request authenticates to AWS via OIDC and triggers the reusable integration test harness.',
      },
      {
        label: '2. Parallel Run',
        nodes: ['n2', 'n3'],
        edges: ['e2'],
        text: 'Service tests and cross-user authorization flows run in parallel, completing in about 2 minutes.',
      },
      {
        label: '3. Verify 13 Schemas',
        nodes: ['n3'],
        edges: [],
        text: 'Exercises 13 deployed AppSync GraphQL schemas across 3 roles, validating tenant isolation and resource sharing.',
      },
      {
        label: '4. HTML Report',
        nodes: ['n3', 'n4'],
        edges: ['e3'],
        text: 'Publishes a structured HTML test report attached to the merge request as a pre-merge quality gate.',
      },
    ],
  },
  {
    id: 'maritime-alert-map',
    indexLabel: '04 · FRONTEND MVP',
    kicker: 'SYSTEM 4 OF 4 · GMDE ALERT MAP',
    stackLabel: 'React · TS · Maps',
    title: 'GMDE Maritime Alert Map MVP',
    description:
      'Interactive React, TypeScript, and Material UI web app for Global Maritime Data Exchange (GMDE), plotting maritime alerts on Google Maps with geographic boundary filtering and alert creation.',
    leftLabel: 'Interactive Map Workflows',
    leftText:
      'Built an MVP web application for Global Maritime Data Exchange (GMDE) rendering maritime alerts on Google Maps with geographic boundary filtering and structured alert creation.',
    rightLabel: 'Frontend Stack & Delivery',
    rightText:
      'Engineered in React, TypeScript, and Material UI with automated static builds published via GitLab Pages.',
    cardTags: ['React', 'TypeScript', 'MUI', 'Google Maps'],
    tags: ['React', 'TypeScript', 'Material UI', 'Google Maps', 'GitLab Pages'],
    steps: [
      {
        label: '1. CI Deploy',
        nodes: ['n1', 'n2'],
        edges: ['e1'],
        text: 'GitLab CI builds and publishes the typed React/TypeScript bundle directly to GitLab Pages.',
      },
      {
        label: '2. Typed UI',
        nodes: ['n2'],
        edges: [],
        text: 'React, TypeScript, and Material UI power structured alert creation forms and map controls.',
      },
      {
        label: '3. Geo Filtering',
        nodes: ['n2', 'n3'],
        edges: ['e2'],
        text: 'Google Maps renders maritime alerts with interactive geographic boundary filtering.',
      },
    ],
  },
];

export const ROLES: RoleEntry[] = [
  {
    id: 'trelleborg',
    company: 'Trelleborg Marine Systems India',
    companyContext: 'Marine cloud software for port & vessel operations · India ↔ Denmark product team',
    title: 'Cloud Developer',
    period: 'Jun 2025 — Present',
    tenureStart: '2025-06',
    location: 'Ahmedabad · Denmark Product Team',
    bullets: [
      {
        id: 'tbg-graphql',
        text: 'Build Go services on AWS Lambda behind AppSync GraphQL APIs covering maritime Routes (CRUD, versioning, pagination, SPX/XML export), Annotations, Newsletter, Berths, Ports, Tugs, Pilot Boarding Places, Flowlists, subscriptions, and licensing.',
        keywords: ['go', 'lambda', 'aws-appsync', 'graphql', 'go-testing'],
        systemId: 'graphql-platform',
      },
      {
        id: 'tbg-auth-ddb',
        text: 'Implement Cognito OTP login, token refresh, and authorization rules; model DynamoDB tables (partition/sort keys, GSIs, conditional writes) with repository and DI patterns, reusing Cognito username lookup to avoid a new GSI and migration.',
        keywords: ['cognito', 'dynamodb', 'go', 'go-testing'],
      },
      {
        id: 'tbg-cdk',
        text: 'Define infrastructure as code with AWS CDK (Go) across global (shared auth, frontend) and regional (APIs, data) stacks; diagnose and resolve CloudFormation, AWS Certificate Manager (ACM), Route 53 DNS, and CloudFront deployment issues.',
        keywords: ['aws-cdk', 'cloudformation', 'dns-cdn', 'go'],
      },
      {
        id: 'tbg-mqtt',
        text: 'Integrate the Port of Rotterdam hydro-meteo observations API (wind, tide, current, water level) via a Go AWS Lambda that validates, standardizes units, and publishes live updates over Mosquitto MQTT.',
        keywords: ['go', 'lambda', 'mqtt', 'external-rest-apis'],
        systemId: 'telemetry-pipeline',
      },
      {
        id: 'tbg-harness',
        text: 'Co-build a reusable parallel GitLab CI integration test harness (started with Newsletter as proof of concept, now covering 13 deployed GraphQL schemas and 3 roles) running via AWS OIDC in ~2 minutes with an HTML report.',
        keywords: ['graphql', 'gitlab-ci', 'go-testing', 'cognito'],
        systemId: 'test-harness',
      },
      {
        id: 'tbg-gmde',
        text: 'Build the GMDE (Global Maritime Data Exchange) MVP web app in React, TypeScript, and Material UI plotting maritime alerts on Google Maps with geographic filtering and alert creation, deployed via GitLab Pages.',
        keywords: ['react', 'typescript', 'material-ui', 'gitlab-ci'],
        systemId: 'maritime-alert-map',
      },
      {
        id: 'tbg-collab',
        text: 'Collaborate daily with the Denmark-based product team across dev, test, and prod; resolve SonarQube findings, maintain OIDC GitLab pipelines, and accelerate delivery with Claude Code and Codex.',
        keywords: ['sonarqube', 'gitlab-ci', 'claude-code', 'chatgpt-codex'],
      },
    ],
    tags: [
      'Go',
      'AWS CDK (Go)',
      'AWS Lambda',
      'AWS AppSync',
      'DynamoDB',
      'Cognito',
      'CloudFormation',
      'MQTT',
      'React / TS',
      'GitLab CI/CD',
    ],
  },
  {
    id: 'tcs',
    company: 'Tata Consultancy Services',
    companyContext: 'Enterprise backend microservices & cloud delivery',
    title: 'Software Engineer',
    period: 'Aug 2021 — May 2025',
    durationLabel: '3 yr 9 mo',
    location: 'Gandhinagar, India',
    bullets: [
      {
        id: 'tcs-java-camel',
        text: 'Developed and maintained enterprise Java microservices with Spring Boot and Apache Camel, integrating RESTful and SOAP APIs across internal and partner services.',
        keywords: ['java', 'spring-boot', 'apache-camel', 'external-rest-apis'],
      },
      {
        id: 'tcs-eks-lambda',
        text: 'Packaged and deployed containerized Java workloads on Amazon EKS (Docker and Kubernetes) alongside event-driven processing on AWS Lambda.',
        keywords: ['eks', 'lambda', 'containers', 'java'],
      },
      {
        id: 'tcs-devops',
        text: 'Built and maintained Azure DevOps CI/CD build and release pipelines, automating multi-environment deployments across Agile/Scrum delivery cycles.',
        keywords: ['azure-devops', 'containers'],
      },
      {
        id: 'tcs-devsecops',
        text: 'Enforced continuous static analysis and security compliance gates using SonarQube, Checkmarx, and AquaScan prior to production releases.',
        keywords: ['sonarqube', 'azure-devops'],
      },
    ],
    tags: [
      'Java',
      'Spring Boot',
      'Apache Camel',
      'AWS EKS',
      'AWS Lambda',
      'Docker & K8s',
      'Azure DevOps',
      'SonarQube',
    ],
  },
  {
    id: 'msu',
    company: 'The Maharaja Sayajirao University of Baroda',
    title: 'Intern — PhD Portal',
    period: 'Feb 2020 — Feb 2021',
    durationLabel: '1 yr',
    location: 'Vadodara, India',
    bullets: [
      {
        id: 'msu-portal',
        text: 'Built a web application for PhD students to manage academic records with an ASP.NET/C# backend on MS SQL Server and an HTML5/CSS3/Bootstrap UI.',
        keywords: ['ms-sql-server'],
      },
    ],
    tags: ['ASP.NET / C#', 'MS SQL Server', 'HTML5 / CSS3'],
  },
];

export const EDUCATION: CredentialItem[] = [
  {
    title: 'Master of Computer Applications (MCA)',
    org: 'The Maharaja Sayajirao University of Baroda',
    meta: '2018 — 2021',
  },
  {
    title: 'Bachelor of Computer Applications (BCA)',
    org: 'The Maharaja Sayajirao University of Baroda',
    meta: '2015 — 2018',
  },
];

export const COURSES: CredentialItem[] = [
  {
    title: 'AWS Essential Training for Developers',
    org: 'LinkedIn Learning — EC2, S3, Lambda, RDS, DynamoDB, ECS',
    meta: 'Completed Mar 2025',
  },
  {
    title: 'The Complete Prompt Engineering for AI Bootcamp',
    org: 'Udemy',
    meta: 'Completed Mar 2025',
  },
  {
    title: 'Career Essentials in Generative AI',
    org: 'Microsoft and LinkedIn',
    meta: 'Completed Aug 2024',
  },
];

export const ASTRYX_THEME_CATALOG: ThemeMeta[] = [
  {
    slug: 'neutral',
    name: 'Neutral',
    tagline: 'Restrained, true-neutral grays so engineering content stays the focus.',
    typography: 'Figtree',
  },
  {
    slug: 'stone',
    name: 'Stone',
    tagline: 'Warm stone and slate tones with handcrafted editorial restraint.',
    typography: 'Montserrat · Figtree',
  },
];
