/* ==========================================================================
   SEATON BEACH DEVELOPMENTS LTD — £100M Super-Prime Interactive Engine
   Live Hero Cinema · Edge-to-Edge Plate Switcher · 100vw Architectural Film
   Private Concierge Slide-Over Drawer · Build Cinema · Opaque Lightbox
   ========================================================================== */

(function () {
  'use strict';

  const isSubPage = window.location.pathname.includes('/projects/');
  const prefix = isSubPage ? '../' : '';

  /* ------------------------------------------------------------------------
     1. READING PROGRESS HAIRLINE & FLOATING HEADER SCROLL STATE
     ------------------------------------------------------------------------ */
  const progressEl = document.querySelector('.reading-progress');
  const header = document.querySelector('.site-header');
  const shouldScrollHeader = header && !header.classList.contains('header-light');

  function onScroll() {
    const y = window.scrollY;
    if (shouldScrollHeader) {
      header.classList.toggle('scrolled', y > 48);
    }
    if (progressEl) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progressEl.style.width = h > 0 ? Math.min(100, (y / h) * 100) + '%' : '0%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     2. MOBILE EDITORIAL DRAWER
     ------------------------------------------------------------------------ */
  const menuOpen = document.querySelector('[data-menu-open]');
  const menuClose = document.querySelector('[data-menu-close]');
  const mobileDrawer = document.querySelector('[data-mobile-drawer]');

  function setMobileDrawer(open) {
    if (!mobileDrawer) return;
    mobileDrawer.classList.toggle('open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    if (menuOpen) menuOpen.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (menuOpen) menuOpen.addEventListener('click', () => setMobileDrawer(true));
  if (menuClose) menuClose.addEventListener('click', () => setMobileDrawer(false));
  if (mobileDrawer) {
    mobileDrawer.querySelectorAll('a, button').forEach((el) => {
      if (!el.hasAttribute('data-menu-close')) {
        el.addEventListener('click', () => setMobileDrawer(false));
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. EDITORIAL SCROLL REVEAL
     ------------------------------------------------------------------------ */
  const reveals = document.querySelectorAll('[data-reveal]');
  if (reveals.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('revealed'));
  }

  /* ------------------------------------------------------------------------
     4. LIVE 3-PLATE CROSSFADING HERO CINEMA (HOMEPAGE)
     ------------------------------------------------------------------------ */
  const heroCinema = document.querySelector('[data-hero-cinema]');
  if (heroCinema) {
    const slides = Array.from(heroCinema.querySelectorAll('.hero-slide'));
    const dots = Array.from(heroCinema.querySelectorAll('[data-hero-dot]'));
    let idx = 0;
    let timer = null;

    function showHero(i) {
      idx = (i + slides.length) % slides.length;
      slides.forEach((s, n) => {
        if (n === idx) {
          s.classList.remove('active');
          void s.offsetWidth;
          s.classList.add('active');
        } else {
          s.classList.remove('active');
        }
      });
      dots.forEach((d, n) => {
        d.classList.toggle('active', n === idx);
        d.setAttribute('aria-pressed', String(n === idx));
      });
    }

    function startHero() {
      if (timer) clearInterval(timer);
      timer = setInterval(() => showHero(idx + 1), 7500);
    }

    dots.forEach((d, n) => {
      d.addEventListener('click', () => {
        showHero(n);
        startHero();
      });
    });

    showHero(0);
    startHero();
  }

  /* ------------------------------------------------------------------------
     5. EDGE-TO-EDGE INTERACTIVE PLATE SWITCHER (9 THE OLD STABLES SPLIT)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-plate-switcher]').forEach((wrap) => {
    const imgs = Array.from(wrap.querySelectorAll('img.plate-slide'));
    const btns = Array.from(wrap.querySelectorAll('[data-plate-btn]'));
    btns.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        imgs.forEach((img, n) => img.classList.toggle('active', n === i));
        btns.forEach((b, n) => {
          b.classList.toggle('active', n === i);
          b.setAttribute('aria-pressed', String(n === i));
        });
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. FULL-BLEED 100VW ARCHITECTURAL FILM (SEATON BEACH APARTMENTS)
     ------------------------------------------------------------------------ */
  const cinema = document.querySelector('[data-cinema]');
  if (cinema) {
    const FRAMES = [
      {
        src: 'images/projects/sb-twilight-hero.webp',
        alt: 'Seaton Beach Apartments twilight facade overlooking Lyme Bay and the Jurassic Coast',
        short: '01 Exterior',
        meta: '01 / 05 · East Walk, Seaton · EX12 2GB',
        title: 'UK’s first certified Passivhaus Plus apartments.',
        desc: 'Eight seafront residences on the Jurassic Coast.'
      },
      {
        src: 'images/projects/sb-living-seaview.webp',
        alt: 'Open-plan living room with curved floor-to-ceiling sliding glass opening directly onto Seaton beach',
        short: '02 Sea View',
        meta: '02 / 05 · Jurassic Coast Views',
        title: 'Curved triple glazing opening onto the beach.',
        desc: 'Warm, quiet coastal living all year.'
      },
      {
        src: 'images/projects/sb-build-porotherm.webp',
        alt: 'Seaton Beach construction showing Wienerberger Porotherm clay blockwork and curved timber frame',
        short: '03 Porotherm',
        meta: '03 / 05 · Fabric-First Craft',
        title: '8 kWh/m²a verified heating demand.',
        desc: 'Gale & Snowden Architects · Porotherm clay blocks.'
      },
      {
        src: 'images/projects/sb-solar-roof-aerial.webp',
        alt: 'Top-down aerial view of the REC solar PV array installed by Sun-Eco on Seaton Beach Apartments',
        short: '04 Sun-Eco Roof',
        meta: '04 / 05 · Powered by Sun-Eco',
        title: 'Produces more energy than it uses.',
        desc: 'Roof-wide REC solar array fitted by Sun-Eco.'
      },
      {
        src: 'images/projects/sb-daylight-front.webp',
        alt: 'Crisp daylight facade of Seaton Beach Apartments showing curved glass balconies',
        short: '05 PHI #6315',
        meta: '05 / 05 · Passivhaus Database ID 6315',
        title: 'Verified in Germany. Awarded in the UK.',
        desc: 'Michelmores & International Property Award winner.'
      }
    ];

    const scrubGrid = cinema.querySelector('[data-cinema-scrub]');
    const playBtn = cinema.querySelector('[data-cinema-play]');
    const fsBtn = cinema.querySelector('[data-cinema-fs]');

    let current = 0;
    let paused = false;
    let timer = null;
    const DURATION = 6800;

    FRAMES.forEach((f, i) => {
      const slide = document.createElement('div');
      slide.className = 'cinema-slide ' + (i % 2 === 0 ? 'kb-a' : 'kb-b');
      slide.innerHTML =
        '<img src="' + f.src + '" alt="' + f.alt.replace(/"/g, '&quot;') + '" loading="' + (i === 0 ? 'eager' : 'lazy') + '" decoding="async" />' +
        '<div class="cinema-overlay-caption">' +
          '<div>' +
            '<span class="meta-label">' + f.meta + '</span>' +
            '<h3>' + f.title + '</h3>' +
            '<p>' + f.desc + '</p>' +
          '</div>' +
          '<div>' +
            '<a href="projects/seaton-beach-apartments.html" class="ed-link">Read full monograph <span class="arr">→</span></a>' +
          '</div>' +
        '</div>';
      cinema.insertBefore(slide, cinema.firstChild);
    });

    if (scrubGrid) {
      scrubGrid.style.gridTemplateColumns = 'repeat(' + FRAMES.length + ', 1fr)';
      FRAMES.forEach((f, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cinema-scrub-item';
        btn.setAttribute('aria-label', 'Jump to ' + f.title);
        btn.innerHTML =
          '<span class="cinema-scrub-track"><span class="cinema-scrub-fill"></span></span>' +
          '<span class="cinema-scrub-label">' + f.short + '</span>';
        btn.addEventListener('click', () => go(i));
        scrubGrid.appendChild(btn);
      });
    }

    const slides = Array.from(cinema.querySelectorAll('.cinema-slide')).reverse();
    const scrubs = scrubGrid ? Array.from(scrubGrid.querySelectorAll('.cinema-scrub-item')) : [];

    function go(i) {
      current = (i + FRAMES.length) % FRAMES.length;
      slides.forEach((s, n) => {
        if (n === current) {
          s.classList.remove('active');
          void s.offsetWidth;
          s.classList.add('active');
        } else {
          s.classList.remove('active');
        }
      });
      scrubs.forEach((b, n) => {
        b.classList.remove('active', 'done');
        if (n < current) b.classList.add('done');
        else if (n === current) {
          void b.offsetWidth;
          b.classList.add('active');
        }
      });
      resetTimer();
    }

    function resetTimer() {
      if (timer) clearInterval(timer);
      if (!paused) timer = setInterval(() => go(current + 1), DURATION);
    }

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        paused = !paused;
        cinema.classList.toggle('is-paused', paused);
        playBtn.textContent = paused ? 'Play Film' : 'Pause Film';
        resetTimer();
      });
    }

    if (fsBtn) {
      fsBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
          cinema.requestFullscreen && cinema.requestFullscreen();
        } else {
          document.exitFullscreen && document.exitFullscreen();
        }
      });
    }

    go(0);
  }

  /* ------------------------------------------------------------------------
     7. FULL-BLEED 5-STAGE BUILD PROGRESSION CINEMA (SEATON BEACH MONOGRAPH)
     ------------------------------------------------------------------------ */
  const buildViewer = document.querySelector('[data-build-viewer]');
  if (buildViewer) {
    const imgs = buildViewer.querySelectorAll('[data-build-stage] img');
    const btns = buildViewer.querySelectorAll('[data-build-step]');
    const cap = buildViewer.querySelector('[data-build-caption]');

    function selectStep(i) {
      imgs.forEach((img, n) => img.classList.toggle('active', n === i));
      btns.forEach((btn, n) => {
        const active = n === i;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
        if (active && cap) cap.textContent = btn.dataset.caption || '';
      });
    }

    btns.forEach((btn, i) => btn.addEventListener('click', () => selectStep(i)));
    selectStep(0);
  }

  /* ------------------------------------------------------------------------
     8. PROJECTS PORTFOLIO FILTER (projects.html)
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('[data-filter]');
  const filterItems = document.querySelectorAll('[data-status]');
  if (filterBtns.length && filterItems.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.filter;
        filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
        filterItems.forEach((item) => {
          item.style.display = target === 'all' || item.dataset.status === target ? '' : 'none';
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. CONSULTANCY SCOPE MATCHER (services.html)
     ------------------------------------------------------------------------ */
  const finder = document.querySelector('[data-project-finder]');
  if (finder) {
    const titleOut = finder.querySelector('[data-finder-title]');
    const textOut = finder.querySelector('[data-finder-text]');
    const ctaOut = finder.querySelector('[data-finder-cta]');

    function updateFinder() {
      const type = (finder.querySelector('input[name="f-type"]:checked') || {}).value || 'new-build';
      const stage = (finder.querySelector('input[name="f-stage"]:checked') || {}).value || 'pre-architect';

      let headline = 'Begin with PHPP modelling before your architect finalises drawings.';
      let body = 'Checking building shape (Form Factor), window orientation, and summer overheating early protects your budget. Pair with Sun-Eco solar PV and batteries for Passivhaus Plus.';
      let brief = 'New self-build (pre-architect): interested in early PHPP modelling, MVHR, and Sun-Eco renewable strategy.';

      if (type === 'retrofit') {
        headline = 'Start with an EnerPHit feasibility study and moisture safe insulation plan.';
        body = 'Historic stone and brick buildings carry complex junctions, just like The Old Stables. We model realistic EnerPHit Plus targets, plan MVHR ducting early, and integrate Sun-Eco solar plus battery storage.';
        brief = 'Heritage deep retrofit (' + stage + '): interested in EnerPHit PHPP modelling, MVHR, and certification.';
      } else if (type === 'multi-unit') {
        headline = 'Align PHPP, MVHR, and M&E early so the development stacks up.';
        body = 'On multi unit schemes like Seaton Beach Apartments, early Form Factor discipline and joined up M&E keep build costs predictable while delivering verified Passivhaus Plus value.';
        brief = 'Small multi unit development (' + stage + '): looking for Passivhaus consultancy, PHPP, MVHR, and Sun-Eco renewables.';
      } else if (stage === 'planning') {
        headline = 'Run a full PHPP check and lock in MVHR duct routes before technical sign off.';
        body = 'Before tender drawings are fixed, we verify glazing specs, overheating risk, MVHR sizing, and a joined up M&E and Sun-Eco solar strategy.';
        brief = 'New self-build (planning stage): need PHPP verification, MVHR design, and M&E/renewables coordination.';
      } else if (stage === 'technical') {
        headline = 'Focus on MVHR commissioning, airtightness QA, and certification support.';
        body = 'We design, supply, install, and commission your MVHR system, coordinate Sun-Eco solar and battery integration, and guide your team through German Passivhaus certification.';
        brief = 'New self-build (ready to build): need MVHR supply/install, Sun-Eco renewables coordination, and certification guidance.';
      }

      if (titleOut) titleOut.textContent = headline;
      if (textOut) textOut.textContent = body;
      if (ctaOut) {
        ctaOut.dataset.conciergeBrief = brief;
      }
    }

    finder.querySelectorAll('input[type="radio"]').forEach((r) => r.addEventListener('change', updateFinder));
    updateFinder();
  }

  /* ------------------------------------------------------------------------
     10. GLOBAL PRIVATE CONCIERGE SLIDE-OVER DRAWER (FINCHATTON-STYLE)
     ------------------------------------------------------------------------ */
  const backdrop = document.createElement('div');
  backdrop.className = 'concierge-backdrop';
  const drawer = document.createElement('aside');
  drawer.className = 'concierge-drawer';
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-modal', 'true');
  drawer.setAttribute('aria-label', 'Private Enquiry Concierge');
  drawer.innerHTML =
    '<div class="concierge-head">' +
      '<span class="meta-label">Private Enquiries · Direct to Mike Webb</span>' +
      '<button type="button" class="meta-muted" data-close-concierge>Close ✕</button>' +
    '</div>' +
    '<h2 class="display-md" style="margin-bottom:10px;">How may we help?</h2>' +
    '<p class="copy-body" style="margin-bottom:26px;font-size:0.94rem;">No call centres or agents. Your note goes straight to Mike Webb, or call <a href="tel:+447970501175" class="prose-link">07970 501175</a>.</p>' +
    '<form data-enquiry-form data-default-topic="old-stables" novalidate>' +
      '<input type="text" name="website_hp" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px;" aria-hidden="true" />' +
      '<div class="topic-tabs">' +
        '<div class="topic-tab"><input type="radio" id="dr-stables" name="topic" value="old-stables" checked /><label for="dr-stables">9 The Old Stables (£375k)</label></div>' +
        '<div class="topic-tab"><input type="radio" id="dr-next" name="topic" value="next-scheme" /><label for="dr-next">Next Scheme (Seaton)</label></div>' +
        '<div class="topic-tab"><input type="radio" id="dr-consult" name="topic" value="consultancy" /><label for="dr-consult">Consultancy</label></div>' +
        '<div class="topic-tab"><input type="radio" id="dr-webco" name="topic" value="webco-house" /><label for="dr-webco">Webco House</label></div>' +
        '<div class="topic-tab"><input type="radio" id="dr-land" name="topic" value="land" /><label for="dr-land">Beachfront Land</label></div>' +
        '<div class="topic-tab"><input type="radio" id="dr-general" name="topic" value="general" /><label for="dr-general">General</label></div>' +
      '</div>' +
      '<div class="field"><label for="dr-name">Full Name *</label><input type="text" id="dr-name" name="name" required autocomplete="name" placeholder="Your name" /></div>' +
      '<div class="field"><label for="dr-email">Email Address *</label><input type="email" id="dr-email" name="email" required autocomplete="email" placeholder="you@example.com" /></div>' +
      '<div class="form-grid-2">' +
        '<div class="field"><label for="dr-phone">Telephone</label><input type="tel" id="dr-phone" name="phone" autocomplete="tel" placeholder="Optional" /></div>' +
        '<div class="field"><label for="dr-post">Postcode</label><input type="text" id="dr-post" name="postcode" autocomplete="postal-code" placeholder="Optional" /></div>' +
      '</div>' +
      '<div class="field"><label for="dr-msg">Message *</label><textarea id="dr-msg" name="message" required placeholder="Tell Mike whether you would like to view 9 The Old Stables, request floorplans, or discuss your Passivhaus build."></textarea></div>' +
      '<label class="check-field"><input type="checkbox" name="openday" /><span>Please include available private viewing or open day dates.</span></label>' +
      '<label class="check-field"><input type="checkbox" name="gdpr" required /><span>I consent to Seaton Beach Developments Ltd replying to this enquiry in line with the <a href="' + prefix + 'privacy-policy.html" class="prose-link">Privacy Policy</a>.</span></label>' +
      '<button type="submit" class="cta-solid" style="margin-top:10px;width:100%;justify-content:center;">Send Private Enquiry →</button>' +
      '<div class="form-feedback" data-form-feedback role="status" aria-live="polite"></div>' +
    '</form>';
  document.body.appendChild(backdrop);
  document.body.appendChild(drawer);

  function openConcierge(topic, brief) {
    if (topic) {
      const radio = drawer.querySelector('input[name="topic"][value="' + topic + '"]');
      if (radio) radio.checked = true;
    }
    if (brief) {
      const msg = drawer.querySelector('textarea[name="message"]');
      if (msg) msg.value = brief;
    }
    backdrop.classList.add('open');
    drawer.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeConcierge() {
    backdrop.classList.remove('open');
    drawer.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-concierge]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openConcierge(btn.dataset.openConcierge || 'old-stables', btn.dataset.conciergeBrief || '');
    });
  });

  drawer.querySelector('[data-close-concierge]').addEventListener('click', closeConcierge);
  backdrop.addEventListener('click', closeConcierge);

  /* ------------------------------------------------------------------------
     11. SOLID OPAQUE DARKROOM LIGHTBOX (Z-INDEX 400)
     ------------------------------------------------------------------------ */
  const lbTriggers = Array.from(document.querySelectorAll('[data-lightbox]'));
  let lbModal = null;
  if (lbTriggers.length) {
    lbModal = document.createElement('div');
    lbModal.className = 'lightbox';
    lbModal.setAttribute('role', 'dialog');
    lbModal.setAttribute('aria-modal', 'true');
    lbModal.setAttribute('aria-label', 'Architectural photograph viewer');
    lbModal.innerHTML =
      '<div class="lightbox-top">' +
        '<span class="meta-label" data-lb-count>01 / 01</span>' +
        '<button type="button" class="lightbox-ctrl" data-lb-close>Close (Esc)</button>' +
      '</div>' +
      '<div class="lightbox-body"><img src="" alt="" data-lb-img /></div>' +
      '<div class="lightbox-foot">' +
        '<p class="meta-muted" style="text-transform:none;letter-spacing:0.02em;color:rgba(245,243,238,0.8);" data-lb-cap></p>' +
        '<div style="display:flex;gap:28px;">' +
          '<button type="button" class="lightbox-ctrl" data-lb-prev>← Previous</button>' +
          '<button type="button" class="lightbox-ctrl" data-lb-next>Next →</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(lbModal);

    const lbImg = lbModal.querySelector('[data-lb-img]');
    const lbCap = lbModal.querySelector('[data-lb-cap]');
    const lbCount = lbModal.querySelector('[data-lb-count]');
    let lbIndex = 0;

    function showLb(i) {
      lbIndex = (i + lbTriggers.length) % lbTriggers.length;
      const el = lbTriggers[lbIndex];
      lbImg.src = el.dataset.lightbox;
      lbImg.alt = el.dataset.caption || '';
      lbCap.textContent = el.dataset.caption || '';
      lbCount.textContent = String(lbIndex + 1).padStart(2, '0') + ' / ' + String(lbTriggers.length).padStart(2, '0');
    }

    lbTriggers.forEach((el, i) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        showLb(i);
        lbModal.classList.add('open');
        document.body.classList.add('lightbox-open');
        document.body.style.overflow = 'hidden';
      });
    });

    function closeLb() {
      lbModal.classList.remove('open');
      document.body.classList.remove('lightbox-open');
      document.body.style.overflow = '';
    }

    lbModal.querySelector('[data-lb-close]').addEventListener('click', closeLb);
    lbModal.querySelector('[data-lb-prev]').addEventListener('click', () => showLb(lbIndex - 1));
    lbModal.querySelector('[data-lb-next]').addEventListener('click', () => showLb(lbIndex + 1));
    lbModal.addEventListener('click', (e) => {
      if (e.target === lbModal || e.target.classList.contains('lightbox-body')) closeLb();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (lbModal.classList.contains('open')) closeLb();
        if (drawer.classList.contains('open')) closeConcierge();
        if (mobileDrawer && mobileDrawer.classList.contains('open')) setMobileDrawer(false);
      }
      if (lbModal.classList.contains('open')) {
        if (e.key === 'ArrowRight') showLb(lbIndex + 1);
        if (e.key === 'ArrowLeft') showLb(lbIndex - 1);
      }
    });
  } else {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (drawer.classList.contains('open')) closeConcierge();
        if (mobileDrawer && mobileDrawer.classList.contains('open')) setMobileDrawer(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     12. UNIFIED ENQUIRY FORM HANDLER (CONCIERGE DRAWER + FULL-PAGE FORMS)
     ------------------------------------------------------------------------ */
  const params = new URLSearchParams(window.location.search);
  const topicParam = params.get('topic');
  const briefParam = params.get('brief');

  document.querySelectorAll('[data-enquiry-form]').forEach((form) => {
    if (topicParam) {
      const r = form.querySelector('input[name="topic"][value="' + topicParam + '"]');
      if (r) r.checked = true;
    }
    if (briefParam) {
      const m = form.querySelector('textarea[name="message"]');
      if (m && !m.value) m.value = briefParam;
    }

    const feedback = form.querySelector('[data-form-feedback]');
    const submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!feedback) return;

      const name = (form.querySelector('[name="name"]')?.value || '').trim();
      const email = (form.querySelector('[name="email"]')?.value || '').trim();
      const phone = (form.querySelector('[name="phone"]')?.value || '').trim();
      const postcode = (form.querySelector('[name="postcode"]')?.value || '').trim();
      const message = (form.querySelector('[name="message"]')?.value || '').trim();
      const topic = form.querySelector('input[name="topic"]:checked')?.value || form.dataset.defaultTopic || 'general';
      const openday = Boolean(form.querySelector('[name="openday"]')?.checked);
      const gdpr = Boolean(form.querySelector('[name="gdpr"]')?.checked);
      const hp = (form.querySelector('[name="website_hp"]')?.value || '').trim();

      feedback.className = 'form-feedback';
      if (!name || !email || !message) {
        feedback.classList.add('visible', 'is-error');
        feedback.textContent = 'Please complete your name, email address, and message.';
        return;
      }
      if (!gdpr) {
        feedback.classList.add('visible', 'is-error');
        feedback.textContent = 'Please tick the privacy consent box so Mike can reply.';
        return;
      }

      const originalLabel = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';
      }

      try {
        const res = await fetch('/api/enquiry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name, email, phone, postcode, topic, openday, message,
            website_hp: hp,
            pageUrl: window.location.href
          })
        });

        if (res.ok) {
          feedback.classList.add('visible', 'is-success');
          feedback.innerHTML =
            '<strong>Thank you, ' + name.replace(/</g, '&lt;') + '.</strong> Your message has gone directly to Mike Webb. Call <a class="prose-link" href="tel:+447970501175">07970 501175</a> anytime.';
          form.reset();
        } else {
          throw new Error('fallback');
        }
      } catch {
        const subject = encodeURIComponent('Seaton Beach Enquiry: ' + topic + ' (' + name + ')');
        const bodyText = encodeURIComponent(
          'Name: ' + name + '\nEmail: ' + email + '\nPhone: ' + phone + '\nPostcode: ' + postcode +
          (openday ? '\nViewing / Open Day requested: Yes' : '') +
          '\n\nMessage:\n' + message
        );
        feedback.classList.add('visible', 'is-success');
        feedback.innerHTML =
          '<strong>Ready for Mike Webb.</strong> Live dispatch activates automatically on Cloudflare Pages. Click <a class="prose-link" href="mailto:mikew@seatonbeach.co.uk?subject=' +
          subject + '&body=' + bodyText + '">send via your email app →</a> or call <a class="prose-link" href="tel:+447970501175">07970 501175</a>.';
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
      }
    });
  });
})();
