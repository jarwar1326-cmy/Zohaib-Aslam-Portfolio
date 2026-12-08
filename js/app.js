/**
 * app.js
 * Shared UI interactions, animations, mobile app bottom-sheet modal,
 * theme persistence, and AJAX-powered page hydration across all pages.
 */

(function () {
  'use strict';

  const CONTACT_ENDPOINT = '';

  const state = {
    projects: [],
    profile: null,
    activeCategory: 'All',
    searchQuery: ''
  };

  /* -------------------------------------------------------------------------- */
  /* Theme Management                                                           */
  /* -------------------------------------------------------------------------- */
  function initTheme() {
    const toggleButtons = document.querySelectorAll('[data-theme-toggle]');
    const updateIcons = () => {
      const isDark = document.documentElement.classList.contains('dark');
      toggleButtons.forEach((btn) => {
        const sun = btn.querySelector('[data-icon="sun"]');
        const moon = btn.querySelector('[data-icon="moon"]');
        if (sun && moon) {
          sun.classList.toggle('hidden', !isDark);
          moon.classList.toggle('hidden', isDark);
        }
        btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      });
    };

    updateIcons();

    toggleButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const isDark = document.documentElement.classList.toggle('dark');
        localStorage.setItem('portfolio_theme', isDark ? 'dark' : 'light');
        updateIcons();
      });
    });
  }

  /* -------------------------------------------------------------------------- */
  /* Top Scroll Progress Bar & Glow Cards                                       */
  /* -------------------------------------------------------------------------- */
  function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;

    let ticking = false;
    const update = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
      bar.style.width = `${pct}%`;
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
    update();
  }

  function initGlowCards() {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest('.glow-card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  }

  /* -------------------------------------------------------------------------- */
  /* Scroll Reveal & Number Counters                                            */
  /* -------------------------------------------------------------------------- */
  function observeReveals() {
    const elements = document.querySelectorAll('.reveal:not(.is-visible)');
    if (!elements.length) return;

    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
  }

  function animateStatCounters(container) {
    if (!container) return;
    const targets = container.querySelectorAll('[data-stat-value]');
    targets.forEach((el) => {
      const raw = el.getAttribute('data-stat-value') || '';
      const match = raw.match(/^(\d+)(.*)$/);
      if (!match) return;
      const end = parseInt(match[1], 10);
      const suffix = match[2] || '';
      const duration = 900;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(end * eased);
        el.textContent = `${current}${suffix}`;
        if (progress < 1) requestAnimationFrame(step);
      };

      requestAnimationFrame(step);
    });
  }

  /* -------------------------------------------------------------------------- */
  /* HTML Escape & Card Templates (Simple English)                              */
  /* -------------------------------------------------------------------------- */
  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderProjectCard(project, index = 0, prioritizeImage = false) {
    const tagsHtml = (project.tags || [])
      .slice(0, 3)
      .map(
        (tag) =>
          `<span class="inline-flex items-center rounded-full border border-slate-200/80 dark:border-slate-700/80 bg-slate-100/80 dark:bg-slate-800/70 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">${escapeHTML(
            tag
          )}</span>`
      )
      .join('');

    return `
      <article
        class="glow-card reveal group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800/90 bg-white/85 dark:bg-slate-900/70 backdrop-blur-md shadow-sm hover:shadow-2xl hover:shadow-indigo-500/10 hover:border-indigo-500/40 dark:hover:border-indigo-400/40"
        style="transition-delay: ${Math.min(index * 70, 280)}ms"
      >
        <div class="relative aspect-[16/10] overflow-hidden bg-gradient-to-br ${escapeHTML(project.accent)} border-b border-slate-200/70 dark:border-slate-800/80">
          <img
            src="${escapeHTML(project.image)}"
            alt="${escapeHTML(project.title)} preview"
            loading="${prioritizeImage && index === 0 ? 'eager' : 'lazy'}"
            fetchpriority="${prioritizeImage && index === 0 ? 'high' : 'auto'}"
            decoding="async"
            class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div class="absolute top-3 left-3">
            <span class="rounded-full bg-slate-950/75 backdrop-blur-md px-3 py-1 text-[11px] font-medium text-slate-100 border border-white/10">
              ${escapeHTML(project.category)}
            </span>
          </div>
          <span class="absolute top-3 right-3 rounded-full bg-white/90 dark:bg-slate-950/80 backdrop-blur-md px-2.5 py-1 text-[11px] font-mono-code text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-white/10">
            ${escapeHTML(project.year)}
          </span>
        </div>

        <div class="flex flex-1 flex-col p-5 sm:p-6">
          <h3 class="text-lg font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            ${escapeHTML(project.title)}
          </h3>
          <p class="text-xs font-medium text-indigo-600 dark:text-indigo-400 mt-0.5">
            ${escapeHTML(project.subtitle)}
          </p>

          <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300/90 line-clamp-3">
            ${escapeHTML(project.summary)}
          </p>

          <div class="mt-4 flex flex-wrap gap-1.5">
            ${tagsHtml}
          </div>

          <div class="mt-6 pt-4 border-t border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between gap-3">
            <button
              type="button"
              data-open-project="${escapeHTML(project.id)}"
              class="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:text-white transition-all active:scale-95 cursor-pointer"
            >
              View Details
              <svg class="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </button>

            <a
              href="${escapeHTML(project.liveUrl)}"
              target="_blank"
              rel="noopener noreferrer"
              class="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Live Preview ↗
            </a>
          </div>
        </div>
      </article>
    `;
  }

  /* -------------------------------------------------------------------------- */
  /* App-Style Bottom Sheet (Mobile) & Centered Modal (Desktop)                 */
  /* -------------------------------------------------------------------------- */
  function ensureProjectModal() {
    if (document.getElementById('project-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'project-modal';
    modal.className = 'fixed inset-0 z-50 hidden items-end sm:items-center justify-center p-0 sm:p-6 modal-backdrop bg-slate-950/75';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'modal-title');
    modal.innerHTML = `
      <div class="sheet-panel relative w-full max-w-2xl max-h-[88vh] sm:max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-2xl">
        <div class="sm:hidden sticky top-0 z-20 flex justify-center pt-3 pb-1 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
          <span class="h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-700"></span>
        </div>
        <button
          id="modal-close-btn"
          type="button"
          aria-label="Close"
          class="sticky top-3 float-right mr-4 mt-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-100/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition active:scale-95 cursor-pointer"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div id="modal-content"></div>
      </div>
    `;

    document.body.appendChild(modal);

    const closeModal = () => {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      document.body.classList.remove('overflow-hidden');
    };

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    document.getElementById('modal-close-btn').addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
        closeModal();
      }
    });
  }

  function openProjectModal(projectId) {
    const project = state.projects.find((p) => p.id === projectId);
    if (!project) return;

    ensureProjectModal();
    const modal = document.getElementById('project-modal');
    const content = document.getElementById('modal-content');

    const metricsHtml = (project.metrics || [])
      .map(
        (m) => `
        <div class="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-3 py-2.5 text-center">
          <span class="text-xs font-semibold text-slate-800 dark:text-slate-200">${escapeHTML(m)}</span>
        </div>`
      )
      .join('');

    const tagsHtml = (project.tags || [])
      .map(
        (t) =>
          `<span class="rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 px-3 py-1 text-xs font-medium">${escapeHTML(
            t
          )}</span>`
      )
      .join('');

    content.innerHTML = `
      <div class="aspect-[16/9] w-full overflow-hidden bg-gradient-to-br ${escapeHTML(project.accent)} border-b border-slate-200 dark:border-slate-800">
        <img src="${escapeHTML(project.image)}" alt="${escapeHTML(project.title)}" class="h-full w-full object-cover" />
      </div>
      <div class="p-6 sm:p-8 space-y-6 pb-10 sm:pb-8">
        <div>
          <div class="flex flex-wrap items-center gap-2 text-xs font-mono-code text-slate-500 dark:text-slate-400">
            <span>${escapeHTML(project.category)}</span>
            <span>•</span>
            <span>${escapeHTML(project.year)}</span>
            <span>•</span>
            <span>${escapeHTML(project.client)}</span>
          </div>
          <h2 id="modal-title" class="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            ${escapeHTML(project.title)}
          </h2>
          <p class="mt-1 text-sm font-medium text-indigo-600 dark:text-indigo-400">
            ${escapeHTML(project.role)} — ${escapeHTML(project.subtitle)}
          </p>
        </div>

        <div class="grid grid-cols-3 gap-2.5">${metricsHtml}</div>

        <div class="space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <div>
            <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-1">About This Project</h4>
            <p>${escapeHTML(project.summary)}</p>
          </div>
          <div class="grid sm:grid-cols-2 gap-4">
            <div class="rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 bg-slate-50/70 dark:bg-slate-900/40">
              <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-1.5">The Problem</h4>
              <p class="text-xs sm:text-sm">${escapeHTML(project.problem)}</p>
            </div>
            <div class="rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 bg-slate-50/70 dark:bg-slate-900/40">
              <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-1.5">How I Built It</h4>
              <p class="text-xs sm:text-sm">${escapeHTML(project.solution)}</p>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap gap-2">${tagsHtml}</div>

        <div class="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-3">
          <a href="${escapeHTML(project.liveUrl)}" target="_blank" rel="noopener noreferrer"
             class="btn-shine flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition active:scale-95">
            Open Live Site ↗
          </a>
          <a href="${escapeHTML(project.repoUrl)}" target="_blank" rel="noopener noreferrer"
             class="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 transition active:scale-95">
            View Code
          </a>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.classList.add('overflow-hidden');
  }

  function bindProjectModalTriggers(container) {
    if (!container) return;
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-project]');
      if (!btn) return;
      openProjectModal(btn.getAttribute('data-open-project'));
    });
  }

  /* -------------------------------------------------------------------------- */
  /* Shared Profile Hydration across all pages                                  */
  /* -------------------------------------------------------------------------- */
  function applyProfileBindings(profile) {
    if (!profile) return;

    document.querySelectorAll('[data-profile]').forEach((el) => {
      const key = el.getAttribute('data-profile');
      if (!key) return;
      const val = key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), profile);
      const row = el.closest('[data-profile-row]');
      if (val !== undefined && val !== null && val !== '') {
        el.textContent = String(val);
        if (row) row.classList.remove('hidden');
      } else if (row) {
        row.classList.add('hidden');
      }
    });

    document.querySelectorAll('[data-profile-src]').forEach((el) => {
      const key = el.getAttribute('data-profile-src');
      const val = key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), profile);
      if (val) el.setAttribute('src', val);
      if (profile.name) el.setAttribute('alt', profile.name);
    });

    document.querySelectorAll('[data-profile-href]').forEach((el) => {
      const key = el.getAttribute('data-profile-href');
      const val = key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), profile);
      if (val) el.setAttribute('href', val);
    });

    document.querySelectorAll('[data-profile-email]').forEach((el) => {
      if (!profile.email) return;
      if (el.tagName === 'A') el.setAttribute('href', `mailto:${profile.email}`);
      if (el.hasAttribute('data-email')) el.setAttribute('data-email', profile.email);
      if (!el.hasAttribute('data-keep-label')) el.textContent = profile.email;
    });

    document.querySelectorAll('[data-profile-whatsapp]').forEach((el) => {
      if (!profile.whatsapp) return;
      const digits = String(profile.whatsapp).replace(/\D/g, '');
      if (digits) el.setAttribute('href', `https://wa.me/${digits}`);
    });
  }

  async function hydrateSharedProfile() {
    if (state.profile) {
      applyProfileBindings(state.profile);
      return state.profile;
    }
    try {
      const { data } = await window.AjaxClient.getJSON('data/profile.json');
      state.profile = data;
      applyProfileBindings(data);
      return data;
    } catch (_e) {
      return null;
    }
  }

  /* -------------------------------------------------------------------------- */
  /* Page Hydrators (AJAX-powered)                                              */
  /* -------------------------------------------------------------------------- */
  async function hydrateHomePage() {
    const featuredContainer = document.getElementById('featured-projects-grid');
    const statsContainer = document.getElementById('hero-stats');

    if (!featuredContainer && !statsContainer) return;

    try {
      const [projectsRes, profileRes] = await Promise.all([
        window.AjaxClient.getJSON('data/projects.json'),
        window.AjaxClient.getJSON('data/profile.json')
      ]);

      state.projects = projectsRes.data;
      state.profile = profileRes.data;
      applyProfileBindings(state.profile);

      if (statsContainer && state.profile.stats) {
        statsContainer.innerHTML = state.profile.stats
          .map(
            (stat, idx) => `
            <div class="glow-card reveal rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/80 dark:bg-slate-900/65 backdrop-blur-md p-4 sm:p-5" style="transition-delay: ${idx * 70}ms">
              <div data-stat-value="${escapeHTML(stat.value)}" class="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">${escapeHTML(stat.value)}</div>
              <div class="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">${escapeHTML(stat.label)}</div>
            </div>`
          )
          .join('');
        animateStatCounters(statsContainer);
      }

      if (featuredContainer) {
        const featured = state.projects.filter((p) => p.featured).slice(0, 3);
        featuredContainer.innerHTML = featured.map((p, idx) => renderProjectCard(p, idx)).join('');
        bindProjectModalTriggers(featuredContainer);
      }

      observeReveals();
    } catch (err) {
      if (featuredContainer) {
        featuredContainer.innerHTML = `
          <div class="col-span-full rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-500">
            Could not load projects right now (${escapeHTML(err.message)}).
          </div>`;
      }
    }
  }

  async function hydrateProjectsPage() {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;

    const filterContainer = document.getElementById('category-filters');
    const searchInput = document.getElementById('project-search');
    const countLabel = document.getElementById('projects-count');
    const reloadBtn = document.getElementById('reload-ajax-btn');

    const renderFiltered = () => {
      const query = state.searchQuery.trim().toLowerCase();
      const filtered = state.projects.filter((p) => {
        const matchesCat = state.activeCategory === 'All' || p.category === state.activeCategory;
        const matchesQuery =
          !query ||
          p.title.toLowerCase().includes(query) ||
          p.subtitle.toLowerCase().includes(query) ||
          p.summary.toLowerCase().includes(query) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(query));
        return matchesCat && matchesQuery;
      });

      if (countLabel) {
        countLabel.textContent = `Showing ${filtered.length} of ${state.projects.length} projects`;
      }

      if (!filtered.length) {
        grid.innerHTML = `
          <div class="col-span-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/50 p-12 text-center">
            <p class="text-base font-semibold text-slate-800 dark:text-slate-200">No matching projects found</p>
            <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Try clearing your search or picking another category.</p>
          </div>`;
        return;
      }

      grid.innerHTML = filtered.map((p, idx) => renderProjectCard(p, idx, true)).join('');
      observeReveals();
    };

    const loadProjects = async () => {
      grid.innerHTML = Array.from({ length: 3 })
        .map(
          () => `
          <div class="h-80 rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-200/60 dark:bg-slate-900/50 animate-pulse"></div>`
        )
        .join('');

      try {
        const res = await window.AjaxClient.getJSON('data/projects.json');
        state.projects = res.data;

        if (filterContainer) {
          const categories = ['All', ...new Set(state.projects.map((p) => p.category))];
          filterContainer.innerHTML = categories
            .map((cat) => {
              const active = cat === state.activeCategory;
              return `
                <button
                  type="button"
                  data-category="${escapeHTML(cat)}"
                  class="shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition active:scale-95 cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                      : 'border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:border-indigo-500/40'
                  }"
                >
                  ${escapeHTML(cat)}
                </button>`;
            })
            .join('');
        }

        renderFiltered();
      } catch (err) {
        grid.innerHTML = `
          <div class="col-span-full rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-500">
            Could not load projects: ${escapeHTML(err.message)}
          </div>`;
      }
    };

    bindProjectModalTriggers(grid);

    if (filterContainer) {
      filterContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-category]');
        if (!btn) return;
        state.activeCategory = btn.getAttribute('data-category');
        filterContainer.querySelectorAll('[data-category]').forEach((el) => {
          const isActive = el.getAttribute('data-category') === state.activeCategory;
          el.className = `shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition active:scale-95 cursor-pointer ${
            isActive
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
              : 'border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:border-indigo-500/40'
          }`;
        });
        renderFiltered();
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        renderFiltered();
      });
    }

    if (reloadBtn) {
      reloadBtn.addEventListener('click', () => {
        const icon = reloadBtn.querySelector('svg');
        if (icon) icon.classList.add('animate-spin');
        loadProjects().finally(() => {
          setTimeout(() => { if (icon) icon.classList.remove('animate-spin'); }, 450);
        });
      });
    }

    await loadProjects();
  }

  async function hydrateAboutPage() {
    const timelineEl = document.getElementById('experience-timeline');
    const skillsEl = document.getElementById('skills-grid');
    if (!timelineEl && !skillsEl) return;

    try {
      const { data: profile } = await window.AjaxClient.getJSON('data/profile.json');
      state.profile = profile;
      applyProfileBindings(profile);

      if (timelineEl && profile.experience) {
        timelineEl.innerHTML = profile.experience
          .map(
            (job, idx) => `
            <div class="reveal relative pl-8 pb-8 last:pb-0 border-l-2 border-indigo-500/30" style="transition-delay: ${idx * 80}ms">
              <span class="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-2 border-indigo-500 bg-white dark:bg-slate-950 shadow-sm shadow-indigo-500/40"></span>
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h3 class="text-lg font-bold text-slate-900 dark:text-white">${escapeHTML(job.role)}</h3>
                <span class="rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-mono-code font-semibold text-indigo-600 dark:text-indigo-300">
                  ${escapeHTML(job.period)}
                </span>
              </div>
              <p class="mt-0.5 text-sm font-medium text-slate-500 dark:text-slate-400">
                ${escapeHTML(job.company)} • ${escapeHTML(job.location)}
              </p>
              <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                ${escapeHTML(job.summary)}
              </p>
              <ul class="mt-3 space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                ${(job.highlights || [])
                  .map(
                    (h) => `
                    <li class="flex items-start gap-2.5">
                      <span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"></span>
                      <span>${escapeHTML(h)}</span>
                    </li>`
                  )
                  .join('')}
              </ul>
            </div>`
          )
          .join('');
      }

      if (skillsEl && profile.skills) {
        skillsEl.innerHTML = profile.skills
          .map(
            (group, idx) => `
            <div class="glow-card reveal rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/65 backdrop-blur-md p-6" style="transition-delay: ${idx * 80}ms">
              <h3 class="text-xs font-mono-code font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">${escapeHTML(group.category)}</h3>
              <div class="mt-4 flex flex-wrap gap-2">
                ${(group.items || [])
                  .map(
                    (item) =>
                      `<span class="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200">${escapeHTML(
                        item
                      )}</span>`
                  )
                  .join('')}
              </div>
            </div>`
          )
          .join('');
      }

      observeReveals();
    } catch (err) {
      if (timelineEl) {
        timelineEl.innerHTML = `<p class="text-sm text-rose-500">Could not load details: ${escapeHTML(err.message)}</p>`;
      }
    }
  }

  /* -------------------------------------------------------------------------- */
  /* Contact Page AJAX Form & Utilities                                         */
  /* -------------------------------------------------------------------------- */
  function initContactPage() {
    const form = document.getElementById('contact-form');
    const copyBtn = document.getElementById('copy-email-btn');
    const localTimeEl = document.getElementById('local-time-display');

    if (localTimeEl) {
      const updateClock = () => {
        const tz = (state.profile && state.profile.timezone) || 'Asia/Karachi';
        try {
          localTimeEl.textContent = new Intl.DateTimeFormat('en-US', {
            timeZone: tz,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          }).format(new Date());
        } catch (_e) {
          localTimeEl.textContent = new Date().toLocaleTimeString();
        }
      };
      updateClock();
      setInterval(updateClock, 1000);
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const email =
          (state.profile && state.profile.email) ||
          copyBtn.getAttribute('data-email') ||
          'zohaibaslam5379@gmail.com';
        try {
          await navigator.clipboard.writeText(email);
          const original = copyBtn.innerHTML;
          copyBtn.innerHTML = 'Copied ✓';
          setTimeout(() => {
            copyBtn.innerHTML = original;
          }, 2000);
        } catch (_e) {
          window.location.href = `mailto:${email}`;
        }
      });
    }

    if (!form) return;

    const statusBox = document.getElementById('form-status');
    const submitWhatsAppBtn = document.getElementById('submit-whatsapp-btn');
    const submitEmailBtn = document.getElementById('submit-email-btn');
    const submitButtons = [submitWhatsAppBtn, submitEmailBtn].filter(Boolean);
    const sentHistoryEl = document.getElementById('sent-history');

    const renderSentHistory = () => {
      if (!sentHistoryEl) return;
      try {
        const items = JSON.parse(localStorage.getItem('portfolio_sent_messages') || '[]');
        if (!items.length) {
          sentHistoryEl.classList.add('hidden');
          return;
        }
        sentHistoryEl.classList.remove('hidden');
        const list = sentHistoryEl.querySelector('#sent-history-list');
        if (list) {
          list.innerHTML = items
            .slice(0, 3)
            .map(
              (item) => `
              <li class="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 px-3.5 py-2.5 text-xs">
                <span class="truncate font-medium text-slate-700 dark:text-slate-200">${escapeHTML(item.subject || item.projectType)}</span>
                <span class="font-mono-code text-emerald-600 dark:text-emerald-400 shrink-0">${escapeHTML(item.referenceId)}</span>
              </li>`
            )
            .join('');
        }
      } catch (_e) {}
    };

    renderSentHistory();

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const formData = new FormData(form);
      const payload = {
        name: String(formData.get('name') || '').trim(),
        email: String(formData.get('email') || '').trim(),
        projectType: String(formData.get('projectType') || '').trim(),
        budget: String(formData.get('budget') || '').trim(),
        subject: String(formData.get('subject') || '').trim(),
        message: String(formData.get('message') || '').trim()
      };

      if (!payload.name || !payload.email || !payload.message) {
        statusBox.className =
          'rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-600 dark:text-amber-300';
        statusBox.textContent = 'Please enter your name, email address, and message.';
        statusBox.classList.remove('hidden');
        return;
      }

      statusBox.classList.add('hidden');

      const delivery = (e.submitter && e.submitter.value) || 'whatsapp';
      const targetEmail = (state.profile && state.profile.email) || 'zohaibaslam5379@gmail.com';
      const targetEndpoint = (state.profile && state.profile.contactEndpoint) || CONTACT_ENDPOINT;
      const message = [
        'New portfolio message',
        '',
        `Name: ${payload.name}`,
        `Email: ${payload.email}`,
        `Project Type: ${payload.projectType}`,
        `Budget: ${payload.budget}`,
        `Subject: ${payload.subject || 'New Project'}`,
        '',
        payload.message
      ].join('\n');

      submitButtons.forEach((button) => { button.disabled = true; });

      let referenceId = `ZA-${Date.now().toString(36).toUpperCase()}`;
      try {
        const result = await window.AjaxClient.submitContact(payload, targetEndpoint);
        referenceId = result.referenceId;
      } catch (_e) {}

      if (delivery === 'email') {
        const subject = encodeURIComponent(payload.subject || `Message from ${payload.name}`);
        const body = encodeURIComponent(`${message}\n\nRef: ${referenceId}`);
        window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
        statusBox.className =
          'rounded-2xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-3.5 text-sm text-indigo-700 dark:text-indigo-300';
        statusBox.innerHTML = `<span class="font-semibold">Email app opened!</span> Please click send to finish. (Ref: ${escapeHTML(referenceId)})`;
      } else {
        const whatsappNumber = ((state.profile && state.profile.whatsapp) || '923103932884').replace(/\D/g, '');
        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`${message}\n\nRef: ${referenceId}`)}`;
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        statusBox.className =
          'rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3.5 text-sm text-emerald-700 dark:text-emerald-300';
        statusBox.innerHTML = `<span class="font-semibold">WhatsApp opened!</span> Please press send there. (Ref: ${escapeHTML(referenceId)})`;
      }

      statusBox.classList.remove('hidden');
      renderSentHistory();
      submitButtons.forEach((button) => { button.disabled = false; });
    });
  }

  /* -------------------------------------------------------------------------- */
  /* Bootstrap                                                                  */
  /* -------------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', async () => {
    const yearEl = document.getElementById('footer-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    initTheme();
    initScrollProgress();
    initGlowCards();
    observeReveals();

    await hydrateSharedProfile();
    hydrateHomePage();
    hydrateProjectsPage();
    hydrateAboutPage();
    initContactPage();
  });
})();
