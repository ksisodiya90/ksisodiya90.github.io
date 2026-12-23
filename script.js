/* ==========================================================================
   Karan Sisodiya — Fluid Interactions & Choreography
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  /* ---------- 1. Header Scroll State & Reading Progress Hairline ---------- */
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress-bar');

  let scrollTicking = false;
  function updateScrollUI() {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 16);
    }
    if (progressBar) {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    scrollTicking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateScrollUI);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateScrollUI();

  /* ---------- 2. Scroll Reveal Choreography ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-in-view'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in-view');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- 3. Active Navigation Scroll Spy ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-nav]'));
  const observedSections = navLinks
    .map((link) => document.getElementById(link.dataset.nav))
    .filter(Boolean);

  if (observedSections.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.dataset.nav === id);
            });
          }
        });
      },
      { rootMargin: '-28% 0px -60% 0px', threshold: 0 }
    );
    observedSections.forEach((section) => navObserver.observe(section));
  }

  /* ---------- 4. Theme Switcher (Light / Dark) ---------- */
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark =
        document.documentElement.getAttribute('data-theme') === 'dark';
      const next = isDark ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('ks-theme', next);
    });
  }

  /* ---------- 5. Mobile Navigation Drawer ---------- */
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

  /* ---------- 6. Expandable Selected Systems Accordion ---------- */
  const systemRows = document.querySelectorAll('.system-row');
  systemRows.forEach((row) => {
    const btn = row.querySelector('.system-trigger');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const willOpen = !row.classList.contains('is-open');
      row.classList.toggle('is-open', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  });

  /* ---------- 7. Fluid Sliding Tab Indicator for Skills ---------- */
  const tabsContainer = document.getElementById('skill-tabs');
  const tabIndicator = document.getElementById('skill-tab-indicator');
  const skillTabs = Array.from(document.querySelectorAll('.skill-tab'));
  const skillGroups = Array.from(document.querySelectorAll('.skill-group'));

  function moveTabIndicator(activeTab) {
    if (!tabIndicator || !activeTab) return;
    tabIndicator.style.width = `${activeTab.offsetWidth}px`;
    tabIndicator.style.transform = `translateX(${activeTab.offsetLeft}px)`;
  }

  function selectSkillCategory(category) {
    const activeTab = skillTabs.find((t) => t.dataset.category === category);
    skillTabs.forEach((t) => {
      const match = t === activeTab;
      t.classList.toggle('is-active', match);
      t.setAttribute('aria-selected', String(match));
    });
    moveTabIndicator(activeTab);

    skillGroups.forEach((group) => {
      const visible =
        category === 'all' || group.dataset.group === category;
      group.classList.toggle('is-hidden', !visible);
    });
  }

  skillTabs.forEach((tab) => {
    tab.addEventListener('click', () =>
      selectSkillCategory(tab.dataset.category)
    );
  });

  // Initial position after fonts/layout settle
  const initialActiveTab = skillTabs.find((t) =>
    t.classList.contains('is-active')
  );
  if (initialActiveTab) {
    requestAnimationFrame(() => moveTabIndicator(initialActiveTab));
    window.addEventListener('resize', () => {
      const current = skillTabs.find((t) => t.classList.contains('is-active'));
      moveTabIndicator(current);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        const current = skillTabs.find((t) =>
          t.classList.contains('is-active')
        );
        moveTabIndicator(current);
      });
    }
  }

  /* ---------- 8. Cross-Highlight Skills Against Experience Bullets ---------- */
  const skillPills = Array.from(document.querySelectorAll('.skill-pill'));
  const roleBullets = Array.from(document.querySelectorAll('.role-bullet'));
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

    skillPills.forEach((pill) => {
      pill.classList.toggle('is-selected', pill.dataset.skill === skillKey);
    });

    let matches = 0;
    roleBullets.forEach((bullet) => {
      const kw = (bullet.dataset.keywords || '').toLowerCase();
      const isMatch = kw.includes(skillKey.toLowerCase());
      bullet.classList.toggle('is-match', isMatch);
      bullet.classList.toggle('is-dimmed', !isMatch);
      if (isMatch) matches += 1;
    });

    if (filterBar && filterText) {
      filterText.textContent =
        matches > 0
          ? `Highlighting ${matches} experience highlight${matches > 1 ? 's' : ''} involving ${skillLabel}.`
          : `Showing skill: ${skillLabel}.`;
      filterBar.classList.add('is-visible');
    }

    if (shouldScroll && matches > 0) {
      const expSection = document.getElementById('experience');
      if (expSection) {
        expSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    }
  }

  function clearSkillHighlight() {
    selectedSkill = null;
    skillPills.forEach((pill) => pill.classList.remove('is-selected'));
    roleBullets.forEach((bullet) => {
      bullet.classList.remove('is-match', 'is-dimmed');
    });
    if (filterBar) filterBar.classList.remove('is-visible');
  }

  skillPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      applySkillHighlight(pill.dataset.skill, pill.textContent.trim(), true);
    });
  });

  if (clearFilterBtn) {
    clearFilterBtn.addEventListener('click', clearSkillHighlight);
  }

  /* ---------- 9. Subtle Magnetic Pointer Hover (Desktop Only) ---------- */
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.12;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* ---------- 10. Copy Email & Toast Notification ---------- */
  const toast = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2400);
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

  /* ---------- 11. Print / Year ---------- */
  const printBtn = document.getElementById('print-resume-btn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  const footerYear = document.getElementById('footer-year');
  if (footerYear) {
    footerYear.textContent = String(new Date().getFullYear());
  }
})();
