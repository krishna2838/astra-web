/* ==========================================================================
   ASTRA Web — Hydration, Dual-Theme Toggle, Closed Beta Modal & Interactions
   Requires js/site-config.js loaded first.
   ========================================================================== */

(() => {
  'use strict';

  const CONFIG = window.ASTRA_SITE_CONFIG || {
    APP_NAME: 'ASTRA',
    PACKAGE_NAME: 'com.astra.app',
    SUPPORT_EMAIL: 'mynotes.office@gmail.com',
    PLAY_STORE_URL: '',
    SITE_URL: 'https://astra-web-mu-three.vercel.app',
    EFFECTIVE_DATE: 'December 18, 2026',
  };

  const THEME_STORAGE_KEY = 'astra-theme';
  const REDUCE_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Clipboard Helper with Safe Fallback
     ------------------------------------------------------------------------ */
  async function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  }

  /* ------------------------------------------------------------------------
     2. Hydrate Centralized Config Across Every Page
     ------------------------------------------------------------------------ */
  function hydrateSiteConfig() {
    document.querySelectorAll('[data-app-name]').forEach((el) => {
      el.textContent = CONFIG.APP_NAME;
    });

    document.querySelectorAll('[data-package-name]').forEach((el) => {
      el.textContent = CONFIG.PACKAGE_NAME;
    });

    document.querySelectorAll('[data-effective-date]').forEach((el) => {
      el.textContent = CONFIG.EFFECTIVE_DATE;
    });

    document.querySelectorAll('[data-site-url]').forEach((el) => {
      if (el.tagName === 'A') {
        el.setAttribute('href', CONFIG.SITE_URL);
      }
      el.textContent = CONFIG.SITE_URL;
    });

    document.querySelectorAll('[data-support-email]').forEach((node) => {
      const subject = node.getAttribute('data-email-subject');
      const body = node.getAttribute('data-email-body');
      const params = [];
      if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
      if (body) params.push(`body=${encodeURIComponent(body)}`);
      const query = params.length ? `?${params.join('&')}` : '';
      const mailto = `mailto:${CONFIG.SUPPORT_EMAIL}${query}`;

      if (node.tagName === 'A') {
        node.setAttribute('href', mailto);
      }
      if (node.hasAttribute('data-email-text')) {
        node.textContent = CONFIG.SUPPORT_EMAIL;
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Dual-Theme System (Obsidian Dark default + Editorial Bento Light)
     ------------------------------------------------------------------------ */
  function initThemeToggle() {
    const html = document.documentElement;
    const toggleButtons = document.querySelectorAll('[data-theme-toggle]');

    function getStoredTheme() {
      try {
        const saved = localStorage.getItem(THEME_STORAGE_KEY);
        return saved === 'light' || saved === 'dark' ? saved : 'dark';
      } catch {
        return 'dark';
      }
    }

    function applyTheme(theme) {
      html.setAttribute('data-theme', theme);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch {
        // Ignore storage errors
      }

      const nextLabel =
        theme === 'dark'
          ? 'Switch to Editorial Light theme'
          : 'Switch to Obsidian Dark theme';

      toggleButtons.forEach((btn) => {
        btn.setAttribute('aria-label', nextLabel);
        btn.setAttribute('aria-pressed', String(theme === 'light'));
        const textNode = btn.querySelector('[data-theme-label]');
        if (textNode) {
          textNode.textContent = theme === 'dark' ? 'Light' : 'Dark';
        }
      });
    }

    applyTheme(getStoredTheme());

    toggleButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const current = html.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        applyTheme(current === 'dark' ? 'light' : 'dark');
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Google Play / Closed Beta Modal & Dynamic CTA Hook
     ------------------------------------------------------------------------ */
  function createBetaModal() {
    const backdrop = document.createElement('div');
    backdrop.className = 'astra-modal-backdrop';
    backdrop.hidden = true;
    backdrop.setAttribute('data-beta-modal', '');

    const subject = encodeURIComponent(`${CONFIG.APP_NAME} Android Closed Beta Access`);
    const body = encodeURIComponent(
      `Hello ${CONFIG.APP_NAME} Team,\n\nI would like to request Android Closed Testing access for ${CONFIG.PACKAGE_NAME}.\n\nGoogle Play Email: \nDevice Model: \n\nThank you.`
    );
    const mailtoHref = `mailto:${CONFIG.SUPPORT_EMAIL}?subject=${subject}&body=${body}`;

    backdrop.innerHTML = `
      <div class="astra-modal" role="dialog" aria-modal="true" aria-labelledby="astra-beta-modal-title">
        <div class="astra-modal-head">
          <div>
            <span class="astra-modal-kicker">ANDROID CLOSED TESTING</span>
            <h2 id="astra-beta-modal-title" class="astra-modal-title">JOIN THE SHIFT EARLY</h2>
          </div>
          <button class="astra-modal-close" type="button" aria-label="Close modal" data-modal-close>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <p class="astra-modal-desc">
          <strong>${CONFIG.APP_NAME}</strong> (<code>${CONFIG.PACKAGE_NAME}</code>) is currently in Google Play Closed Testing. Request an invite using your Google Play email or copy our support address below.
        </p>
        <div class="astra-modal-meta">${CONFIG.SUPPORT_EMAIL}</div>
        <div class="astra-modal-actions">
          <a class="btn btn--hero-white btn--sm" href="${mailtoHref}">Request Beta Access</a>
          <button class="btn btn--hero-glass btn--sm" type="button" data-modal-copy>Copy Support Email</button>
        </div>
        <p class="astra-modal-status" data-modal-status aria-live="polite"></p>
      </div>
    `;

    document.body.appendChild(backdrop);

    const closeBtn = backdrop.querySelector('[data-modal-close]');
    const copyBtn = backdrop.querySelector('[data-modal-copy]');
    const statusEl = backdrop.querySelector('[data-modal-status]');
    let lastTrigger = null;

    function open(trigger) {
      lastTrigger = trigger || null;
      backdrop.hidden = false;
      if (statusEl) statusEl.textContent = '';
      if (copyBtn) copyBtn.textContent = 'Copy Support Email';
      closeBtn.focus();
    }

    function close() {
      backdrop.hidden = true;
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    closeBtn.addEventListener('click', close);

    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) close();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !backdrop.hidden) {
        close();
      }
    });

    copyBtn.addEventListener('click', async () => {
      try {
        await copyToClipboard(CONFIG.SUPPORT_EMAIL);
        copyBtn.textContent = 'Copied ✓';
        if (statusEl) statusEl.textContent = `Copied ${CONFIG.SUPPORT_EMAIL} to clipboard ✓`;
      } catch {
        if (statusEl) statusEl.textContent = `Email: ${CONFIG.SUPPORT_EMAIL}`;
      }
    });

    return { open };
  }

  function initPlayCtas() {
    const playButtons = document.querySelectorAll('[data-play-cta], [data-beta-cta]');
    const liveUrl = (CONFIG.PLAY_STORE_URL || '').trim();

    if (liveUrl) {
      playButtons.forEach((btn) => {
        btn.setAttribute('data-play-state', 'live');
        if (btn.tagName === 'A') {
          btn.setAttribute('href', liveUrl);
          btn.setAttribute('target', '_blank');
          btn.setAttribute('rel', 'noopener noreferrer');
        }
        const label = btn.querySelector('[data-play-label]');
        if (label) label.textContent = 'Get on Google Play';
      });
      return;
    }

    const modal = createBetaModal();
    playButtons.forEach((btn) => {
      btn.setAttribute('data-play-state', 'coming-soon');
      btn.addEventListener('click', (event) => {
        event.preventDefault();
        modal.open(btn);
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Navbar Scroll Depth & Mobile Navigation Drawer (< 768px)
     ------------------------------------------------------------------------ */
  function initHeader() {
    const header = document.querySelector('[data-site-header]');
    if (header) {
      const onScroll = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 18);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    const toggle = document.querySelector('[data-nav-toggle]');
    const drawer = document.querySelector('[data-nav-drawer]');
    if (!toggle || !drawer) return;

    function setOpen(isOpen) {
      toggle.setAttribute('aria-expanded', String(isOpen));
      drawer.classList.toggle('is-open', isOpen);
      drawer.hidden = !isOpen;
    }

    setOpen(false);

    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!expanded);
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. 3-Chapter "THE SHIFT" Touch & Keyboard Support
     ------------------------------------------------------------------------ */
  function initShiftTriptych() {
    const cards = Array.from(document.querySelectorAll('[data-triptych-card]'));
    if (!cards.length) return;

    cards.forEach((card) => {
      card.addEventListener('click', () => {
        const wasTapped = card.classList.contains('is-tapped');
        cards.forEach((c) => c.classList.remove('is-tapped'));
        if (!wasTapped) card.classList.add('is-tapped');
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Interactive 5-Module App Showcase
     ------------------------------------------------------------------------ */
  function initExperienceTabs() {
    const container = document.querySelector('[data-exp-showcase]');
    if (!container) return;

    const tabs = Array.from(container.querySelectorAll('[data-exp-tab]'));
    const views = Array.from(container.querySelectorAll('[data-exp-view]'));
    const copies = Array.from(container.querySelectorAll('[data-exp-copy]'));
    const photoEl = container.querySelector('[data-exp-photo]');
    const photoTagEl = container.querySelector('[data-exp-photo-tag]');
    const photoLabelEl = container.querySelector('[data-exp-photo-label]');

    const photos = {
      workouts: {
        url: '/assets/photos/shift-01-strength.jpg',
        alt: 'Athlete gripping loaded barbell on dark gym floor',
        tag: 'STRENGTH · PR ENGINE',
        label: '800+ EXERCISES · AUTO 1RM DETECTION',
      },
      nutrition: {
        url: '/assets/photos/module-nutrition.jpg',
        alt: 'Prepared whole-food meals on dark tabletop',
        tag: 'FUEL · MACRO PRECISION',
        label: 'USDA + OPEN FOOD FACTS · BARCODE',
      },
      sleep: {
        url: '/assets/photos/module-sleep.jpg',
        alt: 'Calm recovery silhouette in warm low-key dawn light',
        tag: 'RECOVERY · AUTO-SLEEP',
        label: 'ON-DEVICE OVERNIGHT INFERENCE',
      },
      planner: {
        url: '/assets/photos/module-planner.jpg',
        alt: 'Athlete preparing barbell lift with wrist wraps on dark rubber floor',
        tag: 'EXECUTION · WIDGETS',
        label: '4 NATIVE ANDROID HOME WIDGETS',
      },
      coach: {
        url: '/assets/photos/module-coach.jpg',
        alt: 'Strength athlete performing barbell curl in dark studio',
        tag: 'INTELLIGENCE · ASTRA AI',
        label: '1-TAP ACTIONS · OFFLINE FALLBACK',
      },
    };

    if (photoEl) {
      photoEl.addEventListener('error', () => {
        photoEl.hidden = true;
      });
    }

    function selectTab(key) {
      tabs.forEach((tab) => {
        const active = tab.getAttribute('data-exp-tab') === key;
        tab.setAttribute('aria-selected', String(active));
      });

      views.forEach((view) => {
        view.classList.toggle('is-active', view.getAttribute('data-exp-view') === key);
      });

      copies.forEach((copy) => {
        copy.classList.toggle('is-active', copy.getAttribute('data-exp-copy') === key);
      });

      const media = photos[key];
      if (media && photoEl) {
        photoEl.hidden = false;
        photoEl.src = media.url;
        photoEl.alt = media.alt;
      }
      if (media && photoTagEl) photoTagEl.textContent = media.tag;
      if (media && photoLabelEl) photoLabelEl.textContent = media.label;
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => {
        selectTab(tab.getAttribute('data-exp-tab'));
      });

      tab.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          const dir = event.key === 'ArrowRight' ? 1 : -1;
          const nextTab = tabs[(idx + dir + tabs.length) % tabs.length];
          nextTab.focus();
          selectTab(nextTab.getAttribute('data-exp-tab'));
        }
      });
    });

    selectTab('workouts');
  }

  /* ------------------------------------------------------------------------
     8. Mouse-Follow Radial Spotlight & Safe Image Fallbacks
     ------------------------------------------------------------------------ */
  function initSpotlightCards() {
    if (REDUCE_MOTION || !window.matchMedia('(hover: hover)').matches) return;

    document.querySelectorAll('[data-spotlight]').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
        card.style.setProperty('--spot-opacity', '1');
      });

      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--spot-opacity', '0');
      });
    });
  }

  function initImageFallbacks() {
    document.querySelectorAll('img[data-fallback-hide]').forEach((img) => {
      img.addEventListener('error', () => {
        img.hidden = true;
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. Subtle Scroll Reveal (Respecting prefers-reduced-motion)
     ------------------------------------------------------------------------ */
  function initReveal() {
    const targets = document.querySelectorAll('[data-reveal]');
    if (!targets.length) return;

    if (REDUCE_MOTION || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     10. Delete Account Page — Working Online Deletion Request Tool
     ------------------------------------------------------------------------ */
  function initDeleteAccountForm() {
    const form = document.querySelector('[data-delete-form]');
    if (!form) return;

    const emailInput = form.querySelector('#account-email');
    const reasonSelect = form.querySelector('#delete-reason');
    const feedback = form.querySelector('[data-form-feedback]');
    const copyBtn = form.querySelector('[data-copy-request]');

    function validateEmail() {
      const value = emailInput ? emailInput.value.trim() : '';
      const valid = Boolean(value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value));
      return { value, valid };
    }

    function buildRequestText(accountEmail, reason) {
      const lines = [
        `To: ${CONFIG.SUPPORT_EMAIL}`,
        `Subject: ${CONFIG.APP_NAME} Account & Data Deletion Request (${CONFIG.PACKAGE_NAME})`,
        '',
        `Hello ${CONFIG.APP_NAME} Support,`,
        '',
        `Please permanently delete my ${CONFIG.APP_NAME} account and all associated cloud data.`,
        '',
        `Account Email: ${accountEmail}`,
        `App Package: ${CONFIG.PACKAGE_NAME}`,
      ];
      if (reason) {
        lines.push(`Reason (Optional): ${reason}`);
      }
      lines.push(
        'Scope: auth.users, user_cloud_vault, profiles, user_live_playback, and workout-photos Storage objects.',
        '',
        'I understand this deletion is permanent and irreversible.'
      );
      return lines.join('\n');
    }

    function buildMailto(accountEmail, reason) {
      const subject = `${CONFIG.APP_NAME} Account & Data Deletion Request (${CONFIG.PACKAGE_NAME})`;
      const bodyLines = [
        `Hello ${CONFIG.APP_NAME} Support,`,
        '',
        `Please permanently delete my ${CONFIG.APP_NAME} account and all associated cloud data.`,
        '',
        `Account Email: ${accountEmail}`,
        `App Package: ${CONFIG.PACKAGE_NAME}`,
      ];
      if (reason) {
        bodyLines.push(`Reason (Optional): ${reason}`);
      }
      bodyLines.push(
        'Scope: auth.users, user_cloud_vault, profiles, user_live_playback, and workout-photos Storage objects.',
        '',
        'I understand this deletion is permanent and irreversible.'
      );

      return `mailto:${CONFIG.SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
    }

    function setStatus(message, type) {
      if (!feedback) return;
      feedback.textContent = message;
      feedback.classList.remove('is-success', 'is-error');
      if (type) feedback.classList.add(type);
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const { value, valid } = validateEmail();
      if (!valid) {
        setStatus('Please enter a valid Google account email address.', 'is-error');
        if (emailInput) emailInput.focus();
        return;
      }

      const reason = reasonSelect ? reasonSelect.value : '';
      const mailtoUrl = buildMailto(value, reason);
      setStatus(`Opening your email client addressed to ${CONFIG.SUPPORT_EMAIL}.`, 'is-success');
      window.location.href = mailtoUrl;
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const { value, valid } = validateEmail();
        if (!valid) {
          setStatus('Enter your account email first so we can include it in the request text.', 'is-error');
          if (emailInput) emailInput.focus();
          return;
        }

        const reason = reasonSelect ? reasonSelect.value : '';
        const formatted = buildRequestText(value, reason);
        try {
          await copyToClipboard(formatted);
          copyBtn.textContent = 'Copied ✓';
          setStatus(`Copied formatted deletion request & ${CONFIG.SUPPORT_EMAIL} to clipboard ✓`, 'is-success');
          window.setTimeout(() => {
            copyBtn.textContent = 'Copy Request Text';
          }, 2600);
        } catch {
          setStatus(`Send request directly to ${CONFIG.SUPPORT_EMAIL}`, 'is-error');
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    hydrateSiteConfig();
    initThemeToggle();
    initPlayCtas();
    initHeader();
    initShiftTriptych();
    initExperienceTabs();
    initSpotlightCards();
    initImageFallbacks();
    initReveal();
    initDeleteAccountForm();
  });
})();
