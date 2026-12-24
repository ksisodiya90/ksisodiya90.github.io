import type { ThemeSlug } from '../astryx-themes';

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
  key?: string;
}

export interface SkillGroup {
  id: Exclude<SkillCategory, 'all'>;
  title: string;
  skills: SkillItem[];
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
  badge: string;
  badgeVariant: 'info' | 'teal' | 'green' | 'purple';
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
  text: string;
  keywords: string[];
  systemId?: SystemId;
}

export interface RoleEntry {
  id: Exclude<RoleFilter, 'all'>;
  company: string;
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
  darkOnly?: boolean;
}

export const PROFILE = {
  name: 'Karan Sisodiya',
  role: 'Software Engineer — Backend & AWS Cloud',
  location: 'Ahmedabad, Gujarat, India',
  experienceYears: '5 Years Experience',
  specialty: 'Go & AWS Serverless',
  email: 'ksisodiya90@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/ksisodiya90',
  linkedinHandle: 'linkedin.com/in/ksisodiya90',
  githubUrl: 'https://github.com/ksisodiya90',
  githubHandle: 'github.com/ksisodiya90',
  sourceUrl: 'https://github.com/ksisodiya90/ksisodiya90.github.io',
  resumePdfPath: './assets/Resume_Karan_Sisodiya.pdf',
  noticePeriod: '60 days',
  availability: 'Open to new roles · 60 days notice · Ahmedabad',
  summary:
    'Backend and AWS cloud engineer with 5 years of experience shipping AWS serverless systems in Go and containerized Java microservices. I focus on clean GraphQL APIs, pragmatic DynamoDB design, and automated API testing with teams across time zones.',
} as const;

export const QUICK_SUMMARY = `Karan Sisodiya — Software Engineer (Backend & AWS Cloud)
Experience: 5 years (Cloud Developer at Trelleborg Marine Systems · previously Software Engineer at TCS; MCA, MSU Baroda)
Core Stack: Go, AWS Lambda, AppSync GraphQL, DynamoDB, Cognito, MQTT, Java/Spring Boot, AWS EKS, React/TS
Availability: Open to new roles · 60 days notice · Ahmedabad, India
Links: https://ksisodiya90.github.io/ | https://www.linkedin.com/in/ksisodiya90 | https://github.com/ksisodiya90 | ksisodiya90@gmail.com`;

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
      { label: 'AWS SDK for Go v2' },
      { label: 'Java', key: 'java' },
      { label: 'Spring Boot', key: 'spring-boot' },
      { label: 'Apache Camel', key: 'apache-camel' },
    ],
  },
  {
    id: 'aws',
    title: 'AWS Cloud',
    skills: [
      { label: 'Lambda', key: 'lambda' },
      { label: 'Cognito', key: 'cognito' },
      { label: 'S3' },
      { label: 'CloudFront' },
      { label: 'Route 53' },
      { label: 'ACM' },
      { label: 'Secrets Manager' },
      { label: 'IAM' },
      { label: 'EKS', key: 'eks' },
    ],
  },
  {
    id: 'frontend',
    title: 'Frontend',
    skills: [
      { label: 'React', key: 'react' },
      { label: 'TypeScript', key: 'typescript' },
      { label: 'Vite' },
      { label: 'Material UI', key: 'material-ui' },
      { label: 'Apollo Client' },
      { label: 'GraphQL Code Generator' },
      { label: 'React Hook Form' },
      { label: 'Zod' },
    ],
  },
  {
    id: 'testing',
    title: 'Testing, DevOps & CI/CD',
    skills: [
      { label: 'Go Testing' },
      { label: 'Testify' },
      { label: 'GitLab CI/CD', key: 'gitlab-ci' },
      { label: 'Azure DevOps', key: 'azure-devops' },
      { label: 'SonarQube', key: 'sonarqube' },
      { label: 'Postman / Bruno' },
      { label: 'Docker' },
      { label: 'Kubernetes' },
      { label: 'Git & Make' },
    ],
  },
  {
    id: 'data',
    title: 'Databases & Integration',
    skills: [
      { label: 'DynamoDB (NoSQL)', key: 'dynamodb' },
      { label: 'MySQL' },
      { label: 'MS SQL Server', key: 'ms-sql-server' },
      { label: 'MQTT (Mosquitto)', key: 'mqtt' },
      { label: 'External RESTful APIs', key: 'external-rest-apis' },
    ],
  },
  {
    id: 'ai',
    title: 'AI-Assisted Development',
    skills: [
      { label: 'Claude Code', key: 'claude-code' },
      { label: 'ChatGPT / Codex', key: 'chatgpt-codex' },
    ],
  },
];

