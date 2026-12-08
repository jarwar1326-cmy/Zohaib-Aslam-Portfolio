/**
 * ajax.js
 * Lightweight AJAX client supporting Fetch API + XMLHttpRequest,
 * request timeouts, status reporting, and graceful file:// fallback.
 */

(function (global) {
  'use strict';

  // Fallback dataset used ONLY when opened directly via file:// where browsers block fetch()
  const FILE_PROTOCOL_FALLBACK = {
    "data/profile.json": {
      "name": "Zohaib Aslam",
      "initials": "ZA",
      "role": "Web Developer and App Developer",
      "kicker": "Hi, I'm Zohaib Aslam — Web & App Developer",
      "heroTitleLine1": "I Build Websites &",
      "heroTitleHighlight": "Apps People Love.",
      "tagline": "I design clean, modern websites and build fast Android apps that help businesses grow.",
      "location": "Tando Allahyar, Sindh, Pakistan",
      "timezone": "Asia/Karachi",
      "timezoneLabel": "Pakistan Time (PKT)",
      "availability": "Available for new projects",
      "email": "zohaibaslam5379@gmail.com",
      "whatsapp": "923103932884",
      "photo": "assets/serious-young-man-hero.webp",
      "focus": "Web & App Development",
      "education": "",
      "languages": "English, Urdu, Sindhi",
      "aboutHeadline": "I turn ideas into simple, fast websites and mobile apps.",
      "aboutBio1": "I work with startups, small businesses, and clients to build modern websites and Android apps that are easy to use and look great on every screen.",
      "aboutBio2": "From simple business websites to custom software and graphic design, I focus on clean design, fast loading speed, and reliable code.",
      "contactEndpoint": "",
      "socials": {
        "github": "https://github.com/jarwar1326-cmy",
        "linkedin": "https://www.linkedin.com",
        "dribbble": "https://jarwar1326-cmy.github.io/Zohaib-Aslam-Portfolio/"
      },
      "stats": [
        {
          "label": "Years Experience",
          "value": "4+"
        },
        {
          "label": "Projects Done",
          "value": "20+"
        },
        {
          "label": "Happy Clients",
          "value": "15+"
        },
        {
          "label": "Speed Score",
          "value": "99%"
        }
      ],
      "skills": [
        {
          "category": "Website Development",
          "items": [
            "HTML5",
            "Tailwind CSS",
            "JavaScript",
            "AJAX & APIs",
            "Mobile-Friendly Design"
          ]
        },
        {
          "category": "Android & Backend",
          "items": [
            "Android Apps",
            "Kotlin & Java",
            "Node.js",
            "Firebase",
            "REST APIs"
          ]
        },
        {
          "category": "Design & Creative",
          "items": [
            "UI / App Design",
            "Figma",
            "Fast Performance"
          ]
        },
        {
          "category": "Graph Designing",
          "items": [
            "I also do Graph Designing. This is my hobby"
          ]
        }
      ],
      "experience": [
        {
          "period": "4+ Years Experience",
          "role": "Web & Android Developer",
          "company": "Freelance Studio",
          "location": "Remote",
          "summary": "Building clean websites, Android mobile apps, and graphic designs for clients and growing businesses.",
          "highlights": [
            "Built fast, mobile-friendly websites with modern layouts and smooth animations.",
            "Created reliable Android apps that are simple and enjoyable to use."
          ]
        }
      ]
    },
    "data/projects.json": [
      {
        "id": "pharmacy-management-system",
        "title": "Complete Pharmacy Management System",
        "subtitle": "Medicine Stock, Billing & Sales App",
        "category": "Web Apps",
        "year": "2026",
        "featured": true,
        "client": "Medical Store Solution",
        "role": "Full-Stack Developer",
        "image": "assets/project-1-pharmacy-preview.webp",
        "accent": "from-indigo-500/20 via-violet-500/10 to-cyan-500/20",
        "summary": "A complete pharmacy system to manage medicine stock, expiry alerts, fast billing, and daily sales reports in one place.",
        "problem": "Manual paper records caused slow billing, stock mistakes, and missed expiry dates.",
        "solution": "Built a fast web dashboard with barcode-ready search, instant invoice printing, and live stock tracking.",
        "metrics": [
          "Fast Billing",
          "Live Stock Alerts",
          "Easy Reports"
        ],
        "tags": [
          "JavaScript",
          "Tailwind CSS",
          "AJAX",
          "Dashboard"
        ],
        "liveUrl": "https://github.com/jarwar1326-cmy",
        "repoUrl": "https://github.com/jarwar1326-cmy"
      },
      {
        "id": "forma-design-system",
        "title": "Modern Business UI Kit",
        "subtitle": "Clean Dark & Light App Components",
        "category": "Design Systems",
        "year": "2025",
        "featured": true,
        "client": "Design Showcase",
        "role": "UI Designer & Developer",
        "image": "assets/project-forma.svg",
        "accent": "from-emerald-500/20 via-teal-500/10 to-sky-500/20",
        "summary": "A ready-to-use collection of buttons, forms, cards, and navigation bars made to keep websites clean and consistent.",
        "problem": "Pages looked mismatched when different styles and colors were mixed together.",
        "solution": "Created one shared set of reusable components with smooth dark mode and mobile support.",
        "metrics": [
          "45+ Components",
          "Mobile Ready",
          "Dark & Light"
        ],
        "tags": [
          "HTML5",
          "Tailwind CSS",
          "UI Design",
          "Responsive"
        ],
        "liveUrl": "https://github.com/jarwar1326-cmy",
        "repoUrl": "https://github.com/jarwar1326-cmy"
      },
      {
        "id": "vesper-audio",
        "title": "Interactive Sound Pad",
        "subtitle": "Play Music & Beats in the Browser",
        "category": "Creative Tech",
        "year": "2025",
        "featured": true,
        "client": "Personal Project",
        "role": "Creator & Developer",
        "image": "assets/project-vesper.svg",
        "accent": "from-rose-500/20 via-amber-500/10 to-orange-500/20",
        "summary": "A fun browser app where you can tap pads or press keys to make beats with live animated sound waves.",
        "problem": "Most music apps need heavy downloads before you can test a simple beat.",
        "solution": "Built an instant web soundboard using JavaScript Web Audio and smooth SVG animations.",
        "metrics": [
          "Zero Installs",
          "60fps Visuals",
          "Touch Friendly"
        ],
        "tags": [
          "JavaScript",
          "Web Audio",
          "SVG",
          "AJAX"
        ],
        "liveUrl": "https://github.com/jarwar1326-cmy",
        "repoUrl": "https://github.com/jarwar1326-cmy"
      },
      {
        "id": "meridian-commerce",
        "title": "Online Storefront Demo",
        "subtitle": "Fast Shopping Site with Live Cart",
        "category": "Web Apps",
        "year": "2024",
        "featured": false,
        "client": "E-Commerce Demo",
        "role": "Web Developer",
        "image": "assets/project-meridian.svg",
        "accent": "from-amber-500/20 via-stone-500/10 to-yellow-500/20",
        "summary": "A clean online shopping website with instant category filters, slide-out shopping cart, and zero page reloads.",
        "problem": "Slow page reloads when adding items to cart made shoppers leave on mobile phones.",
        "solution": "Used AJAX updates for instant cart and filter changes with a mobile-first layout.",
        "metrics": [
          "Instant Cart",
          "0.8s Load Time",
          "Mobile First"
        ],
        "tags": [
          "HTML5",
          "Tailwind CSS",
          "Fetch API",
          "UX"
        ],
        "liveUrl": "https://github.com/jarwar1326-cmy",
        "repoUrl": "https://github.com/jarwar1326-cmy"
      },
      {
        "id": "pulse-docs",
        "title": "API Testing Portal",
        "subtitle": "Live Request Tester for Developers",
        "category": "Design Systems",
        "year": "2024",
        "featured": false,
        "client": "Developer Tool",
        "role": "Frontend Developer",
        "image": "assets/project-pulse.svg",
        "accent": "from-cyan-500/20 via-blue-500/10 to-indigo-500/20",
        "summary": "A clean help and testing website where developers can search guides and test API requests live in one place.",
        "problem": "Switching between docs and external tools slowed down testing.",
        "solution": "Added an inline AJAX request runner with instant search and clear code examples.",
        "metrics": [
          "Live Testing",
          "Instant Search",
          "Static Hosting"
        ],
        "tags": [
          "Static Site",
          "AJAX",
          "JavaScript",
          "Tailwind CSS"
        ],
        "liveUrl": "https://github.com/jarwar1326-cmy",
        "repoUrl": "https://github.com/jarwar1326-cmy"
      },
      {
        "id": "solstice-weather",
        "title": "Sky & Weather App",
        "subtitle": "Live Weather & Daylight Tracker",
        "category": "Creative Tech",
        "year": "2023",
        "featured": false,
        "client": "Open Data Project",
        "role": "Designer & Developer",
        "image": "assets/project-solstice.svg",
        "accent": "from-sky-500/20 via-indigo-500/10 to-purple-500/20",
        "summary": "A clean weather app that shows live temperature, sunrise, and sunset times using open weather APIs.",
        "problem": "Many weather sites are crowded with ads and confusing charts.",
        "solution": "Designed a calm, simple screen with sky colors that match the time of day.",
        "metrics": [
          "Live API Data",
          "Super Light",
          "Clean UI"
        ],
        "tags": [
          "REST API",
          "AJAX",
          "SVG",
          "Tailwind CSS"
        ],
        "liveUrl": "https://github.com/jarwar1326-cmy",
        "repoUrl": "https://github.com/jarwar1326-cmy"
      }
    ]
  };

  /**
   * Fetch JSON resource via Fetch API with timeout support.
   * Falls back seamlessly if opened over file:// protocol.
   */
  async function getJSON(url, options = {}) {
    // Check localStorage setup override if present (used when setup.html runs without a local server)
    try {
      const overrideKey =
        url === 'data/profile.json'
          ? 'portfolio_override_profile'
          : url === 'data/projects.json'
          ? 'portfolio_override_projects'
          : null;
      if (overrideKey) {
        const rawOverride = localStorage.getItem(overrideKey);
        if (rawOverride) {
          return { data: JSON.parse(rawOverride), source: 'local-override' };
        }
      }
    } catch (_e) {
      // Ignore storage errors
    }

    const timeoutMs = options.timeout || 6000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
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
