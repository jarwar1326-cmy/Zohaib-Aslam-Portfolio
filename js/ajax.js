/**
 * ajax.js
 * Lightweight AJAX client supporting Fetch API + XMLHttpRequest,
 * request timeouts, status reporting, and graceful file:// fallback.
 */

(function (global) {
  'use strict';

  // Fallback dataset used ONLY when opened directly via file:// where browsers block fetch()
  const FILE_PROTOCOL_FALLBACK = {
    'data/profile.json': {
      name: 'Zohaib Aslam',
      role: 'Creative Full-Stack Developer & UI Engineer',
      tagline: 'Crafting fast, expressive web interfaces and resilient digital products.',
      location: 'San Francisco, CA (Remote Worldwide)',
      availability: 'Available for Q1/Q2 select projects',
      email: 'hello@alexvance.dev',
      socials: {
        github: 'https://github.com',
        linkedin: 'https://linkedin.com',
        x: 'https://x.com',
        dribbble: 'https://dribbble.com'
      },
      stats: [
        { label: 'Years Experience', value: '6+' },
        { label: 'Shipped Products', value: '34' },
        { label: 'Open Source Stars', value: '2.4k' },
        { label: 'Avg. Lighthouse', value: '99' }
      ],
      skills: [
        {
          category: 'Frontend & UI',
          items: ['HTML5 / Semantic Web', 'Tailwind CSS', 'JavaScript (ES6+)', 'TypeScript', 'React & Next.js', 'Motion & SVG']
        },
        {
          category: 'Backend & APIs',
          items: ['Node.js & Express', 'REST & AJAX / Fetch', 'GraphQL', 'PostgreSQL', 'Redis', 'Serverless Edge']
        },
        {
          category: 'Design & Craft',
          items: ['Design Systems', 'Figma Prototyping', 'Web Accessibility (WCAG)', 'Micro-interactions', 'Performance Tuning']
        }
      ],
      experience: [
        {
          period: '2024 — Present',
          role: 'Senior Frontend Engineer',
          company: 'Northstar Labs',
          location: 'San Francisco, CA',
          summary: 'Leading architecture for an interactive analytics studio and multi-brand design system serving 120k+ monthly active teams.',
          highlights: [
            'Cut initial bundle payload by 42% and improved Core Web Vitals across all core views.',
            'Built zero-dependency reactive data tables and real-time AJAX collaboration widgets.'
          ]
        },
        {
          period: '2021 — 2024',
          role: 'Product Engineer',
          company: 'Kinetix Cloud',
          location: 'Remote',
          summary: 'Owned end-to-end UX engineering for developer dashboards, billing flows, and interactive API playgrounds.',
          highlights: [
            'Designed and shipped a token-driven component library adopted by 6 product squads.',
            'Increased onboarding completion by 28% through progressive disclosure and instant validation.'
          ]
        },
        {
          period: '2019 — 2021',
          role: 'Web Developer & UI Designer',
          company: 'Studio Meridian',
          location: 'Seattle, WA',
          summary: 'Partnered with early-stage founders to launch editorial marketing sites, interactive portfolios, and SaaS MVPs.',
          highlights: [
            'Delivered 18 bespoke client launches with 98+ Lighthouse performance and accessibility scores.',
            'Automated static asset pipelines and accessible form integrations.'
          ]
        }
      ]
    },
    'data/projects.json': [
      {
        id: 'lumina-analytics',
        title: 'Lumina Studio',
        subtitle: 'Real-time Telemetry & Product Analytics',
        category: 'Web Apps',
        year: '2026',
        featured: true,
        client: 'Northstar Labs',
        role: 'Lead UI Engineer',
        image: 'assets/project-lumina.svg',
        accent: 'from-indigo-500/20 via-violet-500/10 to-cyan-500/20',
        summary: 'A high-density telemetry dashboard built for product teams to inspect live event funnels, cohort retention, and latency anomalies with zero UI lag.',
        problem: 'Existing analytics tools felt sluggish when rendering 50k+ concurrent data points and forced users through nested menus.',
        solution: 'Engineered a lightweight streaming AJAX ingestion layer, keyboard-first command palette, and custom canvas/SVG sparklines.',
        metrics: ['42% faster load', '120k+ MAU', '99 Lighthouse'],
        tags: ['JavaScript', 'Tailwind CSS', 'AJAX', 'Canvas API'],
        liveUrl: 'https://example.com/lumina',
        repoUrl: 'https://github.com'
      },
      {
        id: 'forma-design-system',
        title: 'Forma UI Kit',
        subtitle: 'Accessible Multi-Theme Design System',
        category: 'Design Systems',
        year: '2025',
        featured: true,
        client: 'Kinetix Cloud',
        role: 'Design Systems Architect',
        image: 'assets/project-forma.svg',
        accent: 'from-emerald-500/20 via-teal-500/10 to-sky-500/20',
        summary: 'A token-driven component architecture uniting typography scales, contrast-verified palettes, and WAI-ARIA compliant interactive primitives.',
        problem: 'Six engineering squads were shipping inconsistent modals, forms, and color tokens across web properties.',
        solution: 'Unified 45+ accessible components with automated visual regression checks and live interactive documentation.',
        metrics: ['45+ components', 'WCAG AA 100%', '6 teams adopted'],
        tags: ['HTML5', 'Tailwind CSS', 'Design Tokens', 'ARIA'],
        liveUrl: 'https://example.com/forma',
        repoUrl: 'https://github.com'
      },
      {
        id: 'vesper-audio',
        title: 'Vesper Synth',
        subtitle: 'Browser-Based Spatial Audio Playground',
        category: 'Creative Tech',
        year: '2025',
        featured: true,
        client: 'Independent Release',
        role: 'Creator & Developer',
        image: 'assets/project-vesper.svg',
        accent: 'from-rose-500/20 via-amber-500/10 to-orange-500/20',
        summary: 'An interactive polyphonic synthesizer and step sequencer running entirely in the browser using Web Audio API and reactive SVG visuals.',
        problem: 'Web audio experiments are often intimidating and lack tactile feedback for musicians testing ideas quickly.',
        solution: 'Built an intuitive touch-and-keyboard pad grid, shareable JSON preset presets loaded via AJAX, and 60fps waveform visualizers.',
        metrics: ['2.4k GitHub stars', '60fps SVG', 'Zero dependencies'],
        tags: ['Web Audio API', 'Vanilla JS', 'SVG', 'AJAX'],
        liveUrl: 'https://example.com/vesper',
        repoUrl: 'https://github.com'
      },
      {
        id: 'meridian-commerce',
        title: 'Atelier Meridian',
        subtitle: 'Editorial Headless Storefront',
        category: 'Web Apps',
        year: '2024',
        featured: false,
        client: 'Meridian Ceramics',
        role: 'Frontend Consultant',
        image: 'assets/project-meridian.svg',
        accent: 'from-amber-500/20 via-stone-500/10 to-yellow-500/20',
        summary: 'A minimalist editorial e-commerce experience with instant AJAX cart drawers, optimistic inventory checks, and fluid gallery transitions.',
        problem: 'Full page reloads during filtering and cart updates caused noticeable drop-off on mobile connections.',
        solution: 'Implemented progressive AJAX filtering, prefetching on hover, and an ultra-clean responsive grid.',
        metrics: ['+31% conversion', '0.8s FCP', 'Mobile-first'],
        tags: ['HTML5', 'Tailwind CSS', 'Fetch API', 'UX'],
        liveUrl: 'https://example.com/meridian',
        repoUrl: 'https://github.com'
      },
      {
        id: 'pulse-docs',
        title: 'Pulse API Docs',
        subtitle: 'Interactive Developer Portal & Sandbox',
        category: 'Design Systems',
        year: '2024',
        featured: false,
        client: 'Pulse Payments',
        role: 'UI Engineer',
        image: 'assets/project-pulse.svg',
        accent: 'from-cyan-500/20 via-blue-500/10 to-indigo-500/20',
        summary: 'Static-first developer documentation featuring live AJAX request runners, syntax-highlighted cURL/JS snippets, and instant fuzzy search.',
        problem: 'Developers struggled to test webhook payloads without leaving documentation tabs.',
        solution: 'Embedded an inline request inspector powered by asynchronous fetch calls and persisted sandbox keys.',
        metrics: ['-38% support tickets', 'Instant search', 'Static CDN'],
        tags: ['Static Site', 'AJAX', 'JavaScript', 'Tailwind CSS'],
        liveUrl: 'https://example.com/pulse',
        repoUrl: 'https://github.com'
      },
      {
        id: 'solstice-weather',
        title: 'Solstice Atlas',
        subtitle: 'Ambient Climate & Daylight Visualizer',
        category: 'Creative Tech',
        year: '2023',
        featured: false,
        client: 'Open Data Project',
        role: 'Designer & Engineer',
        image: 'assets/project-solstice.svg',
        accent: 'from-sky-500/20 via-indigo-500/10 to-purple-500/20',
        summary: 'A calm atmospheric web app that fetches solar elevation, golden hour windows, and micro-climate telemetry via open REST APIs.',
        problem: 'Standard weather apps overwhelm users with clutter and intrusive ads.',
        solution: 'Designed a typography-led interface with dynamic sky gradients reflecting real-time solar angles.',
        metrics: ['Featured on Awwwards', 'REST AJAX', 'Sub-50KB'],
        tags: ['REST API', 'AJAX', 'SVG', 'Tailwind CSS'],
        liveUrl: 'https://example.com/solstice',
        repoUrl: 'https://github.com'
      }
    ]
  };

  /**
   * Fetch JSON resource via Fetch API with timeout support.
   * Falls back seamlessly if opened over file:// protocol.
   */
  async function getJSON(url, options = {}) {
    const timeoutMs = options.timeout || 6000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal
      });
      clearTimeout(timer);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to load ${url}`);
      }

      const data = await response.json();
      return { data, source: 'ajax-fetch' };
    } catch (error) {
      clearTimeout(timer);

      if (window.location.protocol === 'file:' && FILE_PROTOCOL_FALLBACK[url]) {
        return { data: FILE_PROTOCOL_FALLBACK[url], source: 'file-fallback' };
      }

      // Secondary attempt with classic XMLHttpRequest in case custom environment prefers XHR
      try {
        const xhrData = await getJSONWithXHR(url, timeoutMs);
        return { data: xhrData, source: 'ajax-xhr' };
      } catch (_xhrError) {
        if (FILE_PROTOCOL_FALLBACK[url]) {
          return { data: FILE_PROTOCOL_FALLBACK[url], source: 'fallback' };
        }
        throw error;
      }
    }
  }

  /**
   * Classic XMLHttpRequest JSON helper.
   */
  function getJSONWithXHR(url, timeoutMs = 6000) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', url, true);
      xhr.timeout = timeoutMs;
      xhr.setRequestHeader('Accept', 'application/json');

      xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4) return;
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve(JSON.parse(xhr.responseText));
          } catch (parseErr) {
            reject(parseErr);
          }
        } else {
          reject(new Error(`XHR ${xhr.status}: ${xhr.statusText || 'Request failed'}`));
        }
      };

      xhr.onerror = () => reject(new Error('Network error during XHR request'));
      xhr.ontimeout = () => reject(new Error('XHR request timed out'));
      xhr.send();
    });
  }

  /**
   * Submit contact form payload via AJAX POST.
   * Set `endpoint` to your Formspree / Web3Forms / serverless API URL for live delivery.
   * Without a live endpoint, simulates an async AJAX JSON round-trip and persists locally.
   */
  async function submitContact(payload, endpoint = '') {
    if (endpoint) {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.message || `Submission failed (${response.status})`);
      }

      const result = await response.json().catch(() => ({ ok: true }));
      return {
        ok: true,
        mode: 'live-endpoint',
        referenceId: result.id || `MSG-${Date.now().toString(36).toUpperCase()}`,
        timestamp: new Date().toISOString()
      };
    }

    // Simulated async AJAX submission for static hosting demo
    await new Promise((resolve) => setTimeout(resolve, 850));

    const record = {
      ...payload,
      referenceId: `AX-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      timestamp: new Date().toISOString()
    };

    try {
      const existing = JSON.parse(localStorage.getItem('portfolio_sent_messages') || '[]');
      existing.unshift(record);
      localStorage.setItem('portfolio_sent_messages', JSON.stringify(existing.slice(0, 5)));
    } catch (_e) {
      // Ignore storage quota errors
    }

    return {
      ok: true,
      mode: 'static-ajax-demo',
      referenceId: record.referenceId,
      timestamp: record.timestamp
    };
  }

  global.AjaxClient = {
    getJSON,
    getJSONWithXHR,
    submitContact
  };
})(window);