export const CASE_STUDY = {
  kicker: '02 / Featured Engineering Decision',
  title: 'Username search without a new DynamoDB index or migration',
  systemId: 'graphql-platform' as SystemId,
  steps: [
    {
      label: '01 · The Problem',
      text: 'The new license admin service needed fast account search by both email and username across a global user table.',
      isOutcome: false,
    },
    {
      label: '02 · The Obvious Fix',
      text: 'Add a new DynamoDB Global Secondary Index on username, backfill existing records, and maintain an extra index going forward.',
      isOutcome: false,
    },
    {
      label: '03 · Simpler Solution',
      text: 'Reused Amazon Cognito’s existing username lookup directly—shipping username search with zero new index and zero migration.',
      isOutcome: true,
    },
  ],
};

export const SYSTEMS: SystemItem[] = [
  {
    id: 'graphql-platform',
    indexLabel: '01 · BACKEND & AUTH',
    kicker: 'PROJECT 1 OF 4 · GO + AWS APPSYNC',
    badge: 'Go + AppSync',
    badgeVariant: 'info',
    title: 'Serverless Go GraphQL Services',
    description:
      'Spatial geometry workflows (point, line, polygon, circle), versioned CRUD & SPX/XML export, subscription lifecycle, licensing feature config, and license admin account services.',
    leftLabel: 'Services Built',
    leftText:
      'Go resolvers on AWS Lambda behind AppSync for spatial geometry shapes (point, line, polygon, circle), versioned CRUD & SPX/XML export, subscription lifecycle (subscribe, unsubscribe, status, subscriber lists), external water-level data, optional feature config in licensing, and license admin accounts (creation, email/username search, invitation emails).',
    rightLabel: 'DynamoDB & Cognito Design',
    rightText:
      'Runs on a multi-region AWS platform (5 data regions with a global user table) across dev, test, and production. For username search, reused Cognito’s existing username lookup instead of adding a new DynamoDB GSI—avoiding both an extra index and a migration. Proposed a key account manager index modeled on the existing email index.',
    cardTags: ['Go', 'AppSync', 'DynamoDB', 'Cognito'],
    tags: ['Go', 'AWS AppSync', 'AWS Lambda', 'DynamoDB', 'Amazon Cognito'],
    steps: [
      {
        label: '1. Auth & Lookup',
        nodes: ['n1'],
        edges: ['e1'],
        text: 'Amazon Cognito handles OTP login, token refresh, and direct username lookup—eliminating a redundant DynamoDB GSI and migration.',
      },
      {
        label: '2. GraphQL API',
        nodes: ['n1', 'n2', 'n3'],
        edges: ['e1', 'e2'],
        text: 'AWS AppSync dispatches authorized GraphQL queries and mutations, resolving account context against the global user table.',
      },
      {
        label: '3. Go Resolvers',
        nodes: ['n3', 'n4'],
        edges: ['e3'],
        text: 'Go services on AWS Lambda execute business rules using clean repository and dependency-injection patterns.',
      },
      {
        label: '4. DynamoDB Store',
        nodes: ['n4', 'n5'],
        edges: ['e4'],
        text: 'Regional DynamoDB tables and the global user table persist domain records with targeted indexes (email GSI and proposed manager index).',
      },
    ],
  },
  {
    id: 'telemetry-pipeline',
    indexLabel: '02 · TELEMETRY',
    kicker: 'PROJECT 2 OF 4 · TELEMETRY',
    badge: 'MQTT Stream',
    badgeVariant: 'teal',
    title: 'Water-Level Telemetry Pipeline',
    description:
      'Go AWS Lambda fetching external maritime water-level observations, normalizing values from centimeters to meters, and publishing live data over MQTT.',
    leftLabel: 'External Data Ingestion',
    leftText:
      'Integrated external maritime observation and water-level REST APIs (wind, tide, current, and water-level readings) into the marine cloud platform.',
    rightLabel: 'Normalization & Delivery',
    rightText:
      'Built a Go AWS Lambda that fetches incoming observations, converts water-level values from centimeters to meters, and publishes live updates downstream over MQTT (Mosquitto).',
    cardTags: ['Go', 'AWS Lambda', 'MQTT', 'REST APIs'],
    tags: ['Go', 'AWS Lambda', 'MQTT (Mosquitto)', 'External RESTful APIs'],
    steps: [
      {
        label: '1. Ingest API',
        nodes: ['n1', 'n2'],
        edges: ['e1'],
        text: 'Go AWS Lambda polls external maritime observation REST endpoints for wind, tide, current, and water-level readings.',
      },
      {
        label: '2. Convert cm → m',
        nodes: ['n2'],
        edges: [],
        text: 'Incoming payloads are validated and normalized, converting raw water-level readings from centimeters to meters.',
      },
      {
        label: '3. Publish MQTT',
        nodes: ['n2', 'n3'],
        edges: ['e2'],
        text: 'Normalized telemetry messages are published to the Mosquitto MQTT broker.',
      },
      {
        label: '4. Live Product',
        nodes: ['n3', 'n4'],
        edges: ['e3'],
        text: 'Downstream cloud services consume live standardized telemetry for maritime operations.',
      },
    ],
  },
  {
    id: 'test-harness',
    indexLabel: '03 · QUALITY & CI',
    kicker: 'PROJECT 3 OF 4 · QUALITY & CI',
    badge: '~2 min Parallel CI',
    badgeVariant: 'green',
    title: 'GraphQL API Integration Test Harness',
    description:
      'Automated service and cross-user flow suite checking 13 deployed GraphQL schemas and permissions across 3 roles on every merge request.',
    leftLabel: 'Schema & Access Verification',
    leftText:
      'Automated service tests and cross-user flow tests checking 13 GraphQL schemas directly against the deployed API. Verifies Cognito authentication, role permissions across 3 roles, tenant isolation, and resource sharing.',
    rightLabel: 'CI Automation',
    rightText:
      'Runs automatically on every GitLab merge request using OIDC authentication to AWS and outputs an HTML report. Parallel execution runs the suite in about 2 minutes.',
    cardTags: ['GraphQL', '13 Schemas', '3 Roles', 'GitLab CI'],
    tags: ['GraphQL', '13 Schemas', '3 Roles', 'GitLab CI', 'HTML Report'],
    steps: [
      {
        label: '1. MR Trigger',
        nodes: ['n1', 'n2'],
        edges: ['e1'],
        text: 'Every GitLab merge request authenticates to AWS via OIDC and triggers the automated test harness.',
      },
      {
        label: '2. Parallel Run',
        nodes: ['n2', 'n3'],
        edges: ['e2'],
        text: 'Service tests and cross-user flow tests execute in parallel—completing the full run in about 2 minutes.',
      },
      {
        label: '3. Verify 13 Schemas',
        nodes: ['n3'],
        edges: [],
        text: 'Checks 13 GraphQL schemas against the deployed AppSync API, verifying 3 roles, tenant isolation, and resource sharing.',
      },
      {
        label: '4. HTML Report',
        nodes: ['n3', 'n4'],
        edges: ['e3'],
        text: 'Generates a structured HTML test report attached directly to the merge request for fast review.',
      },
    ],
  },
  {
    id: 'maritime-alert-map',
    indexLabel: '04 · FRONTEND MVP',
    kicker: 'PROJECT 4 OF 4 · FRONTEND MVP',
    badge: 'React + Maps',
    badgeVariant: 'purple',
    title: 'Maritime Alert Map MVP',
    description:
      'Interactive React, TypeScript, and Material UI web app plotting maritime alerts on Google Maps with geographic filtering and alert creation.',
    leftLabel: 'Interactive Map Workflows',
    leftText:
      'Built an MVP web app displaying maritime alerts on Google Maps with geographic boundary filtering and structured alert creation.',
    rightLabel: 'Frontend Stack & Delivery',
    rightText:
      'Developed with React, TypeScript, and Material UI and shipped continuously via automated GitLab Pages deployments.',
    cardTags: ['React', 'TypeScript', 'MUI', 'Google Maps'],
    tags: ['React', 'TypeScript', 'Material UI', 'Google Maps', 'GitLab Pages'],
    steps: [
      {
        label: '1. CI Deploy',
        nodes: ['n1', 'n2'],
        edges: ['e1'],
        text: 'GitLab CI builds and publishes the static React/TypeScript bundle directly to GitLab Pages.',
      },
      {
        label: '2. Typed UI',
        nodes: ['n2'],
        edges: [],
        text: 'React, TypeScript, and Material UI drive structured alert creation forms and map controls.',
      },
      {
        label: '3. Geo Filtering',
        nodes: ['n2', 'n3'],
        edges: ['e2'],
        text: 'Google Maps renders live maritime alerts with interactive geographic boundary filtering.',
      },
    ],
  },
];

