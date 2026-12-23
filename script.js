/* Karan Sisodiya — Robust Adaptive Interactive App Engine */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Safe Storage & History Helpers (resilient in private mode & file://) */
  function safeGet(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function safeSet(key, val) {
    try { localStorage.setItem(key, val); } catch {}
  }
  function safeRemove(key) {
    try { localStorage.removeItem(key); } catch {}
  }
  function safePushHash(hash) {
    try {
      if (window.location.hash !== hash) history.pushState(null, '', hash);
    } catch {
      try { window.location.hash = hash; } catch {}
    }
  }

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
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email} to clipboard`);
        return;
      }
    } catch {}
    // Fallback copy for non-HTTPS / file://
    try {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(`Copied ${email} to clipboard`);
    } catch {
      showToast(`Email: ${email}`);
    }
  }

  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', () => copyEmail(btn.dataset.copyEmail || 'ksisodiya90@gmail.com'));
  });

  /* 3. Scroll Reading Progress Hairline */
  const progressBar = document.getElementById('scroll-progress-bar');
  let progressTicking = false;
  function updateScrollProgress() {
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 40 ? Math.min(1, Math.max(0, (window.scrollY || 0) / max)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    progressTicking = false;
  }
  window.addEventListener('scroll', () => {
    if (!progressTicking) {
      requestAnimationFrame(updateScrollProgress);
      progressTicking = true;
    }
  }, { passive: true });

  /* 4. Sliding Pill Indicator & Overflow Cues */
  function moveIndicator(indicator, activeEl) {
    if (!indicator || !activeEl || activeEl.offsetWidth === 0) return;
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

  /* 5. Multi-Page Directional Router (with View Transitions Progressive Enhancement) */
  const PAGES = ['overview', 'experience', 'projects', 'skills', 'credentials'];
  const pageEls = Array.from(document.querySelectorAll('.app-page[data-page]'));
  const navLinks = Array.from(document.querySelectorAll('.app-nav__link[data-route]'));
  const dockLinks = Array.from(document.querySelectorAll('.dock-item[data-route]'));
  const navIndicator = document.getElementById('app-nav-indicator');

  let currentPage = 'overview';

  function syncActivePageIndicators() {
    const activeNav = navLinks.find((l) => l.dataset.route === currentPage);
    moveIndicator(navIndicator, activeNav);

    const activeRoleTab = document.querySelector('#role-tabs .pill-tab.is-active');
    moveIndicator(document.getElementById('role-tab-indicator'), activeRoleTab);

    const activeSkillTab = document.querySelector('#skill-tabs .pill-tab.is-active');
    moveIndicator(document.getElementById('skill-tab-indicator'), activeSkillTab);

    updateOverflowCues();
    updateScrollProgress();
  }

  function applyRouteDOM(target, goingBack, scrollToContact, preserveScroll) {
    currentPage = target;

    pageEls.forEach((sec) => {
      const match = sec.dataset.page === target;
      sec.classList.toggle('is-active', match);
      sec.classList.toggle('dir-back', match && goingBack);
    });

    navLinks.forEach((l) => {
      const match = l.dataset.route === target;
      l.classList.toggle('is-active', match);
      l.setAttribute('aria-current', match ? 'page' : 'false');
    });

    dockLinks.forEach((l) => {
      const match = l.dataset.route === target;
      l.classList.toggle('is-active', match);
      l.setAttribute('aria-current', match ? 'page' : 'false');
    });

    if (scrollToContact) {
      const contactEl = document.getElementById('contact');
      if (contactEl) {
        requestAnimationFrame(() => contactEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' }));
      }
    } else if (!preserveScroll) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    requestAnimationFrame(syncActivePageIndicators);
  }

  function navigateTo(route, opts) {
    const options = opts || {};
    let target = route;
    let scrollToContact = false;
    if (target === 'systems') target = 'projects';
    if (target === 'contact') {
      target = 'credentials';
      scrollToContact = true;
    }
    if (!PAGES.includes(target)) target = 'overview';

    const prevIdx = PAGES.indexOf(currentPage);
    const nextIdx = PAGES.indexOf(target);
    const goingBack = nextIdx < prevIdx;
    const changed = target !== currentPage;

    if (!options.fromHash) safePushHash(`#${target}`);

    const runUpdate = () => applyRouteDOM(target, goingBack, scrollToContact, options.preserveScroll);

    if (changed && !options.initial && !prefersReducedMotion && typeof document.startViewTransition === 'function') {
      try {
        document.startViewTransition(runUpdate);
        return;
      } catch {}
    }
    runUpdate();
  }

  document.querySelectorAll('[data-route]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const route = el.dataset.route;
      if (!route) return;
      e.preventDefault();
      const openSystemId = el.dataset.openSystem;
      closeThemePopover();
      navigateTo(route);
      if (openSystemId) setTimeout(() => openSystemModal(openSystemId), 100);
    });
  });

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace(/^#/, '').toLowerCase();
    navigateTo(hash || 'overview', { fromHash: true });
  });

  /* 6. Theme Studio Engine (6 Curated Themes + OS Auto Mode) */
  const themeBtn = document.getElementById('theme-menu-btn');
  const themePopover = document.getElementById('theme-popover');
  const themeAutoBtn = document.getElementById('theme-auto-btn');
  const themeOptions = Array.from(document.querySelectorAll('[data-theme-choice]'));
  const metaThemeColor = document.getElementById('meta-theme-color');

  const THEMES = {
    alabaster: { label: 'Alabaster', bg: '#f9f8f5' },
    tidewater: { label: 'Tidewater', bg: '#f2f6f7' },
    sandstone: { label: 'Sandstone', bg: '#f7f3eb' },
    chartroom: { label: 'Chartroom', bg: '#12171d' },
    abyss: { label: 'Abyss', bg: '#0b141a' },
    graphite: { label: 'Graphite', bg: '#111315' },
  };

  function applyTheme(name, opts) {
    const options = opts || {};
    if (!THEMES[name]) return;
    document.documentElement.setAttribute('data-theme', name);
    if (metaThemeColor) metaThemeColor.setAttribute('content', THEMES[name].bg);
    if (options.persist !== false) safeSet('ks-theme', name);
    themeOptions.forEach((opt) => {
      const active = opt.dataset.themeChoice === name;
      opt.classList.toggle('is-selected', active);
      opt.setAttribute('aria-checked', String(active));
    });
    if (options.announce) showToast(`Theme: ${THEMES[name].label}`);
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
        applyTheme(opt.dataset.themeChoice, { persist: true, announce: true });
        closeThemePopover();
      });
    });

    if (themeAutoBtn) {
      themeAutoBtn.addEventListener('click', () => {
        safeRemove('ks-theme');
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        applyTheme(prefersDark ? 'chartroom' : 'alabaster', { persist: false, announce: false });
        showToast('Theme: Auto (OS)');
        closeThemePopover();
      });
    }

    document.addEventListener('click', (e) => {
      if (!themePopover.contains(e.target) && !themeBtn.contains(e.target)) {
        closeThemePopover();
      }
    });
  }

  if (window.matchMedia) {
    const darkMq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSchemeChange = (e) => {
      if (!safeGet('ks-theme')) {
        applyTheme(e.matches ? 'chartroom' : 'alabaster', { persist: false, announce: false });
      }
    };
    if (darkMq.addEventListener) darkMq.addEventListener('change', onSchemeChange);
  }

  applyTheme(document.documentElement.getAttribute('data-theme') || 'alabaster', { persist: false, announce: false });

  /* 7. Experience Role Switcher */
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
      card.classList.toggle('is-hidden', role !== 'all' && card.dataset.role !== role);
    });
    requestAnimationFrame(updateScrollProgress);
  }

  roleTabs.forEach((tab) => tab.addEventListener('click', () => selectRoleFilter(tab.dataset.roleFilter)));

  /* 8. Skills Category Tabs & Whole-Token Cross-Highlighting */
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
    requestAnimationFrame(updateScrollProgress);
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

  /* 9. Accessible Modals (Focus Trap + Mobile Swipe-Down Bottom Sheets) */
  const SYSTEMS = [
    {
      id: 'graphql-platform',
      kicker: 'PROJECT 01 · GO + AWS APPSYNC',
      title: 'Serverless Go GraphQL Services',
      leftLabel: 'Services Built',
      leftText:
        'Go resolvers on AWS Lambda behind AppSync for spatial geometry shapes (point, line, polygon, circle), versioned CRUD & SPX/XML export, subscription lifecycle (subscribe, unsubscribe, status, subscriber lists), external water-level data, optional feature config in licensing, and license admin accounts (creation, email/username search, invitation emails).',
      rightLabel: 'DynamoDB & Cognito Design',
      rightText:
        'Runs on a multi-region AWS platform (5 data regions with a global user table) across dev, test, and production. For username search, reused Cognito’s existing username lookup instead of adding a new DynamoDB GSI—avoiding both an extra index and a migration. Proposed a key account manager index modelled on the existing email index.',
      tags: ['Go', 'AWS AppSync', 'AWS Lambda', 'DynamoDB', 'Amazon Cognito'],
      svg: `
        <svg class="arch-svg" viewBox="0 0 740 154" role="img" aria-label="Serverless Go GraphQL Services flow: Cognito OTP and username lookup plus Global User Table feeding AWS AppSync GraphQL services, Go on AWS Lambda, and DynamoDB">
          <defs>
            <marker id="m1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow" /></marker>
            <marker id="m1a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow--accent" /></marker>
          </defs>
          <rect x="8" y="8" width="184" height="110" rx="6" class="arch-group" />
          <text x="18" y="24" class="arch-caption">IDENTITY &amp; LOOKUP</text>
          <rect x="20" y="34" width="160" height="34" rx="5" class="arch-box arch-box--accent" />
          <text x="100" y="50" text-anchor="middle" class="arch-title">Amazon Cognito</text>
          <text x="100" y="62" text-anchor="middle" class="arch-sub">OTP · Username Lookup</text>
          <rect x="20" y="76" width="160" height="32" rx="5" class="arch-box" />
          <text x="100" y="92" text-anchor="middle" class="arch-title">Global User Table</text>
          <text x="100" y="103" text-anchor="middle" class="arch-sub">Email &amp; Admin Access</text>

          <rect x="214" y="8" width="518" height="110" rx="6" class="arch-group" />
          <text x="226" y="24" class="arch-caption">REGIONAL API &amp; DATA (DEV · TEST · PROD)</text>
          <rect x="228" y="40" width="144" height="58" rx="5" class="arch-box arch-box--accent" />
          <text x="300" y="65" text-anchor="middle" class="arch-title">AWS AppSync</text>
          <text x="300" y="81" text-anchor="middle" class="arch-sub">GraphQL Services</text>

          <rect x="404" y="40" width="146" height="58" rx="5" class="arch-box arch-box--accent" />
          <text x="477" y="65" text-anchor="middle" class="arch-title">Go on Lambda</text>
          <text x="477" y="81" text-anchor="middle" class="arch-sub">Repo &amp; DI Patterns</text>

          <rect x="582" y="40" width="136" height="58" rx="5" class="arch-box" />
          <text x="650" y="65" text-anchor="middle" class="arch-title">DynamoDB</text>
          <text x="650" y="81" text-anchor="middle" class="arch-sub">Email &amp; Manager GSIs</text>

          <path d="M180 51 L224 62" class="arch-line arch-line--accent" marker-end="url(#m1a)" />
          <path d="M180 92 L224 80" class="arch-line" marker-end="url(#m1)" />
          <path d="M372 69 L400 69" class="arch-line arch-line--accent" marker-end="url(#m1a)" />
          <path d="M550 69 L578 69" class="arch-line" marker-end="url(#m1)" />
          <text x="370" y="140" text-anchor="middle" class="arch-sub">Username search served via Cognito — no new GSI, no migration</text>
        </svg>
      `,
    },
    {
      id: 'telemetry-pipeline',
      kicker: 'PROJECT 02 · TELEMETRY',
      title: 'Water-Level Telemetry Pipeline',
      leftLabel: 'External Data Ingestion',
      leftText:
        'Integrated external maritime observation and water-level REST APIs (wind, tide, current, and water-level readings) into the marine cloud platform.',
      rightLabel: 'Normalization & Delivery',
      rightText:
        'Built an event-driven Go AWS Lambda that fetches incoming observations, converts water-level values from centimetres to metres, and publishes live updates downstream over MQTT (Mosquitto).',
      tags: ['Go', 'AWS Lambda', 'MQTT (Mosquitto)', 'External RESTful APIs'],
      svg: `
        <svg class="arch-svg" viewBox="0 0 740 112" role="img" aria-label="Water-Level Telemetry Pipeline flow: External Maritime Observation REST API to Go AWS Lambda converting centimetres to metres to MQTT Mosquitto broker to Cloud Platform">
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
      kicker: 'PROJECT 03 · QUALITY & CI',
      title: 'GraphQL API Integration Test Harness',
      leftLabel: 'Schema & Access Verification',
      leftText:
        'Automated service tests and cross-user flow tests checking 13 GraphQL schemas directly against the deployed API. Verifies Cognito authentication, role permissions across 3 roles, tenant isolation, and resource sharing.',
      rightLabel: 'CI Automation',
      rightText:
        'Runs automatically on every GitLab merge request using OIDC authentication to AWS and outputs an HTML report. Parallel execution runs the suite in about 2 minutes.',
      tags: ['GraphQL', '13 Schemas', '3 Roles', 'GitLab CI', 'HTML Report'],
      svg: `
        <svg class="arch-svg" viewBox="0 0 740 124" role="img" aria-label="GraphQL API Integration Test Harness flow: GitLab Merge Request with OIDC AWS Auth runs parallel service and cross-user flow tests against 13 deployed AppSync schemas and 3 roles in about 2 minutes, generating an HTML report">
          <defs>
            <marker id="m3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow" /></marker>
            <marker id="m3a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow--accent" /></marker>
          </defs>
          <rect x="8" y="20" width="148" height="64" rx="5" class="arch-box" />
          <text x="82" y="46" text-anchor="middle" class="arch-title">GitLab MR CI</text>
          <text x="82" y="64" text-anchor="middle" class="arch-sub">OIDC Auth to AWS</text>

          <rect x="190" y="20" width="188" height="64" rx="5" class="arch-box arch-box--accent" />
          <text x="284" y="46" text-anchor="middle" class="arch-title">Parallel Suite (~2m)</text>
          <text x="284" y="64" text-anchor="middle" class="arch-sub">Service + Cross-User Flows</text>

          <rect x="412" y="20" width="166" height="64" rx="5" class="arch-box" />
          <text x="495" y="46" text-anchor="middle" class="arch-title">Deployed AppSync</text>
          <text x="495" y="64" text-anchor="middle" class="arch-sub">13 Schemas · 3 Roles</text>

          <rect x="612" y="20" width="120" height="64" rx="5" class="arch-box arch-box--accent" />
          <text x="672" y="46" text-anchor="middle" class="arch-title">HTML Report</text>
          <text x="672" y="64" text-anchor="middle" class="arch-sub">Every MR Gate</text>

          <path d="M156 52 L186 52" class="arch-line" marker-end="url(#m3)" />
          <path d="M378 52 L408 52" class="arch-line arch-line--accent" marker-end="url(#m3a)" />
          <path d="M578 52 L608 52" class="arch-line" marker-end="url(#m3)" />
          <text x="370" y="108" text-anchor="middle" class="arch-sub">Schema checks · Role permissions · Tenant isolation · Resource sharing</text>
        </svg>
      `,
    },
    {
      id: 'gmde-mvp',
      kicker: 'PROJECT 04 · FRONTEND MVP',
      title: 'Maritime Alert Map MVP',
      leftLabel: 'Interactive Map Workflows',
      leftText:
        'Built an MVP web app displaying maritime alerts on Google Maps with geographic boundary filtering and structured alert creation.',
      rightLabel: 'Frontend Stack & Delivery',
      rightText:
        'Developed with React, TypeScript, and Material UI and shipped continuously via automated GitLab Pages deployments.',
      tags: ['React', 'TypeScript', 'Material UI', 'Google Maps', 'GitLab Pages'],
      svg: `
        <svg class="arch-svg" viewBox="0 0 740 112" role="img" aria-label="Maritime Alert Map MVP flow: GitLab Pages CI deployment serves React, TypeScript, and Material UI app integrated with Google Maps for geographic alert filtering and alert creation">
          <defs>
            <marker id="m4" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow" /></marker>
            <marker id="m4a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow--accent" /></marker>
          </defs>
          <rect x="22" y="22" width="180" height="64" rx="5" class="arch-box" />
          <text x="112" y="48" text-anchor="middle" class="arch-title">GitLab Pages</text>
          <text x="112" y="66" text-anchor="middle" class="arch-sub">Automated CI Deploy</text>

          <rect x="258" y="22" width="212" height="64" rx="5" class="arch-box arch-box--accent" />
          <text x="364" y="48" text-anchor="middle" class="arch-title">Alert Map MVP</text>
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

  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.offsetParent !== null);
  }

  function openModal(modalEl) {
    if (!modalEl) return;
    closeThemePopover();
    if (activeModalEl && activeModalEl !== modalEl) closeAllModals();
    lastFocusedEl = document.activeElement;
    activeModalEl = modalEl;
    modalEl.classList.add('is-open');
    modalEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    const focusables = getFocusable(modalEl);
    if (focusables[0]) setTimeout(() => focusables[0].focus(), 50);
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop.is-open').forEach((m) => {
      m.classList.remove('is-open');
      m.setAttribute('aria-hidden', 'true');
      const sheet = m.querySelector('[data-sheet]');
      if (sheet) sheet.style.transform = '';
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

  function populateSystemModal(idx) {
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

  function stepSystemModal(nextIdx) {
    if (!sysBody || prefersReducedMotion) {
      populateSystemModal(nextIdx);
      return;
    }
    sysBody.classList.add('is-swapping');
    setTimeout(() => {
      populateSystemModal(nextIdx);
      sysBody.classList.remove('is-swapping');
    }, 150);
  }

  function openSystemModal(id) {
    const idx = SYSTEMS.findIndex((s) => s.id === id);
    populateSystemModal(idx >= 0 ? idx : 0);
    openModal(sysModal);
  }

  document.querySelectorAll('[data-open-system]').forEach((btn) => {
    if (btn.hasAttribute('data-route')) return;
    btn.addEventListener('click', () => openSystemModal(btn.dataset.openSystem));
  });

  const sysPrev = document.getElementById('sys-prev-btn');
  const sysNext = document.getElementById('sys-next-btn');
  if (sysPrev) sysPrev.addEventListener('click', () => stepSystemModal(activeSystemIdx - 1));
  if (sysNext) sysNext.addEventListener('click', () => stepSystemModal(activeSystemIdx + 1));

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

  /* Mobile Bottom-Sheet Swipe-Down-to-Dismiss */
  document.querySelectorAll('[data-sheet]').forEach((sheet) => {
    let startY = 0;
    let deltaY = 0;
    let dragging = false;

    sheet.addEventListener('touchstart', (e) => {
      if (window.innerWidth > 720 || sheet.scrollTop > 0 || !e.touches[0]) return;
      startY = e.touches[0].clientY;
      deltaY = 0;
      dragging = true;
      sheet.style.transition = 'none';
    }, { passive: true });

    sheet.addEventListener('touchmove', (e) => {
      if (!dragging || !e.touches[0]) return;
      deltaY = Math.max(0, e.touches[0].clientY - startY);
      if (deltaY > 4) sheet.style.transform = `translateY(${deltaY}px)`;
    }, { passive: true });

    sheet.addEventListener('touchend', () => {
      if (!dragging) return;
      dragging = false;
      sheet.style.transition = '';
      if (deltaY > 85) {
        closeAllModals();
      } else {
        sheet.style.transform = '';
      }
    });
  });

  /* 10. Command Palette (⌘K / Ctrl+K) */
  const cmdModal = document.getElementById('cmd-modal');
  const cmdInput = document.getElementById('cmd-input');
  const cmdList = document.getElementById('cmd-list');
  const openCmdBtn = document.getElementById('open-cmd-btn');

  const COMMANDS = [
    { label: 'Go to Overview', meta: 'Page · 1', run: () => navigateTo('overview') },
    { label: 'Go to Experience', meta: 'Page · 2', run: () => navigateTo('experience') },
    { label: 'Go to Projects', meta: 'Page · 3', run: () => navigateTo('projects') },
    { label: 'Go to Skills', meta: 'Page · 4', run: () => navigateTo('skills') },
    { label: 'Go to Education & Contact', meta: 'Page · 5', run: () => navigateTo('credentials') },
    { label: 'Inspect Serverless Go GraphQL Services', meta: 'Project', run: () => openSystemModal('graphql-platform') },
    { label: 'Inspect Water-Level Telemetry Pipeline', meta: 'Project', run: () => openSystemModal('telemetry-pipeline') },
    { label: 'Inspect GraphQL API Integration Test Harness', meta: 'Project', run: () => openSystemModal('test-harness') },
    { label: 'Inspect Maritime Alert Map MVP', meta: 'Project', run: () => openSystemModal('gmde-mvp') },
    { label: 'Open Quick Contact', meta: 'Popup', run: () => openModal(document.getElementById('contact-modal')) },
    { label: 'Copy Email (ksisodiya90@gmail.com)', meta: 'Action', run: () => copyEmail('ksisodiya90@gmail.com') },
    { label: 'Theme: Alabaster (Warm Light)', meta: 'Theme', run: () => applyTheme('alabaster', { persist: true, announce: true }) },
    { label: 'Theme: Tidewater (Cool Mist)', meta: 'Theme', run: () => applyTheme('tidewater', { persist: true, announce: true }) },
    { label: 'Theme: Sandstone (Warm Editorial)', meta: 'Theme', run: () => applyTheme('sandstone', { persist: true, announce: true }) },
    { label: 'Theme: Chartroom (Midnight Dark)', meta: 'Theme', run: () => applyTheme('chartroom', { persist: true, announce: true }) },
    { label: 'Theme: Abyss (Deep Ocean Dark)', meta: 'Theme', run: () => applyTheme('abyss', { persist: true, announce: true }) },
    { label: 'Theme: Graphite (High-Contrast Dark)', meta: 'Theme', run: () => applyTheme('graphite', { persist: true, announce: true }) },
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

  /* 11. Keyboard Shortcuts & Modal Focus Trap */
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

    // Focus trap inside active modal
    if (activeModalEl && e.key === 'Tab') {
      const focusables = getFocusable(activeModalEl);
      if (focusables.length) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
      return;
    }

    if (activeModalEl === sysModal) {
      if (e.key === 'ArrowLeft') stepSystemModal(activeSystemIdx - 1);
      if (e.key === 'ArrowRight') stepSystemModal(activeSystemIdx + 1);
      return;
    }

    // Page & Theme shortcuts when not typing in an input
    const tag = document.activeElement ? document.activeElement.tagName : '';
    if (activeModalEl || tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return;

    const numIdx = ['1', '2', '3', '4', '5'].indexOf(e.key);
    if (numIdx !== -1) {
      navigateTo(PAGES[numIdx]);
    } else if (e.key.toLowerCase() === 't' && themeBtn && themePopover) {
      const open = themePopover.classList.toggle('is-open');
      themeBtn.setAttribute('aria-expanded', String(open));
    }
  });

  /* 12. Desktop Fine-Pointer Micro-Interactions (Magnetic + Card Spotlight) */
  if (!prefersReducedMotion && finePointer) {
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.1;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.13;
        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });

    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(0)}px`);
        card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(0)}px`);
      }, { passive: true });
    });
  }

  /* 13. Print & Footer Year */
  const printBtn = document.getElementById('print-resume-btn');
  if (printBtn) printBtn.addEventListener('click', () => window.print());

  const footerYear = document.getElementById('footer-year');
  if (footerYear) footerYear.textContent = String(new Date().getFullYear());

  /* 14. Boot Initial Route & Resize Sync */
  const initialHash = window.location.hash.replace(/^#/, '').toLowerCase();
  navigateTo(initialHash || 'overview', { fromHash: true, preserveScroll: true, initial: true });

  window.addEventListener('resize', syncActivePageIndicators, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncActivePageIndicators);
  }
})();
