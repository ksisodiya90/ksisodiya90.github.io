/* Karan Sisodiya — 3-Tab Interactive Resume App Engine
   Animated SVG Walkthroughs · Contact & Quick Summary · 1-Tap Dark/Light + 6-Palette Studio */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function safeGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
  function safeSet(k, v) { try { localStorage.setItem(k, v); } catch {} }
  function safeRemove(k) { try { localStorage.removeItem(k); } catch {} }
  function safePushHash(h) {
    try { if (window.location.hash !== h) history.pushState(null, '', h); }
    catch { try { window.location.hash = h; } catch {} }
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

  /* 2. Toast & Resilient Clipboard Copy */
  const toast = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2300);
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return;
      }
    } catch {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (!ok) throw new Error('copy failed');
      showToast(successMsg);
    } catch {
      showToast('Copy unavailable — select text manually');
    }
  }

  function burstAt(x, y, count) {
    if (prefersReducedMotion) return;
    const n = count || 12;
    const style = getComputedStyle(document.documentElement);
    const colors = [
      style.getPropertyValue('--accent').trim() || '#1b6474',
      style.getPropertyValue('--ink-primary').trim() || '#161e27',
      '#34d399',
    ];
    for (let i = 0; i < n; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'spark-dot';
      const angle = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.35;
      const dist = 28 + Math.random() * 44;
      dot.style.left = `${x}px`;
      dot.style.top = `${y}px`;
      dot.style.background = colors[i % colors.length];
      dot.style.setProperty('--dx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
      dot.style.setProperty('--dy', `${(Math.sin(angle) * dist).toFixed(1)}px`);
      document.body.appendChild(dot);
      setTimeout(() => dot.remove(), 720);
    }
  }

  function burstFromEl(el, count) {
    if (!el || prefersReducedMotion) return;
    const r = el.getBoundingClientRect();
    burstAt(r.left + r.width / 2, r.top + r.height / 2, count || 12);
  }

  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const email = btn.dataset.copyEmail || 'ksisodiya90@gmail.com';
      copyText(email, `Copied ${email} to clipboard`);
      burstFromEl(btn, 12);
    });
  });

  const copySummaryBtn = document.getElementById('copy-summary-btn');
  const summaryTextEl = document.getElementById('quick-summary-text');
  if (copySummaryBtn && summaryTextEl) {
    copySummaryBtn.addEventListener('click', () => {
      copyText(summaryTextEl.textContent.trim(), 'Quick summary copied to clipboard');
      burstFromEl(copySummaryBtn, 14);
    });
  }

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

  /* 5. Streamlined 3-Tab Router (Overview · Experience · Contact) */
  const PAGES = ['overview', 'experience', 'contact'];
  const pageEls = Array.from(document.querySelectorAll('.app-page[data-page]'));
  const navLinks = Array.from(document.querySelectorAll('.app-nav__link[data-route]'));
  const dockLinks = Array.from(document.querySelectorAll('.dock-item[data-route]'));
  const navIndicator = document.getElementById('app-nav-indicator');

  let currentPage = 'overview';
  let pendingRoute = 'overview';
  let pendingAnchor = null;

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

  function applyRouteDOM(target, goingBack, scrollAnchor, preserveScroll, isInitial, scrollTargetEl) {
    const prevPageEl = pageEls.find((sec) => sec.classList.contains('is-active'));
    const focusWasInsidePrev = !isInitial && prevPageEl && prevPageEl.dataset.page !== target && prevPageEl.contains(document.activeElement);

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

    if (scrollTargetEl) {
      requestAnimationFrame(() => scrollTargetEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' }));
    } else if (scrollAnchor) {
      const anchorEl = document.getElementById(scrollAnchor);
      if (anchorEl) {
        requestAnimationFrame(() => anchorEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' }));
      }
    } else if (!preserveScroll) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    if (focusWasInsidePrev) {
      const activeSec = pageEls.find((sec) => sec.dataset.page === target);
      const heading = activeSec ? activeSec.querySelector('h1[tabindex="-1"], h2[tabindex="-1"]') : null;
      if (heading) {
        requestAnimationFrame(() => {
          try { heading.focus({ preventScroll: true }); } catch { heading.focus(); }
        });
      }
    }

    requestAnimationFrame(syncActivePageIndicators);
  }

  function navigateTo(route, opts) {
    const options = opts || {};
    let target = route;
    let scrollAnchor = options.scrollTo || null;

    if (target === 'skills' || target === 'projects' || target === 'systems') {
      scrollAnchor = target === 'systems' ? 'projects' : target;
      target = 'overview';
    } else if (target === 'credentials') {
      scrollAnchor = target;
      target = 'experience';
    }

    if (!PAGES.includes(target)) target = 'overview';

    // Deduplicate simultaneous popstate + hashchange events in the same tick
    if (options.fromHash && !options.initial && target === pendingRoute && scrollAnchor === pendingAnchor) {
      return;
    }

    const prevIdx = PAGES.indexOf(pendingRoute);
    const nextIdx = PAGES.indexOf(target);
    const goingBack = nextIdx < prevIdx;
    const changed = target !== pendingRoute;

    pendingRoute = target;
    pendingAnchor = scrollAnchor;

    if (!options.fromHash && (changed || scrollAnchor)) {
      safePushHash(`#${scrollAnchor || target}`);
    }

    const runUpdate = () => applyRouteDOM(target, goingBack, scrollAnchor, options.preserveScroll, options.initial, options.scrollTargetEl);

    if (changed && !options.initial && !prefersReducedMotion && typeof document.startViewTransition === 'function') {
      try {
        const vt = document.startViewTransition(runUpdate);
        if (vt) {
          if (vt.ready) vt.ready.catch(() => {});
          if (vt.finished) vt.finished.catch(() => {});
          if (vt.updateCallbackDone) vt.updateCallbackDone.catch(() => {});
        }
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
      navigateTo(route);
    });
  });

  function syncFromHash() {
    const hash = window.location.hash.replace(/^#/, '').toLowerCase();
    navigateTo(hash || 'overview', { fromHash: true });
  }
  window.addEventListener('hashchange', syncFromHash);
  window.addEventListener('popstate', syncFromHash);

  /* 6. 1-Tap Quick Light/Dark Toggle + 6-Palette Theme Studio */
  const quickThemeBtn = document.getElementById('quick-theme-toggle');
  const themeModal = document.getElementById('theme-modal');
  const themeAutoBtn = document.getElementById('theme-auto-btn');
  const themeOptions = Array.from(document.querySelectorAll('[data-theme-choice]'));
  const metaThemeColor = document.getElementById('meta-theme-color');

  const THEMES = {
    alabaster: { label: 'Alabaster', bg: '#f9f8f5', dark: false },
    tidewater: { label: 'Tidewater', bg: '#f2f6f7', dark: false },
    sandstone: { label: 'Sandstone', bg: '#f7f3eb', dark: false },
    chartroom: { label: 'Chartroom', bg: '#12171d', dark: true },
    abyss: { label: 'Abyss', bg: '#0b141a', dark: true },
    graphite: { label: 'Graphite', bg: '#111315', dark: true },
  };

  let lastLightTheme = 'alabaster';
  let lastDarkTheme = 'chartroom';

  function applyTheme(name, opts) {
    const options = opts || {};
    const cfg = THEMES[name];
    if (!cfg) return;
    document.documentElement.setAttribute('data-theme', name);
    if (metaThemeColor) metaThemeColor.setAttribute('content', cfg.bg);
    if (cfg.dark) lastDarkTheme = name;
    else lastLightTheme = name;
    if (quickThemeBtn) {
      quickThemeBtn.setAttribute('aria-pressed', String(cfg.dark));
      quickThemeBtn.setAttribute('aria-label', cfg.dark ? 'Switch to light mode' : 'Switch to dark mode');
    }
    if (options.persist !== false) safeSet('ks-theme', name);
    themeOptions.forEach((opt) => {
      const active = opt.dataset.themeChoice === name;
      opt.classList.toggle('is-selected', active);
      opt.setAttribute('aria-pressed', String(active));
    });
    if (options.announce) showToast(`Theme: ${cfg.label}`);
  }

  if (quickThemeBtn) {
    quickThemeBtn.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'alabaster';
      const isDark = THEMES[cur] ? THEMES[cur].dark : false;
      applyTheme(isDark ? lastLightTheme : lastDarkTheme, { persist: true, announce: true });
    });
  }

  themeOptions.forEach((opt) => {
    opt.addEventListener('click', () => {
      applyTheme(opt.dataset.themeChoice, { persist: true, announce: true });
      closeAllModals();
    });
  });

  if (themeAutoBtn) {
    themeAutoBtn.addEventListener('click', () => {
      safeRemove('ks-theme');
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      applyTheme(prefersDark ? 'chartroom' : 'alabaster', { persist: false, announce: false });
      showToast('Theme: Auto (OS)');
      closeAllModals();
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
      t.setAttribute('aria-pressed', String(match));
    });
    moveIndicator(roleIndicator, active);

    roleCards.forEach((card) => {
      card.classList.toggle('is-hidden', role !== 'all' && card.dataset.role !== role);
    });
    requestAnimationFrame(updateScrollProgress);
  }

  roleTabs.forEach((tab) => tab.addEventListener('click', () => selectRoleFilter(tab.dataset.roleFilter)));

  /* 8. Front-Page Skills Filter & Whole-Token Cross-Highlighting */
  const skillTabs = Array.from(document.querySelectorAll('#skill-tabs .pill-tab'));
  const skillIndicator = document.getElementById('skill-tab-indicator');
  const skillsGrid = document.getElementById('skills-grid');
  const skillGroups = Array.from(document.querySelectorAll('.skill-group'));

  function selectSkillCategory(cat) {
    const active = skillTabs.find((t) => t.dataset.category === cat) || skillTabs[0];
    skillTabs.forEach((t) => {
      const match = t === active;
      t.classList.toggle('is-active', match);
      t.setAttribute('aria-pressed', String(match));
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
  skillPills.forEach((p) => p.setAttribute('aria-pressed', 'false'));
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
    skillPills.forEach((p) => {
      p.classList.remove('is-selected');
      p.setAttribute('aria-pressed', 'false');
    });
    roleBullets.forEach((b) => b.classList.remove('is-match', 'is-dimmed'));
    if (filterBar) filterBar.classList.remove('is-visible');
  }

  function applySkillHighlight(key, label) {
    if (activeSkill === key) {
      clearSkillHighlight();
      showToast(`Cleared ${label} filter`);
      return;
    }
    activeSkill = key;
    const norm = key.trim().toLowerCase();

    skillPills.forEach((p) => {
      const selected = p.dataset.skill === key;
      p.classList.toggle('is-selected', selected);
      p.setAttribute('aria-pressed', String(selected));
    });

    let matches = 0;
    let firstMatchEl = null;
    roleBullets.forEach((b) => {
      const hit = bulletTokens.get(b).has(norm);
      b.classList.toggle('is-match', hit);
      b.classList.toggle('is-dimmed', !hit);
      if (hit) {
        matches += 1;
        if (!firstMatchEl) firstMatchEl = b;
      }
    });

    if (filterBar && filterText) {
      filterText.textContent = matches === 1
        ? `1 bullet matches ${label}`
        : `${matches} bullets match ${label}`;
      filterBar.classList.add('is-visible');
    }

    selectRoleFilter('all');
    const firstCard = firstMatchEl ? firstMatchEl.closest('.role-card') : null;
    const shouldScrollToMatch = firstCard && firstCard.dataset.role !== 'trelleborg';
    navigateTo('experience', shouldScrollToMatch ? { scrollTargetEl: firstMatchEl } : undefined);
  }

  skillPills.forEach((pill) => {
    pill.addEventListener('click', () => applySkillHighlight(pill.dataset.skill, pill.textContent.trim()));
  });

  if (clearFilterBtn) clearFilterBtn.addEventListener('click', clearSkillHighlight);

  /* 9. Interactive Animated SVG Architecture Walkthroughs */
  const SYSTEMS = [
    {
      id: 'graphql-platform',
      kicker: 'PROJECT 1 OF 4 · GO + AWS APPSYNC',
      title: 'Serverless Go GraphQL Services',
      leftLabel: 'Services Built',
      leftText:
        'Go resolvers on AWS Lambda behind AppSync for spatial geometry shapes (point, line, polygon, circle), versioned CRUD & SPX/XML export, subscription lifecycle (subscribe, unsubscribe, status, subscriber lists), external water-level data, optional feature config in licensing, and license admin accounts (creation, email/username search, invitation emails).',
      rightLabel: 'DynamoDB & Cognito Design',
      rightText:
        'Runs on a multi-region AWS platform (5 data regions with a global user table) across dev, test, and production. For username search, reused Cognito’s existing username lookup instead of adding a new DynamoDB GSI—avoiding both an extra index and a migration. Proposed a key account manager index modeled on the existing email index.',
      tags: ['Go', 'AWS AppSync', 'AWS Lambda', 'DynamoDB', 'Amazon Cognito'],
      steps: [
        { label: '1. Auth & Lookup', nodes: ['n1'], edges: ['e1'], text: 'Amazon Cognito handles OTP login, token refresh, and direct username lookup—eliminating a redundant DynamoDB GSI and migration.' },
        { label: '2. GraphQL API', nodes: ['n1', 'n2', 'n3'], edges: ['e1', 'e2'], text: 'AWS AppSync dispatches authorized GraphQL queries and mutations, resolving account context against the global user table.' },
        { label: '3. Go Resolvers', nodes: ['n3', 'n4'], edges: ['e3'], text: 'Go services on AWS Lambda execute business rules using clean repository and dependency-injection patterns.' },
        { label: '4. DynamoDB Store', nodes: ['n4', 'n5'], edges: ['e4'], text: 'Regional DynamoDB tables and the global user table persist domain records with targeted indexes (email GSI and proposed manager index).' },
      ],
      svg: `
        <svg class="arch-svg" viewBox="0 0 740 176" role="img" aria-label="Serverless Go GraphQL Services flow">
          <defs>
            <marker id="m1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow" /></marker>
            <marker id="m1a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow--accent" /></marker>
          </defs>
          <rect x="8" y="8" width="184" height="132" rx="6" class="arch-group" />
          <text x="18" y="25" class="arch-caption">IDENTITY &amp; LOOKUP</text>
          <g data-step-node="n1">
            <rect x="20" y="36" width="160" height="44" rx="5" class="arch-box arch-box--accent" />
            <text x="100" y="55" text-anchor="middle" class="arch-title">Amazon Cognito</text>
            <text x="100" y="70" text-anchor="middle" class="arch-sub">OTP · Username Lookup</text>
          </g>
          <g data-step-node="n2">
            <rect x="20" y="88" width="160" height="44" rx="5" class="arch-box" />
            <text x="100" y="107" text-anchor="middle" class="arch-title">Global User Table</text>
            <text x="100" y="122" text-anchor="middle" class="arch-sub">Email &amp; Admin Access</text>
          </g>

          <rect x="214" y="8" width="518" height="132" rx="6" class="arch-group" />
          <text x="226" y="25" class="arch-caption">REGIONAL API &amp; DATA (DEV · TEST · PROD)</text>
          <g data-step-node="n3">
            <rect x="228" y="50" width="144" height="62" rx="5" class="arch-box arch-box--accent" />
            <text x="300" y="77" text-anchor="middle" class="arch-title">AWS AppSync</text>
            <text x="300" y="94" text-anchor="middle" class="arch-sub">GraphQL Services</text>
          </g>
          <g data-step-node="n4">
            <rect x="404" y="50" width="146" height="62" rx="5" class="arch-box arch-box--accent" />
            <text x="477" y="77" text-anchor="middle" class="arch-title">Go on Lambda</text>
            <text x="477" y="94" text-anchor="middle" class="arch-sub">Repo &amp; DI Patterns</text>
          </g>
          <g data-step-node="n5">
            <rect x="582" y="50" width="136" height="62" rx="5" class="arch-box" />
            <text x="650" y="77" text-anchor="middle" class="arch-title">DynamoDB</text>
            <text x="650" y="94" text-anchor="middle" class="arch-sub">Email GSI · Regional</text>
          </g>

          <path data-step-edge="e1" d="M180 58 L224 72" class="arch-line arch-line--accent" marker-end="url(#m1a)" />
          <path data-step-edge="e2" d="M228 96 L184 108" class="arch-line" marker-end="url(#m1)" />
          <path data-step-edge="e3" d="M372 81 L400 81" class="arch-line arch-line--accent" marker-end="url(#m1a)" />
          <path data-step-edge="e4" d="M550 81 L578 81" class="arch-line" marker-end="url(#m1)" />
          <text x="370" y="162" text-anchor="middle" class="arch-sub">Username search served via Cognito — no new GSI, no migration</text>
        </svg>
      `,
    },
    {
      id: 'telemetry-pipeline',
      kicker: 'PROJECT 2 OF 4 · TELEMETRY',
      title: 'Water-Level Telemetry Pipeline',
      leftLabel: 'External Data Ingestion',
      leftText: 'Integrated external maritime observation and water-level REST APIs (wind, tide, current, and water-level readings) into the marine cloud platform.',
      rightLabel: 'Normalization & Delivery',
      rightText: 'Built a Go AWS Lambda that fetches incoming observations, converts water-level values from centimeters to meters, and publishes live updates downstream over MQTT (Mosquitto).',
      tags: ['Go', 'AWS Lambda', 'MQTT (Mosquitto)', 'External RESTful APIs'],
      steps: [
        { label: '1. Ingest API', nodes: ['n1', 'n2'], edges: ['e1'], text: 'Go AWS Lambda polls external maritime observation REST endpoints for wind, tide, current, and water-level readings.' },
        { label: '2. Convert cm → m', nodes: ['n2'], edges: [], text: 'Incoming payloads are validated and normalized, converting raw water-level readings from centimeters to meters.' },
        { label: '3. Publish MQTT', nodes: ['n2', 'n3'], edges: ['e2'], text: 'Normalized telemetry messages are published to the Mosquitto MQTT broker.' },
        { label: '4. Live Product', nodes: ['n3', 'n4'], edges: ['e3'], text: 'Downstream cloud services consume live standardized telemetry for maritime operations.' },
      ],
      svg: `
        <svg class="arch-svg" viewBox="0 0 740 112" role="img" aria-label="Water-Level Telemetry Pipeline flow">
          <defs>
            <marker id="m2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow" /></marker>
            <marker id="m2a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow--accent" /></marker>
          </defs>
          <g data-step-node="n1">
            <rect x="10" y="22" width="168" height="64" rx="5" class="arch-box" />
            <text x="94" y="48" text-anchor="middle" class="arch-title">External REST API</text>
            <text x="94" y="66" text-anchor="middle" class="arch-sub">Water-Level · Hydro-Meteo</text>
          </g>
          <g data-step-node="n2">
            <rect x="216" y="22" width="174" height="64" rx="5" class="arch-box arch-box--accent" />
            <text x="303" y="48" text-anchor="middle" class="arch-title">Go AWS Lambda</text>
            <text x="303" y="66" text-anchor="middle" class="arch-sub">Fetch · Convert cm → m</text>
          </g>
          <g data-step-node="n3">
            <rect x="428" y="22" width="136" height="64" rx="5" class="arch-box arch-box--accent" />
            <text x="496" y="48" text-anchor="middle" class="arch-title">MQTT Broker</text>
            <text x="496" y="66" text-anchor="middle" class="arch-sub">Mosquitto Stream</text>
          </g>
          <g data-step-node="n4">
            <rect x="602" y="22" width="128" height="64" rx="5" class="arch-box" />
            <text x="666" y="48" text-anchor="middle" class="arch-title">Cloud Platform</text>
            <text x="666" y="66" text-anchor="middle" class="arch-sub">Live Telemetry</text>
          </g>
          <path data-step-edge="e1" d="M178 54 L212 54" class="arch-line" marker-end="url(#m2)" />
          <path data-step-edge="e2" d="M390 54 L424 54" class="arch-line arch-line--accent" marker-end="url(#m2a)" />
          <path data-step-edge="e3" d="M564 54 L598 54" class="arch-line" marker-end="url(#m2)" />
        </svg>
      `,
    },
    {
      id: 'test-harness',
      kicker: 'PROJECT 3 OF 4 · QUALITY & CI',
      title: 'GraphQL API Integration Test Harness',
      leftLabel: 'Schema & Access Verification',
      leftText: 'Automated service tests and cross-user flow tests checking 13 GraphQL schemas directly against the deployed API. Verifies Cognito authentication, role permissions across 3 roles, tenant isolation, and resource sharing.',
      rightLabel: 'CI Automation',
      rightText: 'Runs automatically on every GitLab merge request using OIDC authentication to AWS and outputs an HTML report. Parallel execution runs the suite in about 2 minutes.',
      tags: ['GraphQL', '13 Schemas', '3 Roles', 'GitLab CI', 'HTML Report'],
      steps: [
        { label: '1. MR Trigger', nodes: ['n1', 'n2'], edges: ['e1'], text: 'Every GitLab merge request authenticates to AWS via OIDC and triggers the automated test harness.' },
        { label: '2. Parallel Run', nodes: ['n2', 'n3'], edges: ['e2'], text: 'Service tests and cross-user flow tests execute in parallel—completing the full run in about 2 minutes.' },
        { label: '3. Verify 13 Schemas', nodes: ['n3'], edges: [], text: 'Checks 13 GraphQL schemas against the deployed AppSync API, verifying 3 roles, tenant isolation, and resource sharing.' },
        { label: '4. HTML Report', nodes: ['n3', 'n4'], edges: ['e3'], text: 'Generates a structured HTML test report attached directly to the merge request for fast review.' },
      ],
      svg: `
        <svg class="arch-svg" viewBox="0 0 740 124" role="img" aria-label="GraphQL API Integration Test Harness flow">
          <defs>
            <marker id="m3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow" /></marker>
            <marker id="m3a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow--accent" /></marker>
          </defs>
          <g data-step-node="n1">
            <rect x="8" y="20" width="148" height="64" rx="5" class="arch-box" />
            <text x="82" y="46" text-anchor="middle" class="arch-title">GitLab MR CI</text>
            <text x="82" y="64" text-anchor="middle" class="arch-sub">OIDC Auth to AWS</text>
          </g>
          <g data-step-node="n2">
            <rect x="190" y="20" width="188" height="64" rx="5" class="arch-box arch-box--accent" />
            <text x="284" y="46" text-anchor="middle" class="arch-title">Parallel Suite (~2m)</text>
            <text x="284" y="64" text-anchor="middle" class="arch-sub">Service + Cross-User Flows</text>
          </g>
          <g data-step-node="n3">
            <rect x="412" y="20" width="166" height="64" rx="5" class="arch-box" />
            <text x="495" y="46" text-anchor="middle" class="arch-title">Deployed AppSync</text>
            <text x="495" y="64" text-anchor="middle" class="arch-sub">13 Schemas · 3 Roles</text>
          </g>
          <g data-step-node="n4">
            <rect x="612" y="20" width="120" height="64" rx="5" class="arch-box arch-box--accent" />
            <text x="672" y="46" text-anchor="middle" class="arch-title">HTML Report</text>
            <text x="672" y="64" text-anchor="middle" class="arch-sub">Every MR Gate</text>
          </g>
          <path data-step-edge="e1" d="M156 52 L186 52" class="arch-line" marker-end="url(#m3)" />
          <path data-step-edge="e2" d="M378 52 L408 52" class="arch-line arch-line--accent" marker-end="url(#m3a)" />
          <path data-step-edge="e3" d="M578 52 L608 52" class="arch-line" marker-end="url(#m3)" />
          <text x="370" y="108" text-anchor="middle" class="arch-sub">Schema checks · Role permissions · Tenant isolation · Resource sharing</text>
        </svg>
      `,
    },
    {
      id: 'maritime-alert-map',
      kicker: 'PROJECT 4 OF 4 · FRONTEND MVP',
      title: 'Maritime Alert Map MVP',
      leftLabel: 'Interactive Map Workflows',
      leftText: 'Built an MVP web app displaying maritime alerts on Google Maps with geographic boundary filtering and structured alert creation.',
      rightLabel: 'Frontend Stack & Delivery',
      rightText: 'Developed with React, TypeScript, and Material UI and shipped continuously via automated GitLab Pages deployments.',
      tags: ['React', 'TypeScript', 'Material UI', 'Google Maps', 'GitLab Pages'],
      steps: [
        { label: '1. CI Deploy', nodes: ['n1', 'n2'], edges: ['e1'], text: 'GitLab CI builds and publishes the static React/TypeScript bundle directly to GitLab Pages.' },
        { label: '2. Typed UI', nodes: ['n2'], edges: [], text: 'React, TypeScript, and Material UI drive structured alert creation forms and map controls.' },
        { label: '3. Geo Filtering', nodes: ['n2', 'n3'], edges: ['e2'], text: 'Google Maps renders live maritime alerts with interactive geographic boundary filtering.' },
      ],
      svg: `
        <svg class="arch-svg" viewBox="0 0 740 112" role="img" aria-label="Maritime Alert Map MVP flow">
          <defs>
            <marker id="m4" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow" /></marker>
            <marker id="m4a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 Z" class="arch-arrow--accent" /></marker>
          </defs>
          <g data-step-node="n1">
            <rect x="22" y="22" width="180" height="64" rx="5" class="arch-box" />
            <text x="112" y="48" text-anchor="middle" class="arch-title">GitLab Pages</text>
            <text x="112" y="66" text-anchor="middle" class="arch-sub">Automated CI Deploy</text>
          </g>
          <g data-step-node="n2">
            <rect x="258" y="22" width="212" height="64" rx="5" class="arch-box arch-box--accent" />
            <text x="364" y="48" text-anchor="middle" class="arch-title">Alert Map MVP</text>
            <text x="364" y="66" text-anchor="middle" class="arch-sub">React · TypeScript · MUI</text>
          </g>
          <g data-step-node="n3">
            <rect x="526" y="22" width="192" height="64" rx="5" class="arch-box" />
            <text x="622" y="48" text-anchor="middle" class="arch-title">Google Maps UI</text>
            <text x="622" y="66" text-anchor="middle" class="arch-sub">Geo Filter · Alert Creation</text>
          </g>
          <path data-step-edge="e1" d="M202 54 L254 54" class="arch-line" marker-end="url(#m4)" />
          <path data-step-edge="e2" d="M470 54 L522 54" class="arch-line arch-line--accent" marker-end="url(#m4a)" />
        </svg>
      `,
    },
  ];

  let activeModalEl = null;
  let lastFocusedEl = null;
  let activeSystemIdx = 0;
  let activeStepIdx = -1;
  let walkTimer = null;
  let modalFocusTimer = null;
  let sysSwapTimer = null;
  const termTimers = [];

  function clearTermTimers() {
    while (termTimers.length) clearTimeout(termTimers.pop());
  }

  function stopWalkthrough() {
    if (walkTimer) {
      clearInterval(walkTimer);
      walkTimer = null;
    }
    const playBtn = document.getElementById('step-play-btn');
    if (playBtn) {
      playBtn.textContent = '▶ Play';
      playBtn.setAttribute('aria-pressed', 'false');
    }
  }

  function applyWalkthroughStep(stepIdx) {
    const item = SYSTEMS[activeSystemIdx];
    const svg = sysBody ? sysBody.querySelector('.arch-svg') : null;
    const caption = document.getElementById('walkthrough-caption');
    const chips = sysBody ? Array.from(sysBody.querySelectorAll('.step-chip')) : [];
    if (!item || !svg) return;

    activeStepIdx = stepIdx;
    const step = item.steps[stepIdx];
    if (!step) {
      svg.classList.remove('has-step');
      svg.querySelectorAll('[data-step-node], [data-step-edge]').forEach((el) => el.classList.remove('is-step-active'));
      chips.forEach((c) => {
        c.classList.remove('is-active');
        c.setAttribute('aria-pressed', 'false');
      });
      if (caption) caption.textContent = 'Press Play or pick a step to trace the flow through each component.';
      return;
    }

    svg.classList.add('has-step');
    svg.querySelectorAll('[data-step-node]').forEach((el) => {
      el.classList.toggle('is-step-active', step.nodes.includes(el.dataset.stepNode));
    });
    svg.querySelectorAll('[data-step-edge]').forEach((el) => {
      el.classList.toggle('is-step-active', step.edges.includes(el.dataset.stepEdge));
    });
    chips.forEach((c, idx) => {
      const match = idx === stepIdx;
      c.classList.toggle('is-active', match);
      c.setAttribute('aria-pressed', String(match));
    });
    if (caption) caption.textContent = step.text;
  }

  function startWalkthrough() {
    stopWalkthrough();
    const item = SYSTEMS[activeSystemIdx];
    if (!item || !item.steps.length) return;
    const playBtn = document.getElementById('step-play-btn');
    if (playBtn) {
      playBtn.textContent = '⏸ Pause';
      playBtn.setAttribute('aria-pressed', 'true');
    }
    let next = activeStepIdx >= 0 ? (activeStepIdx + 1) % item.steps.length : 0;
    applyWalkthroughStep(next);
    walkTimer = setInterval(() => {
      next = (next + 1) % item.steps.length;
      applyWalkthroughStep(next);
    }, 2000);
  }

  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.offsetParent !== null);
  }

  function openModal(modalEl, initialFocusEl) {
    if (!modalEl) return;
    if (activeModalEl && activeModalEl !== modalEl) closeAllModals();
    clearTimeout(modalFocusTimer);
    lastFocusedEl = document.activeElement;
    activeModalEl = modalEl;
    modalEl.inert = false;
    modalEl.removeAttribute('inert');
    modalEl.classList.add('is-open');
    modalEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    const focusTarget = () => {
      if (activeModalEl !== modalEl) return;
      const target = initialFocusEl || getFocusable(modalEl)[0];
      if (target && typeof target.focus === 'function') target.focus();
    };
    focusTarget();
    modalFocusTimer = setTimeout(focusTarget, 40);
  }

  function closeAllModals() {
    stopWalkthrough();
    clearTimeout(modalFocusTimer);
    clearTimeout(sysSwapTimer);
    clearTermTimers();
    if (sysBody) sysBody.classList.remove('is-swapping');
    document.querySelectorAll('.modal-backdrop').forEach((m) => {
      m.classList.remove('is-open');
      m.setAttribute('aria-hidden', 'true');
      m.inert = true;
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

  // Ensure all closed modals start inert for keyboard & assistive tech safety
  document.querySelectorAll('.modal-backdrop').forEach((m) => { m.inert = true; });

  const sysModal = document.getElementById('system-modal');
  const sysKicker = document.getElementById('sys-modal-kicker');
  const sysTitle = document.getElementById('sys-modal-title');
  const sysBody = document.getElementById('sys-modal-body');
  const sysTags = document.getElementById('sys-modal-tags');

  function populateSystemModal(idx) {
    stopWalkthrough();
    activeSystemIdx = ((idx % SYSTEMS.length) + SYSTEMS.length) % SYSTEMS.length;
    activeStepIdx = -1;
    const item = SYSTEMS[activeSystemIdx];
    if (sysKicker) sysKicker.textContent = item.kicker;
    if (sysTitle) sysTitle.textContent = item.title;
    if (sysBody) {
      const chipsHtml = item.steps
        .map((s, i) => `<button type="button" class="step-chip" aria-pressed="false" data-walk-step="${i}">${s.label}</button>`)
        .join('');
      sysBody.innerHTML = `
        <div class="system-diagram">${item.svg}</div>
        <div class="walkthrough-bar">
          <div class="walkthrough-controls">
            <button type="button" class="step-play-btn" id="step-play-btn" aria-pressed="false">▶ Play</button>
            ${chipsHtml}
          </div>
          <p class="walkthrough-caption" id="walkthrough-caption"></p>
        </div>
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
      const playBtn = document.getElementById('step-play-btn');
      if (playBtn) {
        playBtn.addEventListener('click', () => {
          if (walkTimer) stopWalkthrough();
          else startWalkthrough();
        });
      }
      sysBody.querySelectorAll('[data-walk-step]').forEach((chip) => {
        chip.addEventListener('click', () => {
          stopWalkthrough();
          applyWalkthroughStep(parseInt(chip.dataset.walkStep, 10));
        });
      });
      applyWalkthroughStep(0);
    }
    if (sysTags) {
      sysTags.innerHTML = item.tags.map((t) => `<span class="micro-tag">${t}</span>`).join('');
    }
  }

  function stepSystemModal(delta) {
    clearTimeout(sysSwapTimer);
    activeSystemIdx = ((activeSystemIdx + delta) % SYSTEMS.length + SYSTEMS.length) % SYSTEMS.length;
    const targetIdx = activeSystemIdx;
    if (!sysBody || prefersReducedMotion) {
      populateSystemModal(targetIdx);
      return;
    }
    sysBody.classList.add('is-swapping');
    sysSwapTimer = setTimeout(() => {
      if (activeModalEl !== sysModal) return;
      populateSystemModal(targetIdx);
      sysBody.classList.remove('is-swapping');
    }, 150);
  }

  function openSystemModal(id) {
    const idx = SYSTEMS.findIndex((s) => s.id === id);
    populateSystemModal(idx >= 0 ? idx : 0);
    openModal(sysModal);
  }

  document.querySelectorAll('[data-open-system]').forEach((btn) => {
    btn.addEventListener('click', () => openSystemModal(btn.dataset.openSystem));
  });

  const sysPrev = document.getElementById('sys-prev-btn');
  const sysNext = document.getElementById('sys-next-btn');
  if (sysPrev) sysPrev.addEventListener('click', () => stepSystemModal(-1));
  if (sysNext) sysNext.addEventListener('click', () => stepSystemModal(1));

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.openModal;
      if (targetId === 'term-modal') openTerminal();
      else openModal(document.getElementById(targetId));
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  /* Mobile Bottom-Sheet Swipe-Down-to-Dismiss (scroll & axis safe) */
  document.querySelectorAll('[data-sheet]').forEach((sheet) => {
    let startX = 0;
    let startY = 0;
    let deltaY = 0;
    let dragging = false;

    function resetDrag() {
      if (!dragging) return;
      dragging = false;
      sheet.style.transition = '';
      sheet.style.transform = '';
      deltaY = 0;
    }

    sheet.addEventListener('touchstart', (e) => {
      if (window.innerWidth > 680 || sheet.scrollTop > 0 || !e.touches[0]) return;
      const target = e.target;
      if (target && target.closest('.system-diagram')) return;
      const scroller = target && target.closest('.term-screen, .cmd-list, .modal-body');
      if (scroller && scroller.scrollTop > 0) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      deltaY = 0;
      dragging = true;
      sheet.style.transition = 'none';
    }, { passive: true });

    sheet.addEventListener('touchmove', (e) => {
      if (!dragging || !e.touches[0]) return;
      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;
      if (Math.abs(dx) > Math.abs(dy) && deltaY === 0) {
        resetDrag();
        return;
      }
      deltaY = Math.max(0, dy);
      if (deltaY > 4) sheet.style.transform = `translateY(${deltaY}px)`;
    }, { passive: true });

    sheet.addEventListener('touchend', () => {
      if (!dragging) return;
      const finalY = deltaY;
      dragging = false;
      sheet.style.transition = '';
      if (finalY > 85) closeAllModals();
      else sheet.style.transform = '';
    });

    sheet.addEventListener('touchcancel', resetDrag);
  });

  /* 10. Command Palette (⌘K / Ctrl+K) */
  const cmdModal = document.getElementById('cmd-modal');
  const cmdInput = document.getElementById('cmd-input');
  const cmdList = document.getElementById('cmd-list');
  const openCmdBtn = document.getElementById('open-cmd-btn');

  function triggerResumeDownload() {
    const link = document.getElementById('hero-download-pdf');
    if (link) link.click();
  }

  const COMMANDS = [
    { label: 'Go to Overview (Hero, Skills & Projects)', meta: 'Tab 1', run: () => navigateTo('overview') },
    { label: 'Go to Experience & Background', meta: 'Tab 2', run: () => navigateTo('experience') },
    { label: 'Go to Contact & Quick Summary', meta: 'Tab 3', run: () => navigateTo('contact') },
    { label: 'Open Interactive Terminal', meta: 'CLI · `', run: () => openTerminal() },
    { label: 'Jump to Skills', meta: 'Section', run: () => navigateTo('skills') },
    { label: 'Jump to Projects', meta: 'Section', run: () => navigateTo('projects') },
    { label: 'Play Serverless Go GraphQL Services Flow', meta: 'Walkthrough', run: () => openSystemModal('graphql-platform') },
    { label: 'Play Water-Level Telemetry Pipeline Flow', meta: 'Walkthrough', run: () => openSystemModal('telemetry-pipeline') },
    { label: 'Play GraphQL API Test Harness Flow', meta: 'Walkthrough', run: () => openSystemModal('test-harness') },
    { label: 'Play Maritime Alert Map MVP Flow', meta: 'Walkthrough', run: () => openSystemModal('maritime-alert-map') },
    { label: 'Download Resume PDF', meta: 'PDF', run: triggerResumeDownload },
    { label: 'Copy Quick Summary (5-Line Snapshot)', meta: 'Copy', run: () => summaryTextEl && copyText(summaryTextEl.textContent.trim(), 'Quick summary copied to clipboard') },
    { label: 'Copy Email (ksisodiya90@gmail.com)', meta: 'Copy', run: () => copyText('ksisodiya90@gmail.com', 'Copied ksisodiya90@gmail.com to clipboard') },
    { label: 'Open Theme Studio (6 Palettes)', meta: 'Theme · T', run: () => openModal(themeModal) },
    { label: 'Print Web Page', meta: 'Action', run: () => window.print() },
  ];

  let cmdResults = COMMANDS.slice();
  let cmdIndex = 0;

  function renderCmdList() {
    if (!cmdList) return;
    cmdList.innerHTML = '';
    if (!cmdResults.length) {
      if (cmdInput) cmdInput.removeAttribute('aria-activedescendant');
      const empty = document.createElement('li');
      empty.className = 'cmd-item-btn';
      empty.setAttribute('role', 'option');
      empty.setAttribute('aria-disabled', 'true');
      empty.innerHTML = '<span>No matching commands</span>';
      cmdList.appendChild(empty);
      return;
    }
    let activeLi = null;
    cmdResults.forEach((cmd, idx) => {
      const focused = idx === cmdIndex;
      const li = document.createElement('li');
      li.id = `cmd-opt-${idx}`;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(focused));
      li.className = `cmd-item-btn${focused ? ' is-focused' : ''}`;
      li.innerHTML = `<span>${cmd.label}</span><span class="cmd-item-meta">${cmd.meta}</span>`;
      li.addEventListener('click', () => {
        closeAllModals();
        cmd.run();
      });
      cmdList.appendChild(li);
      if (focused) activeLi = li;
    });
    if (cmdInput && activeLi) {
      cmdInput.setAttribute('aria-activedescendant', activeLi.id);
    }
    if (activeLi && typeof activeLi.scrollIntoView === 'function') {
      activeLi.scrollIntoView({ block: 'nearest' });
    }
  }

  function openCmdPalette() {
    if (cmdInput) cmdInput.value = '';
    cmdResults = COMMANDS.slice();
    cmdIndex = 0;
    renderCmdList();
    openModal(cmdModal, cmdInput);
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

  /* 11. Interactive Developer Terminal (`) */
  const termModal = document.getElementById('term-modal');
  const termOutput = document.getElementById('term-output');
  const termForm = document.getElementById('term-form');
  const termInput = document.getElementById('term-input');
  const termHistory = [];
  let termHistIdx = -1;
  let termBooted = false;
  const TERM_CMDS = [
    'help',
    'whoami',
    'stack',
    'go test ./...',
    'curl contact',
    'theme alabaster',
    'theme tidewater',
    'theme sandstone',
    'theme chartroom',
    'theme abyss',
    'theme graphite',
    'open overview',
    'open experience',
    'open contact',
    'coffee',
    'sudo hire karan',
    'clear',
  ];

  function termPrint(text, cls) {
    if (!termOutput) return;
    const div = document.createElement('div');
    div.className = `term-line${cls ? ` term-line--${cls}` : ''}`;
    div.textContent = text;
    termOutput.appendChild(div);
    termOutput.scrollTop = termOutput.scrollHeight;
  }

  function termPrompt(cmd) {
    if (!termOutput) return;
    const div = document.createElement('div');
    div.className = 'term-line term-line--prompt';
    const user = document.createElement('span');
    user.className = 'term-prompt-user';
    user.textContent = 'karan@ahmedabad:~$ ';
    div.appendChild(user);
    div.appendChild(document.createTextNode(cmd));
    termOutput.appendChild(div);
    termOutput.scrollTop = termOutput.scrollHeight;
  }

  function bootTerminal() {
    if (termBooted || !termOutput) return;
    termBooted = true;
    termPrint('Karan Sisodiya CLI v1.0 · Plain HTML/CSS/JS · 0 frameworks', 'accent');
    termPrint("Type 'help' or tap any quick command chip above.", 'muted');
  }

  function openTerminal(initialMsg) {
    if (!termModal) return;
    bootTerminal();
    openModal(termModal, termInput);
    if (initialMsg) termPrint(initialMsg, 'ok');
  }

  function runTermCommand(raw) {
    const trimmed = (raw || '').trim();
    if (!trimmed) return;
    termHistory.unshift(trimmed);
    termHistIdx = -1;
    termPrompt(trimmed);

    const low = trimmed.toLowerCase();
    if (low === 'clear' || low === 'cls') {
      clearTermTimers();
      if (termOutput) termOutput.innerHTML = '';
      return;
    }
    if (low === 'help' || low === '?') {
      termPrint('Available commands:', 'accent');
      termPrint('  whoami            Profile summary & availability');
      termPrint('  stack             Core backend, cloud, messaging, and frontend tools');
      termPrint('  go test ./...     Run live portfolio check suite');
      termPrint('  curl contact      JSON contact payload');
      termPrint('  theme <name>      Switch palette (alabaster|tidewater|sandstone|chartroom|abyss|graphite)');
      termPrint('  open <tab>        Jump to overview | experience | contact');
      termPrint('  coffee            Brew a quick developer cup');
      termPrint('  sudo hire karan   Grant interview permissions');
      termPrint('  clear             Clear terminal output');
      return;
    }
    if (low === 'whoami') {
      termPrint('Karan Sisodiya — Software Engineer (Backend & AWS Cloud)', 'ok');
      termPrint('5 years experience · Cloud Developer at Trelleborg Marine Systems · previously TCS; MCA, MSU Baroda');
      termPrint('Open to new roles · 60 days notice · Ahmedabad, Gujarat, India (IST)', 'muted');
      return;
    }
    if (low === 'stack') {
      termPrint('Backend:   Go, Java, Spring Boot, Apache Camel, GraphQL', 'accent');
      termPrint('AWS Cloud: Lambda, AppSync, DynamoDB, Cognito, EKS, Secrets Manager');
      termPrint('Messaging: MQTT (Mosquitto), External RESTful APIs');
      termPrint('Frontend:  React, TypeScript, Material UI, Apollo Client, Zod');
      termPrint('Delivery:  GitLab CI/CD, Azure DevOps, SonarQube, Claude Code / Codex');
      return;
    }
    if (low === 'go test ./...' || low === 'go test') {
      clearTermTimers();
      const steps = [
        ['=== RUN   TestCognitoUsernameLookup', 'muted'],
        ['    cognito_test.go:18: reused existing lookup — 0 new DynamoDB GSIs, 0 migrations', 'muted'],
        ['--- PASS: TestCognitoUsernameLookup (0.00s)', 'ok'],
        ['=== RUN   TestWaterLevelUnitConversion', 'muted'],
        ['    telemetry_test.go:24: cm -> m conversion verified before MQTT publish', 'muted'],
        ['--- PASS: TestWaterLevelUnitConversion (0.00s)', 'ok'],
        ['=== RUN   TestGraphQLSchemaGate', 'muted'],
        ['    harness_test.go:41: 13 deployed schemas · 3 roles · parallel GitLab CI (~2 min)', 'muted'],
        ['--- PASS: TestGraphQLSchemaGate (0.01s)', 'ok'],
        ['PASS', 'ok'],
        ['ok   github.com/ksisodiya90/portfolio   0.042s', 'accent'],
      ];
      if (prefersReducedMotion) {
        steps.forEach(([line, cls]) => termPrint(line, cls));
      } else {
        steps.forEach(([line, cls], idx) => {
          termTimers.push(setTimeout(() => termPrint(line, cls), idx * 75));
        });
      }
      return;
    }
    if (low === 'curl contact' || low === 'contact') {
      termPrint('{', 'accent');
      termPrint('  "name": "Karan Sisodiya",');
      termPrint('  "status": "Open to new roles",');
      termPrint('  "email": "ksisodiya90@gmail.com",');
      termPrint('  "portfolio": "https://ksisodiya90.github.io/",');
      termPrint('  "linkedin": "https://www.linkedin.com/in/ksisodiya90",');
      termPrint('  "github": "https://github.com/ksisodiya90",');
      termPrint('  "location": "Ahmedabad, India (IST)",');
      termPrint('  "notice_period": "60 days"');
      termPrint('}', 'accent');
      return;
    }
    if (low === 'coffee') {
      termPrint('     ( (', 'accent');
      termPrint('      ) )', 'accent');
      termPrint('   ........');
      termPrint('   |      |]');
      termPrint('   \\      /');
      termPrint("    `----'   HTTP 200 OK · Freshly brewed in Ahmedabad", 'ok');
      return;
    }
    if (low.startsWith('theme ')) {
      const name = low.slice(6).trim();
      if (THEMES[name]) {
        applyTheme(name, { persist: true, announce: true });
        termPrint(`Switched palette to ${THEMES[name].label}.`, 'ok');
      } else {
        termPrint(`Unknown theme "${name}". Try: ${Object.keys(THEMES).join(', ')}`, 'err');
      }
      return;
    }
    if (low.startsWith('open ')) {
      const dest = low.slice(5).trim();
      if (PAGES.includes(dest)) {
        termPrint(`Opening ${dest}...`, 'ok');
        termTimers.push(setTimeout(() => {
          if (activeModalEl !== termModal) return;
          closeAllModals();
          navigateTo(dest);
        }, 240));
      } else {
        termPrint(`Unknown tab "${dest}". Try: overview, experience, or contact.`, 'err');
      }
      return;
    }
    if (low === 'sudo hire karan' || low === 'hire karan' || low === 'hire') {
      termPrint('[sudo] permission granted immediately!', 'ok');
      termPrint('Opening Contact & Quick Summary...', 'accent');
      burstAt(window.innerWidth / 2, window.innerHeight / 2, 22);
      termTimers.push(setTimeout(() => {
        if (activeModalEl !== termModal) return;
        closeAllModals();
        navigateTo('contact');
        showToast('Ready to chat — email & summary right here!');
      }, 650));
      return;
    }
    termPrint(`command not found: ${trimmed}. Type 'help' to see available commands.`, 'err');
  }

  if (termForm && termInput) {
    termForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = termInput.value;
      termInput.value = '';
      runTermCommand(val);
    });

    termInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' && termHistory.length) {
        e.preventDefault();
        termHistIdx = Math.min(termHistory.length - 1, termHistIdx + 1);
        termInput.value = termHistory[termHistIdx];
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        termHistIdx = Math.max(-1, termHistIdx - 1);
        termInput.value = termHistIdx >= 0 ? termHistory[termHistIdx] : '';
      } else if (e.key === 'Tab') {
        const val = termInput.value.trim().toLowerCase();
        if (!val) return;
        const match = TERM_CMDS.find((c) => c.startsWith(val));
        if (match) {
          e.preventDefault();
          termInput.value = match;
        }
      }
    });
  }

  document.querySelectorAll('[data-term-cmd]').forEach((chip) => {
    chip.addEventListener('click', () => {
      bootTerminal();
      runTermCommand(chip.dataset.termCmd);
      if (termInput) termInput.focus();
    });
  });

  /* 12. Live Ahmedabad Clock (IST / UTC+5:30) */
  const istClockEls = Array.from(document.querySelectorAll('[data-ist-clock]'));
  function updateIstClock() {
    if (!istClockEls.length) return;
    let display = 'UTC+5:30 IST';
    try {
      const formatted = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }).format(new Date());
      display = `${formatted} IST`;
    } catch {}
    istClockEls.forEach((el) => {
      el.textContent = display;
      el.setAttribute('aria-label', `Local time in Ahmedabad: ${display}`);
    });
  }
  updateIstClock();
  setInterval(updateIstClock, 30000);

  /* 13. Playful KS Monogram Easter Egg (5 taps) */
  const brandHome = document.getElementById('brand-home');
  let ksTapCount = 0;
  let ksTapTimer = null;
  const KS_NOTES = [
    'Built with plain HTML, CSS & JS — 0 frameworks',
    'Tip: press ` anytime for the interactive CLI',
    'Go + AWS Serverless · Zero DynamoDB migrations',
    'One more tap for a surprise...',
  ];
  if (brandHome) {
    brandHome.addEventListener('click', () => {
      ksTapCount += 1;
      clearTimeout(ksTapTimer);
      ksTapTimer = setTimeout(() => { ksTapCount = 0; }, 2200);
      if (ksTapCount >= 2 && ksTapCount <= 5) {
        if (ksTapCount === 5) {
          ksTapCount = 0;
          burstFromEl(brandHome, 20);
          showToast('Achievement unlocked: Curious Recruiter!');
        } else {
          showToast(KS_NOTES[ksTapCount - 2]);
        }
      }
    });
  }

  /* 14. Keyboard Shortcuts, Konami Code & Modal Focus Trap */
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let konamiPos = 0;

  document.addEventListener('keydown', (e) => {
    const keyLower = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (keyLower === KONAMI[konamiPos]) {
      konamiPos += 1;
      if (konamiPos === KONAMI.length) {
        konamiPos = 0;
        burstAt(window.innerWidth / 2, window.innerHeight / 3, 24);
        openTerminal("↑↑↓↓←→←→BA unlocked! Try 'go test ./...' or 'sudo hire karan'.");
        return;
      }
    } else {
      konamiPos = keyLower === KONAMI[0] ? 1 : 0;
    }

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (activeModalEl === cmdModal) closeAllModals();
      else openCmdPalette();
      return;
    }
    if (e.key === 'Escape') {
      if (activeModalEl) closeAllModals();
      return;
    }

    if (activeModalEl && e.key === 'Tab') {
      if (e.defaultPrevented) return;
      const focusables = getFocusable(activeModalEl);
      if (focusables.length) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!activeModalEl.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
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
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepSystemModal(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepSystemModal(1);
      }
      return;
    }

    const tag = document.activeElement ? document.activeElement.tagName : '';
    if (activeModalEl || tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === '1') navigateTo('overview');
    else if (e.key === '2') navigateTo('experience');
    else if (e.key === '3') navigateTo('contact');
    else if (e.key === '`') {
      e.preventDefault();
      openTerminal();
    } else if (e.key.toLowerCase() === 't' && themeModal) openModal(themeModal);
  });

  /* 15. Fine-Pointer Micro-Interactions (Magnetic + Card Spotlight) */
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

  /* 16. Print & Footer Year */
  const printBtn = document.getElementById('print-resume-btn');
  if (printBtn) printBtn.addEventListener('click', () => window.print());

  const footerYear = document.getElementById('footer-year');
  if (footerYear) footerYear.textContent = String(new Date().getFullYear());

  /* 17. Boot Initial Route & Resize Sync */
  const initialHash = window.location.hash.replace(/^#/, '').toLowerCase();
  navigateTo(initialHash || 'overview', { fromHash: true, preserveScroll: true, initial: true });

  window.addEventListener('resize', syncActivePageIndicators, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncActivePageIndicators);
  }
})();