export const ROLES: RoleEntry[] = [
  {
    id: 'trelleborg',
    company: 'Trelleborg Marine Systems India',
    title: 'Cloud Developer',
    period: 'Jun 2025 — Present',
    tenureStart: '2025-06',
    location: 'India · Denmark Product Team',
    bullets: [
      {
        text: 'Built Go GraphQL services on AWS Lambda and AppSync for spatial geometry, subscriptions, licensing config, and admin account workflows.',
        keywords: ['go', 'lambda', 'aws-appsync', 'graphql'],
        systemId: 'graphql-platform',
      },
      {
        text: 'Implemented Cognito OTP login and token refresh; avoided a new DynamoDB GSI for username search by reusing Cognito lookup (no migration).',
        keywords: ['cognito', 'dynamodb'],
      },
      {
        text: 'Proposed a dedicated DynamoDB GSI for key account manager lookups, modeled on the existing email index pattern.',
        keywords: ['dynamodb'],
      },
      {
        text: 'Built a Go Lambda ingesting external water-level data, converting centimeters to meters, and publishing live updates over MQTT.',
        keywords: ['go', 'lambda', 'mqtt', 'external-rest-apis'],
        systemId: 'telemetry-pipeline',
      },
      {
        text: 'Co-built a parallel GitLab CI test harness checking 13 deployed GraphQL schemas and 3 roles; runs in about 2 minutes with an HTML report.',
        keywords: ['graphql', 'gitlab-ci'],
        systemId: 'test-harness',
      },
      {
        text: 'Built an MVP maritime alert map in React, TypeScript, Material UI, and Google Maps, deployed via GitLab Pages.',
        keywords: ['react', 'typescript', 'material-ui'],
        systemId: 'maritime-alert-map',
      },
      {
        text: 'Deliver with the Denmark product team across dev, test, and production; run OIDC GitLab pipelines, resolve SonarQube code-quality findings, and use Claude Code / Codex in daily delivery.',
        keywords: ['sonarqube', 'gitlab-ci', 'claude-code', 'chatgpt-codex'],
      },
    ],
    tags: [
      'Go',
      'AWS Lambda',
      'AWS AppSync',
      'DynamoDB',
      'Cognito',
      'MQTT',
      'React / TS',
      'GitLab CI/CD',
    ],
  },
  {
    id: 'tcs',
    company: 'Tata Consultancy Services',
    title: 'Software Engineer',
    period: 'Aug 2021 — May 2025',
    durationLabel: '3 yr 9 mo',
    location: 'Gandhinagar, India',
    bullets: [
      {
        text: 'Developed Java microservices with Spring Boot and Apache Camel (REST and SOAP APIs), deployed on AWS EKS and AWS Lambda.',
        keywords: ['java', 'spring-boot', 'apache-camel', 'eks', 'lambda'],
      },
      {
        text: 'Built and maintained Azure DevOps CI/CD pipelines; enforced security compliance with SonarQube, Checkmarx, and AquaScan in Agile/Scrum teams.',
        keywords: ['azure-devops', 'sonarqube'],
      },
    ],
    tags: [
      'Java',
      'Spring Boot',
      'Apache Camel',
      'AWS EKS',
      'AWS Lambda',
      'Azure DevOps',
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
        text: 'Built a web app for PhD students to manage academic records using ASP.NET/C#, MS SQL Server, and HTML5/CSS3/Bootstrap.',
        keywords: ['ms-sql-server'],
      },
    ],
    tags: ['ASP.NET / C#', 'MS SQL Server', 'HTML5 / CSS3'],
  },
];

