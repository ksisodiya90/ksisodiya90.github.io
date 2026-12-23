/* Karan Sisodiya — Fluid Interactions & Choreography */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Dynamic Tenure Calculation (Jun 2025 -> Today) */
  function formatTenure(startYm) {
    const parts = String(startYm || '').split('-');
    if (parts.length !== 2) return '';
    const startYear = parseInt(parts[0], 10);
    const startMonth = parseInt(parts[1], 10);
    if (isNaN(startYear) || isNaN(startMonth)) return '';
    const now = new Date();
    const totalMonths = Math.max(0, (now.getFullYear() - startYear) * 12 + (now.getMonth() + 1 - startMonth));
    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    if (years > 0 && months > 0) return `${years} yr ${months} mo`;
    if (years > 0) return `${years} yr`;
    return `${Math.max(1, months)} mo`;
  }

  document.querySelectorAll('[data-tenure-start]').forEach((el) => {
    const computed = formatTenure(el.dataset.tenureStart);
    if (computed) el.textContent = computed;
  });

  /* 2. Header Scroll State, Progress Hairline & Accurate Scroll-Spy */
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress-bar');
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-nav]'));
  const sections = navLinks.map((l) => document.getElementById(l.dataset.nav)).filter(Boolean);

  function updateScrollSpy() {
    if (!sections.length) return;
    const activationLine = Math.min(window.innerHeight * 0.32, 260);
    const firstTop = sections[0].getBoundingClientRect().top;

    // Clear active nav whenever Hero is still in view above Experience
    if (window.scrollY < 40 || firstTop > activationLine) {
      navLinks.forEach((l) => l.classList.remove('is-active'));
      return;
    }

    let activeId = null;
    for (let i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= activationLine) {
        activeId = sections[i].id;
      }
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
      activeId = sections[sections.length - 1].id;
    }

    navLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.nav === activeId));
  }

  let scrollTicking = false;
  function updateScrollUI() {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 16);
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    updateScrollSpy();
    scrollTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollUI);
      scrollTicking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', updateScrollSpy, { passive: true });
  updateScrollUI();

  /* 3. Scroll Reveal Choreography */
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-in-view'));
  } else {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* 4. Theme Switcher with aria-pressed Sync */
  const themeToggle = document.getElementById('theme-toggle');
  function syncThemeAria() {
    if (!themeToggle) return;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
  }
  syncThemeAria();

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const next = isDark ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('ks-theme', next);
      syncThemeAria();
    });
  }

  /* 5. Mobile Navigation Drawer */
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('is-open');
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
    });
    mobileNav.querySelectorAll('a').forEach((anchor) => {
      anchor.addEventListener('click', () => {
        mobileNav.classList.remove('is-open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* 6. Selected Systems Accordion + Expand / Collapse All */
  const systemRows = Array.from(document.querySelectorAll('.system-row'));
  const toggleAllBtn = document.getElementById('toggle-all-systems');

  function syncToggleAllLabel() {
    if (!toggleAllBtn || !systemRows.length) return;
    const allOpen = systemRows.every((r) => r.classList.contains('is-open'));
    toggleAllBtn.textContent = allOpen ? 'Collapse all' : 'Expand all';
    toggleAllBtn.setAttribute('aria-label', allOpen ? 'Collapse all selected systems' : 'Expand all selected systems');
  }

  systemRows.forEach((row) => {
    const btn = row.querySelector('.system-trigger');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const willOpen = !row.classList.contains('is-open');
      row.classList.toggle('is-open', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
      syncToggleAllLabel();
    });
  });

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener('click', () => {
      const allOpen = systemRows.every((r) => r.classList.contains('is-open'));
      const nextState = !allOpen;
      systemRows.forEach((row) => {
        row.classList.toggle('is-open', nextState);
        const btn = row.querySelector('.system-trigger');
        if (btn) btn.setAttribute('aria-expanded', String(nextState));
      });
      syncToggleAllLabel();
    });
    syncToggleAllLabel();
  }

  /* 7. Sliding Skill Tabs, Single-Card Full Span & Horizontal Scroll Cue */
  const tabShell = document.getElementById('skill-tabs-shell');
  const tabWrap = document.getElementById('skill-tabs-wrap');
  const tabIndicator = document.getElementById('skill-tab-indicator');
  const skillTabs = Array.from(document.querySelectorAll('.skill-tab'));
  const skillsGrid = document.getElementById('skills-grid');
  const skillGroups = Array.from(document.querySelectorAll('.skill-group'));

  function moveTabIndicator(activeTab) {
    if (!tabIndicator || !activeTab) return;
    tabIndicator.style.width = `${activeTab.offsetWidth}px`;
    tabIndicator.style.transform = `translateX(${activeTab.offsetLeft}px)`;
  }

  function updateTabOverflowCue() {
    if (!tabShell || !tabWrap) return;
    const remaining = tabWrap.scrollWidth - tabWrap.clientWidth - tabWrap.scrollLeft;
    tabShell.classList.toggle('has-overflow-right', remaining > 8);
  }

  function selectSkillCategory(category) {
    const activeTab = skillTabs.find((t) => t.dataset.category === category);
    skillTabs.forEach((t) => {
      const match = t === activeTab;
      t.classList.toggle('is-active', match);
      t.setAttribute('aria-selected', String(match));
    });
    moveTabIndicator(activeTab);

    let visibleCount = 0;
    skillGroups.forEach((group) => {
      const visible = category === 'all' || group.dataset.group === category;
      group.classList.toggle('is-hidden', !visible);
      if (visible) visibleCount += 1;
    });
    if (skillsGrid) skillsGrid.classList.toggle('is-single', visibleCount === 1);
  }

  skillTabs.forEach((tab) => {
    tab.addEventListener('click', () => selectSkillCategory(tab.dataset.category));
  });

  if (tabWrap) {
    tabWrap.addEventListener('scroll', updateTabOverflowCue, { passive: true });
  }

  const initialTab = skillTabs.find((t) => t.classList.contains('is-active'));
  if (initialTab) {
    requestAnimationFrame(() => {
      moveTabIndicator(initialTab);
      updateTabOverflowCue();
    });
    window.addEventListener('resize', () => {
      const current = skillTabs.find((t) => t.classList.contains('is-active'));
      moveTabIndicator(current);
      updateTabOverflowCue();
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        const current = skillTabs.find((t) => t.classList.contains('is-active'));
        moveTabIndicator(current);
        updateTabOverflowCue();
      });
    }
  }

  /* 8. Whole-Token Skill Cross-Highlighting */
  const skillPills = Array.from(document.querySelectorAll('button.skill-pill[data-skill]'));
  const roleBullets = Array.from(document.querySelectorAll('.role-bullet'));
  const bulletTokens = new Map();
  roleBullets.forEach((bullet) => {
    const tokens = new Set(
      (bullet.dataset.keywords || '')
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    );
    bulletTokens.set(bullet, tokens);
  });

  const filterBar = document.getElementById('active-filter-bar');
  const filterText = document.getElementById('active-filter-text');
  const clearFilterBtn = document.getElementById('clear-skill-filter');
  let selectedSkill = null;

  function applySkillHighlight(skillKey, skillLabel, shouldScroll) {
    if (selectedSkill === skillKey) {
      clearSkillHighlight();
      return;
    }
    selectedSkill = skillKey;
    const normalized = skillKey.trim().toLowerCase();

    skillPills.forEach((pill) => {
      pill.classList.toggle('is-selected', pill.dataset.skill === skillKey);
    });

    let matches = 0;
    roleBullets.forEach((bullet) => {
      const isMatch = bulletTokens.get(bullet).has(normalized);
      bullet.classList.toggle('is-match', isMatch);
      bullet.classList.toggle('is-dimmed', !isMatch);
      if (isMatch) matches += 1;
    });

    if (filterBar && filterText) {
      filterText.textContent = matches === 1
        ? `1 bullet matches ${skillLabel}`
        : `${matches} bullets match ${skillLabel}`;
      filterBar.classList.add('is-visible');
    }

    if (shouldScroll && matches > 0) {
      const exp = document.getElementById('experience');
      if (exp) exp.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function clearSkillHighlight() {
    selectedSkill = null;
    skillPills.forEach((pill) => pill.classList.remove('is-selected'));
    roleBullets.forEach((bullet) => bullet.classList.remove('is-match', 'is-dimmed'));
    if (filterBar) filterBar.classList.remove('is-visible');
  }

  skillPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      applySkillHighlight(pill.dataset.skill, pill.textContent.trim(), true);
    });
  });

  if (clearFilterBtn) clearFilterBtn.addEventListener('click', clearSkillHighlight);

  /* 9. Subtle Magnetic Pointer Hover (Desktop Only) */
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.12;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* 10. Copy Email & Toast */
  const toast = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2400);
  }

  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.email || 'ksisodiya90@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email} to clipboard`);
      } catch {
        showToast(`Email: ${email}`);
      }
    });
  }

  /* 11. Print & Footer Year */
  const printBtn = document.getElementById('print-resume-btn');
  if (printBtn) printBtn.addEventListener('click', () => window.print());

  const footerYear = document.getElementById('footer-year');
  if (footerYear) footerYear.textContent = String(new Date().getFullYear());
})();
