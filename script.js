/* Karan Sisodiya — Interactive Resume App Engine */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Dynamic Tenure Calculation */
  function formatTenure(startYm) {
    const [sy, sm] = String(startYm || '').split('-').map((n) => parseInt(n, 10));
    if (!sy || !sm) return '';
    const now = new Date();
    const total = Math.max(0, (now.getFullYear() - sy) * 12 + (now.getMonth() + 1 - sm));
    const y = Math.floor(total / 12);
    const m = total % 12;
    if (y > 0 && m > 0) return `${y} yr ${m} mo`;
    if (y > 0) return `${y} yr`;
    return `${Math.max(1, m)} mo`;
  }

  document.querySelectorAll('[data-tenure-start]').forEach((el) => {
    const val = formatTenure(el.dataset.tenureStart);
    if (val) el.textContent = val;
  });

  /* 2. Toast Feedback */
  const toast = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2300);
  }

  async function copyEmail(email) {
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied ${email} to clipboard`);
    } catch {
      showToast(`Email: ${email}`);
    }
  }

  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', () => copyEmail(btn.dataset.copyEmail || 'ksisodiya90@gmail.com'));
  });

  /* 3. Sliding Pill Indicator Helper */
  function moveIndicator(indicator, activeEl) {
    if (!indicator || !activeEl) return;
    if (activeEl.offsetWidth === 0) return;
    indicator.style.width = `${activeEl.offsetWidth}px`;
    indicator.style.transform = `translateX(${activeEl.offsetLeft}px)`;
  }

  function updateOverflowCues() {
    document.querySelectorAll('[data-tab-shell]').forEach((shell) => {
      const wrap = shell.querySelector('[data-tab-wrap]');
      if (!wrap) return;
      const remaining = wrap.scrollWidth - wrap.clientWidth - wrap.scrollLeft;
      shell.classList.toggle('has-overflow-right', remaining > 8);
    });
  }

  document.querySelectorAll('[data-tab-wrap]').forEach((wrap) => {
    wrap.addEventListener('scroll', updateOverflowCues, { passive: true });
  });

  /* 4. Multi-Page Hash Router */
  const PAGES = ['overview', 'experience', 'systems', 'skills', 'credentials'];
  const pageEls = Array.from(document.querySelectorAll('.app-page[data-page]'));
  const navLinks = Array.from(document.querySelectorAll('.app-nav__link[data-route]'));
  const mobileLinks = Array.from(document.querySelectorAll('.mobile-nav a[data-route]'));
  const navIndicator = document.getElementById('app-nav-indicator');
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  function closeMobileNav() {
    if (!mobileNav || !mobileToggle) return;
    mobileNav.classList.remove('is-open');
    mobileToggle.setAttribute('aria-expanded', 'false');
  }

  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('is-open');
      mobileToggle.setAttribute('aria-expanded', String(open));
    });
  }

  let currentPage = 'overview';

  function syncActivePageIndicators() {
    const activeNav = navLinks.find((l) => l.dataset.route === currentPage);
    moveIndicator(navIndicator, activeNav);

    const activeRoleTab = document.querySelector('#role-tabs .pill-tab.is-active');
    moveIndicator(document.getElementById('role-tab-indicator'), activeRoleTab);

    const activeSkillTab = document.querySelector('#skill-tabs .pill-tab.is-active');
    moveIndicator(document.getElementById('skill-tab-indicator'), activeSkillTab);

    updateOverflowCues();
  }

  function navigateTo(route, opts) {
    const options = opts || {};
    let target = route;
    let scrollToContact = false;
    if (target === 'contact') {
      target = 'credentials';
      scrollToContact = true;
    }
    if (!PAGES.includes(target)) target = 'overview';
    currentPage = target;

    pageEls.forEach((sec) => {
      const match = sec.dataset.page === target;
      sec.classList.toggle('is-active', match);
    });

    navLinks.forEach((l) => {
      const match = l.dataset.route === target;
      l.classList.toggle('is-active', match);
      l.setAttribute('aria-current', match ? 'page' : 'false');
    });

    mobileLinks.forEach((l) => {
      l.classList.toggle('is-active', l.dataset.route === target);
    });

    closeMobileNav();

    if (!options.fromHash && window.location.hash !== `#${target}`) {
      history.pushState(null, '', `#${target}`);
    }

    if (scrollToContact) {
      const contactEl = document.getElementById('contact');
      if (contactEl) {
        requestAnimationFrame(() => contactEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' }));
      }
    } else if (!options.preserveScroll) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    requestAnimationFrame(syncActivePageIndicators);
  }

  document.querySelectorAll('[data-route]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const route = el.dataset.route;
      if (!route) return;
      e.preventDefault();
      const openSystemId = el.dataset.openSystem;
      navigateTo(route);
      if (openSystemId) {
        setTimeout(() => openSystemModal(openSystemId), 80);
      }
    });
  });

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace(/^#/, '').toLowerCase();
    navigateTo(hash || 'overview', { fromHash: true });
  });

  /* 5. Theme Popover Engine (4 Curated Themes) */
  const themeBtn = document.getElementById('theme-menu-btn');
  const themePopover = document.getElementById('theme-popover');
  const themeOptions = Array.from(document.querySelectorAll('[data-theme-choice]'));
  const THEME_LABELS = {
    alabaster: 'Alabaster',
    chartroom: 'Chartroom',
    tidewater: 'Tidewater',
    abyss: 'Abyss',
  };

  function applyTheme(name, announce) {
    if (!THEME_LABELS[name]) return;
    document.documentElement.setAttribute('data-theme', name);
    localStorage.setItem('ks-theme', name);
    themeOptions.forEach((opt) => {
      const active = opt.dataset.themeChoice === name;
      opt.classList.toggle('is-selected', active);
      opt.setAttribute('aria-checked', String(active));
    });
    if (announce) showToast(`Theme: ${THEME_LABELS[name]}`);
  }

  function closeThemePopover() {
    if (!themePopover || !themeBtn) return;
    themePopover.classList.remove('is-open');
    themeBtn.setAttribute('aria-expanded', 'false');
  }

  if (themeBtn && themePopover) {
    themeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = themePopover.classList.toggle('is-open');
      themeBtn.setAttribute('aria-expanded', String(open));
    });

    themeOptions.forEach((opt) => {
      opt.addEventListener('click', () => {
        applyTheme(opt.dataset.themeChoice, true);
        closeThemePopover();
      });
    });

    document.addEventListener('click', (e) => {
      if (!themePopover.contains(e.target) && e.target !== themeBtn) {
        closeThemePopover();
      }
    });
  }

  applyTheme(document.documentElement.getAttribute('data-theme') || 'alabaster', false);

  /* 6. Experience Role Switcher */
  const roleTabs = Array.from(document.querySelectorAll('[data-role-filter]'));
  const roleCards = Array.from(document.querySelectorAll('.role-card[data-role]'));
  const roleIndicator = document.getElementById('role-tab-indicator');

  function selectRoleFilter(role) {
    const active = roleTabs.find((t) => t.dataset.roleFilter === role) || roleTabs[0];
    roleTabs.forEach((t) => {
      const match = t === active;
      t.classList.toggle('is-active', match);
      t.setAttribute('aria-selected', String(match));
    });
    moveIndicator(roleIndicator, active);

    roleCards.forEach((card) => {
      const show = role === 'all' || card.dataset.role === role;
      card.classList.toggle('is-hidden', !show);
    });
  }

  roleTabs.forEach((tab) => {
    tab.addEventListener('click', () => selectRoleFilter(tab.dataset.roleFilter));
  });

  /* 7. Skills Category Tabs & Whole-Token Cross-Highlighting */
  const skillTabs = Array.from(document.querySelectorAll('#skill-tabs .pill-tab'));
  const skillIndicator = document.getElementById('skill-tab-indicator');
  const skillsGrid = document.getElementById('skills-grid');
  const skillGroups = Array.from(document.querySelectorAll('.skill-group'));

  function selectSkillCategory(cat) {
    const active = skillTabs.find((t) => t.dataset.category === cat) || skillTabs[0];
    skillTabs.forEach((t) => {
      const match = t === active;
      t.classList.toggle('is-active', match);
      t.setAttribute('aria-selected', String(match));
    });
    moveIndicator(skillIndicator, active);

    let count = 0;
    skillGroups.forEach((g) => {
      const visible = cat === 'all' || g.dataset.group === cat;
      g.classList.toggle('is-hidden', !visible);
      if (visible) count += 1;
    });
    if (skillsGrid) skillsGrid.classList.toggle('is-single', count === 1);
  }

  skillTabs.forEach((t) => t.addEventListener('click', () => selectSkillCategory(t.dataset.category)));

  const skillPills = Array.from(document.querySelectorAll('button.skill-pill[data-skill]'));
  const roleBullets = Array.from(document.querySelectorAll('.role-bullet'));
  const bulletTokens = new Map();
  roleBullets.forEach((b) => {
    bulletTokens.set(
      b,
      new Set((b.dataset.keywords || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean))
    );
  });

  const filterBar = document.getElementById('active-filter-bar');
  const filterText = document.getElementById('active-filter-text');
  const clearFilterBtn = document.getElementById('clear-skill-filter');
  let activeSkill = null;

  function clearSkillHighlight() {
    activeSkill = null;
    skillPills.forEach((p) => p.classList.remove('is-selected'));
    roleBullets.forEach((b) => b.classList.remove('is-match', 'is-dimmed'));
    if (filterBar) filterBar.classList.remove('is-visible');
  }

  function applySkillHighlight(key, label) {
    if (activeSkill === key) {
      clearSkillHighlight();
      return;
    }
    activeSkill = key;
    const norm = key.trim().toLowerCase();

    skillPills.forEach((p) => p.classList.toggle('is-selected', p.dataset.skill === key));

    let matches = 0;
    roleBullets.forEach((b) => {
      const hit = bulletTokens.get(b).has(norm);
      b.classList.toggle('is-match', hit);
      b.classList.toggle('is-dimmed', !hit);
      if (hit) matches += 1;
    });

    if (filterBar && filterText) {
      filterText.textContent = matches === 1
        ? `1 bullet matches ${label}`
        : `${matches} bullets match ${label}`;
      filterBar.classList.add('is-visible');
    }

    selectRoleFilter('all');
    navigateTo('experience');
  }

  skillPills.forEach((pill) => {
    pill.addEventListener('click', () => applySkillHighlight(pill.dataset.skill, pill.textContent.trim()));
  });

  if (clearFilterBtn) clearFilterBtn.addEventListener('click', clearSkillHighlight);

  /* 8. Modal System (System Architecture Inspector, Quick Contact, Command Palette) */
  const SYSTEMS = [
    {
      id: 'graphql-platform',
      kicker: 'SYSTEM 01 · 5 AWS DATA REGIONS',
      title: 'Multi-Region Go GraphQL Platform',
      leftLabel: 'Six Functional API Areas',
      leftText:
        'Serverless Go services on AWS Lambda behind AWS AppSync covering geospatial geometry shapes (point, line, polygon, circle), versioned CRUD & SPX/XML export, subscription management (subscribe, unsubscribe, status, subscriber lists), external water-level data, optional feature config in licensing, and license admin account management (creation, email/username lookup, invitation emails).',
      rightLabel: 'DynamoDB & Cognito Design Decisions',
      rightText:
        'Runs across 5 AWS data regions with a global user table across dev, test, and production. For username search, avoided adding a new DynamoDB GSI by leveraging Cognito’s existing username lookup—eliminating both an index and a migration. Proposed a key account manager GSI modelled on the existing email index.',
      tags: ['Go', 'AWS AppSync', 'AWS Lambda', 'DynamoDB', 'Amazon Cognito', '5 AWS Regions'],
      svg: `
        <svg class="arch-svg" viewBox="0 0 740 154" role="img" aria-label="Multi-region Go GraphQL Platform architecture: Cognito OTP and username lookup plus AppSync GraphQL across six areas invoking Go AWS Lambda resolvers backed by DynamoDB and a global user table across 5 AWS regions">
          <defs>
            <marker id="m1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow" /></marker>
            <marker id="m1a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow--accent" /></marker>
          </defs>
          <rect x="8" y="8" width="184" height="110" rx="6" class="arch-group" />
          <text x="18" y="24" class="arch-caption">GLOBAL IDENTITY</text>
          <rect x="20" y="34" width="160" height="34" rx="5" class="arch-box" />
          <text x="100" y="50" text-anchor="middle" class="arch-title">Amazon Cognito</text>
          <text x="100" y="62" text-anchor="middle" class="arch-sub">OTP · Username Lookup</text>
          <rect x="20" y="76" width="160" height="32" rx="5" class="arch-box" />
          <text x="100" y="92" text-anchor="middle" class="arch-title">Global User Table</text>
          <text x="100" y="103" text-anchor="middle" class="arch-sub">Email &amp; Admin Access</text>

          <rect x="214" y="8" width="518" height="110" rx="6" class="arch-group" />
          <text x="226" y="24" class="arch-caption">5 AWS DATA REGIONS (DEV · TEST · PROD)</text>
          <rect x="228" y="40" width="144" height="58" rx="5" class="arch-box arch-box--accent" />
          <text x="300" y="65" text-anchor="middle" class="arch-title">AWS AppSync</text>
          <text x="300" y="81" text-anchor="middle" class="arch-sub">6 GraphQL Areas</text>

          <rect x="404" y="40" width="146" height="58" rx="5" class="arch-box arch-box--accent" />
          <text x="477" y="65" text-anchor="middle" class="arch-title">Go on Lambda</text>
          <text x="477" y="81" text-anchor="middle" class="arch-sub">Repo &amp; DI Patterns</text>

          <rect x="582" y="40" width="136" height="58" rx="5" class="arch-box" />
          <text x="650" y="65" text-anchor="middle" class="arch-title">DynamoDB</text>
          <text x="650" y="81" text-anchor="middle" class="arch-sub">Pragmatic GSIs</text>

          <path d="M180 51 L224 62" class="arch-line arch-line--accent" marker-end="url(#m1a)" />
          <path d="M180 92 L224 80" class="arch-line" marker-end="url(#m1)" />
          <path d="M372 69 L400 69" class="arch-line arch-line--accent" marker-end="url(#m1a)" />
          <path d="M550 69 L578 69" class="arch-line" marker-end="url(#m1)" />
          <text x="370" y="140" text-anchor="middle" class="arch-sub">Username lookup served via Cognito — zero new GSI, zero data migration</text>
        </svg>
      `,
    },
    {
      id: 'telemetry-pipeline',
      kicker: 'SYSTEM 02 · REAL-TIME TELEMETRY',
      title: 'Water-Level Telemetry Pipeline',
      leftLabel: 'External Data Ingestion',
      leftText:
        'Integrated external maritime observation and water-level REST APIs (including wind, tide, current, and water-level readings) directly into the marine cloud platform.',
      rightLabel: 'Transformation & Delivery',
      rightText:
        'Built an event-driven Go AWS Lambda function that fetches incoming readings, normalizes unit scales by converting water-level values from centimetres to metres, and publishes live streams downstream over MQTT (Mosquitto).',
      tags: ['Go', 'AWS Lambda', 'MQTT (Mosquitto)', 'External RESTful APIs'],
      svg: `
        <svg class="arch-svg" viewBox="0 0 740 112" role="img" aria-label="Water-Level Telemetry Pipeline flow: External Maritime Observation REST API to Go AWS Lambda fetching and converting centimetres to metres to MQTT Mosquitto broker to Marine Cloud Platform">
          <defs>
            <marker id="m2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow" /></marker>
            <marker id="m2a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow--accent" /></marker>
          </defs>
          <rect x="10" y="22" width="168" height="64" rx="5" class="arch-box" />
          <text x="94" y="48" text-anchor="middle" class="arch-title">External REST API</text>
          <text x="94" y="66" text-anchor="middle" class="arch-sub">Water-Level · Hydro-Meteo</text>

          <rect x="216" y="22" width="174" height="64" rx="5" class="arch-box arch-box--accent" />
          <text x="303" y="48" text-anchor="middle" class="arch-title">Go AWS Lambda</text>
          <text x="303" y="66" text-anchor="middle" class="arch-sub">Fetch · Convert cm → m</text>

          <rect x="428" y="22" width="136" height="64" rx="5" class="arch-box arch-box--accent" />
          <text x="496" y="48" text-anchor="middle" class="arch-title">MQTT Broker</text>
          <text x="496" y="66" text-anchor="middle" class="arch-sub">Mosquitto Stream</text>

          <rect x="602" y="22" width="128" height="64" rx="5" class="arch-box" />
          <text x="666" y="48" text-anchor="middle" class="arch-title">Cloud Platform</text>
          <text x="666" y="66" text-anchor="middle" class="arch-sub">Live Telemetry</text>

          <path d="M178 54 L212 54" class="arch-line" marker-end="url(#m2)" />
          <path d="M390 54 L424 54" class="arch-line arch-line--accent" marker-end="url(#m2a)" />
          <path d="M564 54 L598 54" class="arch-line" marker-end="url(#m2)" />
        </svg>
      `,
    },
    {
      id: 'test-harness',
      kicker: 'SYSTEM 03 · 42 AUTOMATED TESTS · ~2 MIN PARALLEL CI',
      title: 'Parallel GraphQL API Test Harness',
      leftLabel: 'Coverage & Contract Verification',
      leftText:
        '42 automated tests (33 service tests and 9 cross-user flow tests) validating 13 GraphQL schemas directly against the deployed API. Exercises Cognito authentication, role permissions across 3 roles, strict tenant isolation, and cross-user resource sharing.',
      rightLabel: 'CI Automation & Speed',
      rightText:
        'Runs automatically on every GitLab merge request using OIDC authentication to AWS and publishes a structured HTML report. Parallel test execution cut total runtime down to approximately 2 minutes.',
      tags: ['GraphQL', '13 Schemas', '42 Tests', '3 Roles', 'GitLab CI', 'HTML Report'],
      svg: `
        <svg class="arch-svg" viewBox="0 0 740 124" role="img" aria-label="Parallel GraphQL API Test Harness flow: GitLab Merge Request with OIDC AWS Auth invokes parallel runner of 42 tests across 33 service and 9 cross-user flows against 13 deployed AppSync schemas and 3 roles, generating an HTML report in ~2 minutes">
          <defs>
            <marker id="m3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow" /></marker>
            <marker id="m3a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow--accent" /></marker>
          </defs>
          <rect x="8" y="20" width="148" height="64" rx="5" class="arch-box" />
          <text x="82" y="46" text-anchor="middle" class="arch-title">GitLab MR CI</text>
          <text x="82" y="64" text-anchor="middle" class="arch-sub">OIDC Auth to AWS</text>

          <rect x="190" y="20" width="188" height="64" rx="5" class="arch-box arch-box--accent" />
          <text x="284" y="46" text-anchor="middle" class="arch-title">Parallel Suite (~2m)</text>
          <text x="284" y="64" text-anchor="middle" class="arch-sub">33 Service + 9 Flow Tests</text>

          <rect x="412" y="20" width="166" height="64" rx="5" class="arch-box" />
          <text x="495" y="46" text-anchor="middle" class="arch-title">Deployed AppSync</text>
          <text x="495" y="64" text-anchor="middle" class="arch-sub">13 Schemas · 3 Roles</text>

          <rect x="612" y="20" width="120" height="64" rx="5" class="arch-box arch-box--accent" />
          <text x="672" y="46" text-anchor="middle" class="arch-title">HTML Report</text>
          <text x="672" y="64" text-anchor="middle" class="arch-sub">Every MR Gate</text>

          <path d="M156 52 L186 52" class="arch-line" marker-end="url(#m3)" />
          <path d="M378 52 L408 52" class="arch-line arch-line--accent" marker-end="url(#m3a)" />
          <path d="M578 52 L608 52" class="arch-line" marker-end="url(#m3)" />
          <text x="370" y="108" text-anchor="middle" class="arch-sub">Schema drift checks · RBAC · Tenant isolation · Resource sharing</text>
        </svg>
      `,
    },
    {
      id: 'gmde-mvp',
      kicker: 'SYSTEM 04 · FRONTEND GEOSPATIAL MVP',
      title: 'Maritime Alert Map Web App',
      leftLabel: 'Interactive Map Workflows',
      leftText:
        'Built an MVP web application displaying maritime alerts on Google Maps with geographic boundary filtering and structured alert creation forms.',
      rightLabel: 'Frontend Stack & Delivery',
      rightText:
        'Engineered with React, TypeScript, and Material UI and shipped continuously via automated GitLab Pages deployments.',
      tags: ['React', 'TypeScript', 'Material UI', 'Google Maps', 'GitLab Pages'],
      svg: `
        <svg class="arch-svg" viewBox="0 0 740 112" role="img" aria-label="Maritime Alert Map Web App flow: GitLab Pages CI deployment serves React, TypeScript, and Material UI frontend integrated with Google Maps for geographic alert filtering and alert creation">
          <defs>
            <marker id="m4" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow" /></marker>
            <marker id="m4a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow--accent" /></marker>
          </defs>
          <rect x="22" y="22" width="180" height="64" rx="5" class="arch-box" />
          <text x="112" y="48" text-anchor="middle" class="arch-title">GitLab Pages</text>
          <text x="112" y="66" text-anchor="middle" class="arch-sub">Automated CI Deploy</text>

          <rect x="258" y="22" width="212" height="64" rx="5" class="arch-box arch-box--accent" />
          <text x="364" y="48" text-anchor="middle" class="arch-title">Alert Map Web App</text>
          <text x="364" y="66" text-anchor="middle" class="arch-sub">React · TypeScript · MUI</text>

          <rect x="526" y="22" width="192" height="64" rx="5" class="arch-box" />
          <text x="622" y="48" text-anchor="middle" class="arch-title">Google Maps UI</text>
          <text x="622" y="66" text-anchor="middle" class="arch-sub">Geo Filter · Alert Creation</text>

          <path d="M202 54 L254 54" class="arch-line" marker-end="url(#m4)" />
          <path d="M470 54 L522 54" class="arch-line arch-line--accent" marker-end="url(#m4a)" />
        </svg>
      `,
    },
  ];

  let activeModalEl = null;
  let lastFocusedEl = null;
  let activeSystemIdx = 0;

  function openModal(modalEl) {
    if (!modalEl) return;
    if (activeModalEl && activeModalEl !== modalEl) closeAllModals();
    lastFocusedEl = document.activeElement;
    activeModalEl = modalEl;
    modalEl.classList.add('is-open');
    modalEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    const firstFocus = modalEl.querySelector('input, button:not([disabled]), a[href]');
    if (firstFocus) setTimeout(() => firstFocus.focus(), 40);
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop.is-open').forEach((m) => {
      m.classList.remove('is-open');
      m.setAttribute('aria-hidden', 'true');
    });
    document.body.classList.remove('modal-open');
    activeModalEl = null;
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
      lastFocusedEl = null;
    }
  }

  const sysModal = document.getElementById('system-modal');
  const sysKicker = document.getElementById('sys-modal-kicker');
  const sysTitle = document.getElementById('sys-modal-title');
  const sysBody = document.getElementById('sys-modal-body');
  const sysTags = document.getElementById('sys-modal-tags');

  function renderSystemModal(idx) {
    activeSystemIdx = (idx + SYSTEMS.length) % SYSTEMS.length;
    const item = SYSTEMS[activeSystemIdx];
    if (sysKicker) sysKicker.textContent = item.kicker;
    if (sysTitle) sysTitle.textContent = item.title;
    if (sysBody) {
      sysBody.innerHTML = `
        <div class="system-diagram">${item.svg}</div>
        <div class="modal-cols">
          <div>
            <span class="modal-label">${item.leftLabel}</span>
            <p class="modal-text">${item.leftText}</p>
          </div>
          <div>
            <span class="modal-label">${item.rightLabel}</span>
            <p class="modal-text">${item.rightText}</p>
          </div>
        </div>
      `;
    }
    if (sysTags) {
      sysTags.innerHTML = item.tags.map((t) => `<span class="micro-tag">${t}</span>`).join('');
    }
  }

  function openSystemModal(id) {
    const idx = SYSTEMS.findIndex((s) => s.id === id);
    renderSystemModal(idx >= 0 ? idx : 0);
    openModal(sysModal);
  }

  document.querySelectorAll('[data-open-system]').forEach((btn) => {
    if (btn.hasAttribute('data-route')) return;
    btn.addEventListener('click', () => openSystemModal(btn.dataset.openSystem));
  });

  const sysPrev = document.getElementById('sys-prev-btn');
  const sysNext = document.getElementById('sys-next-btn');
  if (sysPrev) sysPrev.addEventListener('click', () => renderSystemModal(activeSystemIdx - 1));
  if (sysNext) sysNext.addEventListener('click', () => renderSystemModal(activeSystemIdx + 1));

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => openModal(document.getElementById(btn.dataset.openModal)));
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  /* 9. Command Palette (⌘K / Ctrl+K) */
  const cmdModal = document.getElementById('cmd-modal');
  const cmdInput = document.getElementById('cmd-input');
  const cmdList = document.getElementById('cmd-list');
  const openCmdBtn = document.getElementById('open-cmd-btn');

  const COMMANDS = [
    { label: 'Go to Overview', meta: 'Page', run: () => navigateTo('overview') },
    { label: 'Go to Experience', meta: 'Page', run: () => navigateTo('experience') },
    { label: 'Go to Systems Explorer', meta: 'Page', run: () => navigateTo('systems') },
    { label: 'Go to Skills Matrix', meta: 'Page', run: () => navigateTo('skills') },
    { label: 'Go to Credentials & Contact', meta: 'Page', run: () => navigateTo('credentials') },
    { label: 'Inspect Multi-Region Go GraphQL Platform', meta: 'Blueprint', run: () => openSystemModal('graphql-platform') },
    { label: 'Inspect Water-Level Telemetry Pipeline', meta: 'Blueprint', run: () => openSystemModal('telemetry-pipeline') },
    { label: 'Inspect Parallel GraphQL API Test Harness (42 tests)', meta: 'Blueprint', run: () => openSystemModal('test-harness') },
    { label: 'Inspect Maritime Alert Map Web App', meta: 'Blueprint', run: () => openSystemModal('gmde-mvp') },
    { label: 'Open Quick Contact', meta: 'Popup', run: () => openModal(document.getElementById('contact-modal')) },
    { label: 'Copy Email (ksisodiya90@gmail.com)', meta: 'Action', run: () => copyEmail('ksisodiya90@gmail.com') },
    { label: 'Theme: Alabaster (Warm Light)', meta: 'Theme', run: () => applyTheme('alabaster', true) },
    { label: 'Theme: Chartroom (Midnight Dark)', meta: 'Theme', run: () => applyTheme('chartroom', true) },
    { label: 'Theme: Tidewater (Cool Mist)', meta: 'Theme', run: () => applyTheme('tidewater', true) },
    { label: 'Theme: Abyss (Deep Maritime Dark)', meta: 'Theme', run: () => applyTheme('abyss', true) },
    { label: 'Print / Save PDF', meta: 'Action', run: () => window.print() },
  ];

  let cmdResults = COMMANDS.slice();
  let cmdIndex = 0;

  function renderCmdList() {
    if (!cmdList) return;
    cmdList.innerHTML = '';
    if (!cmdResults.length) {
      cmdList.innerHTML = '<li class="cmd-item-btn"><span>No matching commands</span></li>';
      return;
    }
    cmdResults.forEach((cmd, idx) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cmd-item-btn${idx === cmdIndex ? ' is-focused' : ''}`;
      btn.innerHTML = `<span>${cmd.label}</span><span class="cmd-item-meta">${cmd.meta}</span>`;
      btn.addEventListener('click', () => {
        closeAllModals();
        cmd.run();
      });
      li.appendChild(btn);
      cmdList.appendChild(li);
    });
  }

  function openCmdPalette() {
    if (cmdInput) cmdInput.value = '';
    cmdResults = COMMANDS.slice();
    cmdIndex = 0;
    renderCmdList();
    openModal(cmdModal);
  }

  if (openCmdBtn) openCmdBtn.addEventListener('click', openCmdPalette);

  if (cmdInput) {
    cmdInput.addEventListener('input', () => {
      const q = cmdInput.value.trim().toLowerCase();
      cmdResults = COMMANDS.filter((c) => c.label.toLowerCase().includes(q) || c.meta.toLowerCase().includes(q));
      cmdIndex = 0;
      renderCmdList();
    });
    cmdInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        cmdIndex = (cmdIndex + 1) % Math.max(1, cmdResults.length);
        renderCmdList();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        cmdIndex = (cmdIndex - 1 + Math.max(1, cmdResults.length)) % Math.max(1, cmdResults.length);
        renderCmdList();
      } else if (e.key === 'Enter' && cmdResults[cmdIndex]) {
        e.preventDefault();
        const chosen = cmdResults[cmdIndex];
        closeAllModals();
        chosen.run();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (activeModalEl === cmdModal) closeAllModals();
      else openCmdPalette();
      return;
    }
    if (e.key === 'Escape') {
      closeThemePopover();
      if (activeModalEl) closeAllModals();
      return;
    }
    if (activeModalEl === sysModal) {
      if (e.key === 'ArrowLeft') renderSystemModal(activeSystemIdx - 1);
      if (e.key === 'ArrowRight') renderSystemModal(activeSystemIdx + 1);
    }
  });

  /* 10. Magnetic Pointer Hover (Desktop Fine Pointer) */
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.11;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* 11. Print & Year */
  const printBtn = document.getElementById('print-resume-btn');
  if (printBtn) printBtn.addEventListener('click', () => window.print());

  const footerYear = document.getElementById('footer-year');
  if (footerYear) footerYear.textContent = String(new Date().getFullYear());

  /* 12. Boot Initial Route & Resize Sync */
  const initialHash = window.location.hash.replace(/^#/, '').toLowerCase();
  navigateTo(initialHash || 'overview', { fromHash: true, preserveScroll: true });

  window.addEventListener('resize', syncActivePageIndicators, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncActivePageIndicators);
  }
})();