export const EDUCATION: CredentialItem[] = [
  {
    title: 'Master of Computer Applications',
    org: 'The Maharaja Sayajirao University of Baroda',
    meta: '2018 — 2021',
  },
  {
    title: 'Bachelor of Computer Applications',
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
    tagline: 'Restrained, true-neutral grays so content stays the focus.',
    typography: 'Figtree',
  },
  {
    slug: 'stone',
    name: 'Stone',
    tagline: 'Warm stone and slate tones with handcrafted restraint.',
    typography: 'Montserrat · Figtree',
  },
  {
    slug: 'butter',
    name: 'Butter',
    tagline: 'Warm golden surfaces paired with crisp blue accents.',
    typography: 'Sarina · Outfit',
  },
  {
    slug: 'matcha',
    name: 'Matcha',
    tagline: 'Earthy greens with a calm, organic editorial feel.',
    typography: 'Playwrite · DM Sans',
  },
  {
    slug: 'chocolate',
    name: 'Chocolate',
    tagline: 'Rich warm browns and cozy beige with Lucide icons.',
    typography: 'Fraunces · Albert Sans',
  },
  {
    slug: 'gothic',
    name: 'Gothic',
    tagline: 'Dark-only deep blue-gray editorial atmosphere.',
    typography: 'Display · Sans',
    darkOnly: true,
  },
  {
    slug: 'y2k',
    name: 'Y2K',
    tagline: 'Playful early-2000s pop palette with crisp zero-radius edges.',
    typography: 'Crimson Text · Poppins',
  },
];
