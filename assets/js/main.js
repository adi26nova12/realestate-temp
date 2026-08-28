/* ============================================================
   SOLARA RESIDENCE — main.js
   GSAP + ScrollTrigger + Lenis + SplitType
   Everything is wrapped in feature guards so a failed CDN
   degrades to a static — but fully readable — page.
   ============================================================ */
(function () {
  'use strict';
  const $  = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TOUCH   = window.matchMedia('(hover: none)').matches;
  const HAS_GSAP = !!(window.gsap && window.ScrollTrigger);
  if (HAS_GSAP) gsap.registerPlugin(ScrollTrigger);
  // Gates every "hidden until revealed" CSS rule. If GSAP fails to load or
  // the visitor prefers reduced motion, it is never set and the page renders
  // fully — just without the choreography.
  // Must be an attribute, not a class: Lenis reassigns <html>.className.
  if (HAS_GSAP && !REDUCED) document.documentElement.setAttribute('data-anim', '');
  /* ----------------------------------------------------------
     SMOOTH SCROLL (Lenis) ← drives ScrollTrigger
     ---------------------------------------------------------- */
  let lenis = null;
  function initSmoothScroll() {
    if (REDUCED || typeof Lenis === 'undefined') return;
    lenis = new Lenis({
      duration: 1.1,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
      touchMultiplier: 1.6
    });
    if (HAS_GSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  function scrollTo(target) {
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.4 });
    else {
      const el = typeof target === 'string' ? $(target) : target;
      if (el) el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
    }
  }
  /* ----------------------------------------------------------
     TEXT SPLITTING — lines wrapped in overflow-hidden masks
     ---------------------------------------------------------- */
  function splitLines(el) {
    // Elements containing interactive children must not be split.
    if (el.querySelector('button, a, input, select')) return null;
    if (typeof SplitType === 'undefined') return null;
    const st = new SplitType(el, { types: 'lines', lineClass: 'line' });
    st.lines.forEach((line) => {
      const mask = document.createElement('span');
      mask.className = 'line-mask';
      line.parentNode.insertBefore(mask, line);
      mask.appendChild(line);
    });
    return st.lines;
  }
  function revealText(el, trigger) {
    const lines = splitLines(el);
    if (!lines || !lines.length) {           // fallback: fade whole block
      gsap.from(el, {
        y: 26, opacity: 0, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: trigger || el, start: 'top 85%', once: true }
      });
      return;
    }
    gsap.from(lines, {
      yPercent: 120, opacity: 0,
      duration: 1.05, ease: 'power4.out', stagger: 0.07,
      scrollTrigger: { trigger: trigger || el, start: 'top 82%', once: true }
    });
  }
  function initTextReveals() {
    if (!HAS_GSAP || REDUCED) return;
    $$('[data-split]').forEach((el) => {
      if (el.closest('.hero')) return;       // hero handled by its own intro
      revealText(el);
    });
    $$('[data-fade]').forEach((el) => {
      if (el.closest('.hero')) return;
      gsap.from(el, {
        y: 22, opacity: 0, duration: 0.95, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  }
  /* ----------------------------------------------------------
     IMAGE CLIP REVEALS + PARALLAX
     ---------------------------------------------------------- */
  function initMediaReveals() {
    if (!HAS_GSAP || REDUCED) return;
    $$('[data-reveal]').forEach((el) => {
      const inner = $('.media__inner', el) || $('video', el) || el.firstElementChild;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: 'top 86%', once: true }
      });
      tl.fromTo(el, { '--clip': '100%' }, { '--clip': '0%', duration: 1.25, ease: 'power3.out' }, 0);
      if (inner) tl.fromTo(inner, { scale: 1.15 }, { scale: 1, duration: 1.4, ease: 'power3.out' }, 0);
    });
    $$('[data-parallax]').forEach((el) => {
      const inner = $('.media__inner', el);
      if (!inner) return;
      const depth = parseFloat(el.dataset.parallax) || 0.88;
      const shift = (1 - depth) * 260;
      gsap.fromTo(inner,
        { yPercent: -shift / 10 },
        {
          yPercent: shift / 10, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
        });
    });
  }
  /* ----------------------------------------------------------
     PRELOADER
     ---------------------------------------------------------- */
  /* ----------------------------------------------------------
     PRELOADER → ARCH REVEAL → HERO
     One continuous timeline. The preloader's plum field and the
     hero's plum field are the same colour, so the overlay can be
     dropped mid-flight without a seam: the lockup simply scales
     and cross-fades into the hero headline while the arch — a
     bottom-centred box with a fully rounded top — grows from a
     small doorway out to the whole viewport.
     ---------------------------------------------------------- */
  function initPreloader(done) {
    const pre = $('#preloader');
    if (!pre) { done(); return; }
    const finish = () => {
      document.body.classList.remove('is-loading');
      pre.remove();
      done();
    };
    if (!HAS_GSAP || REDUCED) { finish(); return; }
    const arch = $('#arch');
    const ghosts = $$('.ghostarch');
    const round = getComputedStyle(document.documentElement)
      .getPropertyValue('--round').trim() || '32px';
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    // — the plum card assembles —
    tl.from('.pre__mark',    { opacity: 0, y: -12, duration: 0.9 }, 0)
      .from('.pre__watermark', { opacity: 0, duration: 1.8 }, 0)
      .from('.pre__l1',      { opacity: 0, y: 26, duration: 1.0 }, 0.12)
      .from('.pre__l2',      { opacity: 0, y: 30, duration: 1.0 }, 0.20)
      .from('.pre__script',  { opacity: 0, y: 22, duration: 1.0 }, 0.30)
      .from('.pre__side',    { opacity: 0, duration: 1.0, stagger: 0.08 }, 0.28)
      .from('.pre__foot span', { opacity: 0, y: 10, duration: 0.8, stagger: 0.07 }, 0.40)
      .to('.pre__line i',    { scaleY: 1, duration: 1.45, ease: 'power2.inOut' }, 0.45);
    // — the doorway opens —
    const OPEN = 2.05;
    tl.to(pre, { opacity: 0, duration: 0.7, ease: 'power2.inOut', onComplete: finish }, OPEN + 0.15)
      .to('.pre__lockup', { scale: 1.35, duration: 1.6, ease: 'power4.inOut' }, OPEN)
      .to(arch, {
        width: '100%', height: '100%',
        borderTopLeftRadius: round, borderTopRightRadius: round,
        duration: 1.75, ease: 'power4.inOut'
      }, OPEN)
      .to(ghosts, {
        width: '150%', height: '135%', borderTopLeftRadius: round, borderTopRightRadius: round,
        opacity: 0, duration: 1.75, ease: 'power4.inOut', stagger: 0.06
      }, OPEN);
    // — the hero takes over (guard the split against unloaded webfonts) —
    tl.add(() => {
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(heroIntro);
    }, OPEN + 1.15);
  }
  /* ----------------------------------------------------------
     CUSTOM CURSOR
     ---------------------------------------------------------- */
  function initCursor() {
    const cur = $('#cursor');
    if (!cur || TOUCH || REDUCED || !HAS_GSAP) { if (cur) cur.remove(); return; }
    const dot   = $('.cursor__dot', cur);
    const label = $('.cursor__label', cur);
    const xTo = gsap.quickTo(dot, 'x', { duration: 0.28, ease: 'power3' });
    const yTo = gsap.quickTo(dot, 'y', { duration: 0.28, ease: 'power3' });
    const lxTo = gsap.quickTo(label, 'x', { duration: 0.28, ease: 'power3' });
    const lyTo = gsap.quickTo(label, 'y', { duration: 0.28, ease: 'power3' });
    window.addEventListener('mousemove', (e) => {
      cur.classList.add('is-on');
      xTo(e.clientX); yTo(e.clientY);
      lxTo(e.clientX); lyTo(e.clientY);
    });
    window.addEventListener('mouseleave', () => cur.classList.remove('is-on'));
    document.addEventListener('mouseover', (e) => {
      const t = e.target.closest('[data-cursor]');
      if (t) { cur.classList.add('is-big'); label.textContent = t.dataset.cursor; }
    });
    document.addEventListener('mouseout', (e) => {
      const t = e.target.closest('[data-cursor]');
      if (t && !e.relatedTarget?.closest('[data-cursor]')) cur.classList.remove('is-big');
    });
  }
  /* ----------------------------------------------------------
     MAGNETIC BUTTONS
     ---------------------------------------------------------- */
  function initMagnetic() {
    if (TOUCH || REDUCED || !HAS_GSAP) return;
    $$('[data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.32);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.42);
      });
      el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
    });
  }
  /* ----------------------------------------------------------
     NAV — stuck state + smooth anchors
     ---------------------------------------------------------- */
  function initNav() {
    const nav = $('#nav');
    const hero = $('.hero');
    if (nav && hero && HAS_GSAP) {
      ScrollTrigger.create({
        trigger: hero,
        start: 'bottom 90px',
        onEnter:     () => nav.classList.add('is-stuck'),
        onLeaveBack: () => nav.classList.remove('is-stuck')
      });
    }
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const href = a.getAttribute('href');
      if (href === '#' || a.hasAttribute('data-open-modal')) return;
      const target = $(href);
      if (!target) return;
      e.preventDefault();
      if (document.body.classList.contains('menu-open')) closeMenu();
      setTimeout(() => scrollTo(target), document.body.classList.contains('menu-open') ? 0 : 0);
    });
  }
  /* ----------------------------------------------------------
     FULLSCREEN MENU
     ---------------------------------------------------------- */
  let menuTl = null;
  function buildMenuTl() {
    if (!HAS_GSAP) return null;
    const menu = $('#menu');
    const links = $$('[data-menu-link] span');
    gsap.set(links, { yPercent: 105 });
    const tl = gsap.timeline({
      paused: true,
      onStart:    () => menu.setAttribute('aria-hidden', 'false'),
      onReverseComplete: () => menu.setAttribute('aria-hidden', 'true')
    });
    tl.to(menu, { clipPath: 'inset(0 0 0% 0)', duration: 0.85, ease: 'power4.inOut' })
      .to(links, { yPercent: 0, duration: 0.85, ease: 'power4.out', stagger: 0.06 }, '-=0.45')
      .to(['.menu__close', '.menu__foot'], { opacity: 1, duration: 0.5, ease: 'power2.out' }, '-=0.5');
    return tl;
  }
  function openMenu() {
    const menu = $('#menu');
    document.body.classList.add('menu-open');
    $('#burger')?.setAttribute('aria-expanded', 'true');
    lenis?.stop();
    if (menuTl) { menu.classList.add('is-open'); menuTl.play(); }
    else { menu.classList.add('is-open'); menu.style.clipPath = 'inset(0 0 0% 0)'; menu.setAttribute('aria-hidden', 'false'); }
  }
  function closeMenu() {
    const menu = $('#menu');
    document.body.classList.remove('menu-open');
    $('#burger')?.setAttribute('aria-expanded', 'false');
    lenis?.start();
    menu.classList.remove('is-open');
    if (menuTl) menuTl.reverse();
    else { menu.style.clipPath = 'inset(0 0 100% 0)'; menu.setAttribute('aria-hidden', 'true'); }
  }
  function initMenu() {
    menuTl = buildMenuTl();
    $('#burger')?.addEventListener('click', () => {
      document.body.classList.contains('menu-open') ? closeMenu() : openMenu();
    });
    $('#menuClose')?.addEventListener('click', closeMenu);
    $$('[data-menu-link]').forEach((a) => a.addEventListener('click', () => {
      if (!a.hasAttribute('data-open-modal')) closeMenu();
    }));
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('menu-open')) closeMenu();
    });
  }
  /* ----------------------------------------------------------
     SECTION COUNTER  ( 03 / 11 · Amenities )
     ---------------------------------------------------------- */
  /* ----------------------------------------------------------
     LEFT RAIL — section number + travelling fill, and the nav
     tone flip. Each section declares data-tone="dark|light" so
     the floating nav and rail stay legible over it.
     ---------------------------------------------------------- */
  function initProgress() {
    if (!HAS_GSAP) return;
    const sections = $$('[data-section]');
    const numEl = $('#railNum');
    const nav = $('#nav');
    const rail = $('.rail');
    if (!sections.length) return;
    const pad = (n) => String(n).padStart(2, '0');
    sections.forEach((sec, i) => {
      const set = () => {
        if (numEl) numEl.textContent = pad(i + 1);
        const light = sec.dataset.tone === 'light';
        nav.classList.toggle('is-onlight', light);
        rail?.classList.toggle('is-onlight', light);
      };
      ScrollTrigger.create({
        trigger: sec, start: 'top 50%', end: 'bottom 50%',
        onEnter: set, onEnterBack: set
      });
    });
    // the rail rides along with the page, but hides over the footer
    gsap.to(rail, {
      opacity: 0, duration: 0.4,
      scrollTrigger: { trigger: '.footer', start: 'top 80%', toggleActions: 'play none none reverse' }
    });
  }
  /* ----------------------------------------------------------
     ARCH WIPES — the recurring section transition
     ---------------------------------------------------------- */
  function initWipes() {
    const wipes = $$('[data-wipe]');
    if (!wipes.length || !HAS_GSAP || REDUCED) return;
    wipes.forEach((wipe) => {
      const dome = $('.wipe__dome', wipe);
      const mark = $('.wipe__mark', wipe);
      const type = $('.wipe__type', wipe);
      gsap.timeline({
        scrollTrigger: {
          trigger: wipe, start: 'top bottom', end: 'bottom bottom',
          scrub: 0.5, invalidateOnRefresh: true, refreshPriority: -1
        }
      })
        // the dome swells past the viewport, flattening as it goes
        .fromTo(dome,
          { width: '190%', height: '4%',  borderRadius: '50% 50% 0 0 / 92% 92% 0 0' },
          { width: '340%', height: '112%', borderRadius: '50% 50% 0 0 / 40% 40% 0 0', ease: 'none' }, 0)
        // a wipe may omit the ornament, so drop empty slots
        .fromTo([type, mark].filter(Boolean), { opacity: 1 }, { opacity: 0, ease: 'none' }, 0.55);
    });
  }
  /* ----------------------------------------------------------
     A. HERO — intro, coastline draw, day/night, scroll-out
     ---------------------------------------------------------- */
  // Headline letters arrive one at a time, exactly as the capture does — the
  // script line trails the two roman lines.
  function heroIntro() {
    if (!HAS_GSAP || REDUCED) return;
    const groups = $$('.hero__title [data-chars]').map((el) => {
      if (typeof SplitType === 'undefined') return [el];
      return new SplitType(el, { types: 'chars', charClass: 'char' }).chars;
    });
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    groups.forEach((chars, i) => {
      tl.from(chars, {
        opacity: 0, yPercent: 34, duration: 1.0, stagger: 0.035
      }, i * 0.18);
    });
    tl.from('.hero__aside',  { opacity: 0, y: 16, duration: 0.9, stagger: 0.08 }, 0.5)
      .from('.toggle > *',   { opacity: 0, duration: 0.8, stagger: 0.06 }, 0.6)
      .from('.rail > *',     { opacity: 0, duration: 0.8, stagger: 0.08 }, 0.55)
      .from('.hotspot',      { opacity: 0, scale: 0.4, duration: 0.7, stagger: 0.1 }, 0.7)
      .from('.nav .seal',    { opacity: 0, duration: 0.9 }, 0.4)
      .from('.nav__links a', { opacity: 0, y: 10, duration: 0.8, stagger: 0.07 }, 0.5);
    // the rail's fill breathes while the hero is on screen
    gsap.to('.rail__line i', {
      scaleY: 1, duration: 2.2, ease: 'power2.inOut', repeat: -1, yoyo: true
    });
  }
  function initDayNight() {
    const group = $('#dayNight');
    if (!group) return;
    const day   = $('[data-hero-layer="day"]');
    const night = $('[data-hero-layer="night"]');
    group.addEventListener('click', (e) => {
      const btn = e.target.closest('.toggle__opt');
      if (!btn || btn.classList.contains('is-on')) return;
      const mode = btn.dataset.mode;
      $$('.toggle__opt', group).forEach((b) => b.classList.toggle('is-on', b === btn));
      day.classList.toggle('is-active', mode === 'day');
      night.classList.toggle('is-active', mode === 'night');
      document.body.classList.toggle('is-night', mode === 'night');
    });
  }
  function heroScrollOut() {
    if (!HAS_GSAP || REDUCED) return;
    gsap.to('.hero__ui', {
      yPercent: -16, opacity: 0, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
    gsap.to('.hero__bg .media__inner', {
      scale: 1.08, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
  }
  /* ----------------------------------------------------------
     B. MARQUEE — seamless infinite loop
     ---------------------------------------------------------- */
  function initMarquee() {
    const track = $('#marqueeTrack');
    if (!track) return;
    const set = $('.marquee__set', track);
    if (!set) return;
    const fill = () => {
      // clone until the track is at least 2× viewport wide
      while (track.scrollWidth < window.innerWidth * 2) {
        track.appendChild(set.cloneNode(true));
      }
    };
    fill();
    if (!HAS_GSAP || REDUCED) return;
    const width = set.getBoundingClientRect().width;
    gsap.to(track, {
      x: -width, duration: width / 55, ease: 'none', repeat: -1,
      modifiers: { x: (x) => (parseFloat(x) % width) + 'px' }
    });
  }
  /* ----------------------------------------------------------
     C. THREE REASONS — pinned, scrubbed crossfade
     ---------------------------------------------------------- */
  function initReasons() {
    const sec = $('#reasons');
    if (!sec || !HAS_GSAP) return;
    const medias = $$('[data-reason-media]', sec);
    const cards  = $$('[data-reason]', sec);
    const dots   = $$('.reasons__dots i', sec);
    if (REDUCED) { medias.forEach((m) => (m.style.opacity = 1)); return; }
    gsap.set(medias, { opacity: 0 });
    gsap.set(medias[0], { opacity: 1 });
    let current = 0;
    const setActive = (i) => {
      if (i === current) return;
      current = i;
      cards.forEach((c, n) => c.classList.toggle('is-active', n === i));
      dots.forEach((d, n) => d.classList.toggle('is-on', n === i));
      setSlideCount(i, cards.length);
      gsap.fromTo(cards[i].children,
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.05 });
    };
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sec,
        start: 'top top',
        end: '+=300%',
        pin: '.reasons__pin',
        scrub: 0.6,
        anticipatePin: 1,
        // Pins insert spacer height during refresh. They must refresh before
        // every trigger below them, or those measure the un-spaced layout and
        // freeze at stale start/end values.
        refreshPriority: 1,
        onUpdate: (self) => {
          setActive(Math.min(medias.length - 1, Math.floor(self.progress * medias.length * 0.999)));
        }
      }
    });
    medias.forEach((m, i) => {
      if (i === 0) return;
      tl.to(medias[i - 1], { opacity: 0, duration: 1 }, i - 1)
        .to(m, { opacity: 1, duration: 1 }, i - 1)
        .fromTo($('.media__inner', m), { scale: 1.16 }, { scale: 1, duration: 1.4 }, i - 1);
    });
  }
  /* ----------------------------------------------------------
     DRIFT — type that slides horizontally against the scroll.
     data-drift is the travel as a % of the element's own width.
     ---------------------------------------------------------- */
  function initDrift() {
    if (!HAS_GSAP || REDUCED) return;
    $$('[data-drift]').forEach((el) => {
      const amount = parseFloat(el.dataset.drift);
      if (!amount) return;
      const scope = el.closest('[data-section]') || el.parentElement;
      gsap.fromTo(el,
        { xPercent: amount > 0 ? -Math.abs(amount) : 0 },
        {
          xPercent: amount > 0 ? 0 : amount,
          ease: 'none',
          scrollTrigger: {
            trigger: scope, start: 'top bottom', end: 'bottom top',
            scrub: 0.7, invalidateOnRefresh: true, refreshPriority: -1
          }
        });
    });
  }
  /* ----------------------------------------------------------
     AMENITY LIST — the active row brightens as the section
     scrolls, and the photo + caption swap with it.
     ---------------------------------------------------------- */
  function initAmList() {
    const list = $('[data-amlist]');
    if (!list) return;
    const btns = $$('button', list);
    const shots = $$('[data-amshot]');
    const chip = $('[data-amchip]');
    if (!btns.length) return;
    const show = (i) => {
      btns.forEach((b, n) => b.classList.toggle('is-on', n === i));
      if (chip) chip.textContent = btns[i].textContent.trim();
      if (!shots.length) return;
      if (HAS_GSAP && !REDUCED) {
        gsap.to(shots, { opacity: 0, duration: 0.6, ease: 'power2.out', overwrite: 'auto' });
        gsap.to(shots[i], { opacity: 1, duration: 0.7, ease: 'power2.out', overwrite: 'auto' });
      } else {
        shots.forEach((s, n) => (s.style.opacity = n === i ? 1 : 0));
      }
    };
    btns.forEach((b, i) => b.addEventListener('click', () => show(i)));
    show(0);
    if (!HAS_GSAP || REDUCED) return;
    const sec = list.closest('[data-section]');
    ScrollTrigger.create({
      trigger: sec, start: 'top top', end: 'bottom bottom',
      // This section sits below two pinned sections. Their pin-spacers are
      // only added during refresh, so without a lower priority this trigger
      // measures its start/end against the un-spaced layout and freezes.
      refreshPriority: -1,
      invalidateOnRefresh: true,
      onUpdate: (self) => show(Math.min(btns.length - 1, Math.floor(self.progress * btns.length * 0.999)))
    });
  }
  /* ----------------------------------------------------------
     REASONS SLIDE COUNTER — driven by the pinned section
     ---------------------------------------------------------- */
  function setSlideCount(i, total) {
    const cur = $('[data-slide-cur]');
    const bar = $('[data-slide-bar]');
    if (cur) cur.textContent = String(i + 1).padStart(2, '0');
    if (bar && HAS_GSAP) gsap.to(bar, { scaleX: (i + 1) / total, duration: 0.6, ease: 'power3.out' });
  }
  /* ----------------------------------------------------------
     D. CONCEPT — oversized heading slides into place
     ---------------------------------------------------------- */
  function initConcept() {
    if (!HAS_GSAP || REDUCED) return;
    const loop = $('.concept__loop');
    if (loop) {
      gsap.fromTo(loop, { '--clip': '100%' }, {
        '--clip': '0%', duration: 1.2, ease: 'power3.out',
        scrollTrigger: { trigger: loop, start: 'top 88%', once: true }
      });
    }
  }
  /* ----------------------------------------------------------
     E. MAP — route draw, pins, drifting clouds, drag strip
     ---------------------------------------------------------- */
  function initMap() {
    const stage = $('[data-map-stage]');
    if (!stage) return;
    const pins = $$('.map__pin');
    const labels = $$('.map__label');
    // Park each HTML label on the top edge of its SVG pin, measured rather
    // than assumed: the two layers use different coordinate systems, and the
    // pin ring sizes differ. Re-run on resize.
    const placeLabels = () => {
      const box = stage.getBoundingClientRect();
      if (!box.width || !box.height) return;
      pins.forEach((pin, i) => {
        const label = labels[i];
        if (!label) return;
        const r = pin.getBoundingClientRect();
        label.style.left = ((r.left + r.width / 2 - box.left) / box.width * 100) + '%';
        label.style.top = ((r.top - box.top) / box.height * 100) + '%';
      });
    };
    if (HAS_GSAP && !REDUCED) {
      const clip = $('[data-route-clip]');
      // GSAP owns the centring so its `y` tween composes with it. The CSS
      // equivalent is scoped to html:not([data-anim]) to avoid doubling it.
      gsap.set(labels, { xPercent: -50, yPercent: -100 });
      placeLabels();
      window.addEventListener('resize', placeLabels);
      const tl = gsap.timeline({
        scrollTrigger: { trigger: stage, start: 'top 72%', once: true },
        // re-measure once the pins have settled at their final size
        onComplete: placeLabels
      });
      if (clip) tl.to(clip, { attr: { width: 1200 }, duration: 2.4, ease: 'power2.inOut' }, 0);
      pins.forEach((pin, i) => {
        const at = 0.35 + i * 0.5;
        // opacity on the positioned group, scale on its inner group — see the
        // note in the markup for why these must not be the same element
        tl.fromTo(pin, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out' }, at);
        tl.fromTo($('[data-pin-scale]', pin), { scale: 0.4 },
          { scale: 1, duration: 0.6, ease: 'back.out(2)', transformOrigin: '50% 50%' }, at);
        if (labels[i]) {
          tl.fromTo(labels[i], { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, at + 0.1);
        }
      });
      // drifting clouds
      gsap.to('.map__cloud--a', { x: '128vw', duration: 58, ease: 'none', repeat: -1 });
      gsap.to('.map__cloud--b', { x: '134vw', duration: 46, ease: 'none', repeat: -1, delay: -18 });
    } else {
      const clip = $('[data-route-clip]');
      if (clip) clip.setAttribute('width', '1200');
      placeLabels();
      window.addEventListener('resize', placeLabels);
    }
    initDragStrip();
  }
  function initDragStrip() {
    const strip = $('[data-drag]');
    const track = $('[data-drag-track]');
    if (!strip || !track) return;
    let x = 0, startX = 0, startPos = 0, dragging = false;
    const bounds = () => Math.min(0, strip.clientWidth - track.scrollWidth - 24);
    const apply = () => { track.style.transform = `translate3d(${x}px,0,0)`; };
    const down = (e) => {
      dragging = true;
      strip.classList.add('is-dragging');
      strip.setPointerCapture?.(e.pointerId);
      startX = e.clientX; startPos = x;
      lenis?.stop();
    };
    const move = (e) => {
      if (!dragging) return;
      x = Math.max(bounds(), Math.min(0, startPos + (e.clientX - startX)));
      apply();
    };
    const up = (e) => {
      if (!dragging) return;
      dragging = false;
      strip.classList.remove('is-dragging');
      strip.releasePointerCapture?.(e.pointerId);
      lenis?.start();
    };
    strip.addEventListener('pointerdown', down);
    strip.addEventListener('pointermove', move);
    strip.addEventListener('pointerup', up);
    strip.addEventListener('pointercancel', up);
    window.addEventListener('resize', () => { x = Math.max(bounds(), Math.min(0, x)); apply(); });
  }
  /* ----------------------------------------------------------
     F. RESIDENCE TYPES — pinned horizontal scroll
     ---------------------------------------------------------- */
  function initTypes() {
    const sec = $('.types');
    const track = $('[data-types-track]');
    if (!sec || !track || !HAS_GSAP || REDUCED) return;
    // Must match the max-width:768px branch in main.css, which unpins the
    // section and wraps the cards into a vertical stack.
    if (window.innerWidth <= 768) return;
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 40);
    // fromTo, not to: with invalidateOnRefresh a function-based `to` re-reads
    // the *current* transform as its start value, which freezes the track
    // once a refresh lands mid-scroll.
    gsap.fromTo(track, { x: 0 }, {
      x: () => -distance(),
      ease: 'none',
      immediateRender: true,
      scrollTrigger: {
        trigger: sec,
        start: 'top top',
        end: () => '+=' + (distance() + window.innerHeight * 0.6),
        pin: '.types__pin',
        scrub: 0.8,
        anticipatePin: 1,
        refreshPriority: 1,   // see the note on the reasons pin
        invalidateOnRefresh: true
      }
    });
    $$('.type__media', track).forEach((m) => {
      const inner = $('.media__inner', m);
      gsap.fromTo(inner, { scale: 1.14 }, {
        scale: 1, duration: 1.2, ease: 'power3.out',
        scrollTrigger: { trigger: sec, start: 'top 60%', once: true }
      });
    });
  }
  /* ----------------------------------------------------------
     H. GALLERY stagger + checklist tick draw
     ---------------------------------------------------------- */
  function initLiving() {
    if (!HAS_GSAP || REDUCED) return;
    gsap.from('.gallery__item', {
      y: 46, opacity: 0, scale: 0.96,
      duration: 1.05, ease: 'power3.out', stagger: 0.08,
      scrollTrigger: { trigger: '.gallery', start: 'top 82%', once: true }
    });
    $$('.checklist').forEach((list) => {
      const items = $$('li', list);
      const ticks = $$('[data-tick]', list);
      ticks.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: list, start: 'top 84%', once: true }
      });
      tl.from(items, { x: -16, opacity: 0, duration: 0.6, ease: 'power3.out', stagger: 0.07 }, 0)
        .to(ticks, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.out', stagger: 0.07 }, 0.12);
    });
  }
  /* ----------------------------------------------------------
     I. ARCHITECTURE logos
     ---------------------------------------------------------- */
  function initArch() {
    if (!HAS_GSAP) return;
    if (REDUCED) return;
    gsap.set('[data-logo]', { y: 16 });
    gsap.to('[data-logo]', {
      opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1,
      scrollTrigger: { trigger: '.arch__logos', start: 'top 88%', once: true }
    });
  }
  /* ----------------------------------------------------------
     J. FINAL CTA — continuous parallax zoom
     ---------------------------------------------------------- */
  function initFinal() {
    if (!HAS_GSAP || REDUCED) return;
    const inner = $('[data-final-media] .media__inner');
    if (!inner) return;
    gsap.fromTo(inner, { scale: 1 }, {
      scale: 1.06, ease: 'none',
      scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom top', scrub: true }
    });
  }
  /* ----------------------------------------------------------
     L. BOOK A CALL MODAL
     ---------------------------------------------------------- */
  let modalTl = null;
  function initModal() {
    const modal = $('#modal');
    if (!modal) return;
    if (HAS_GSAP) {
      modalTl = gsap.timeline({
        paused: true,
        onStart: () => modal.setAttribute('aria-hidden', 'false'),
        onReverseComplete: () => modal.setAttribute('aria-hidden', 'true')
      });
      modalTl.to('.modal__scrim', { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0)
             .to('.modal__panel', { x: '0%', duration: 0.8, ease: 'power4.out' }, 0)
             .from('.modal__body[data-modal-state="form"] > *', {
               x: 30, opacity: 0, duration: 0.6, ease: 'power3.out', stagger: 0.05
             }, 0.25);
    }
    const open = () => {
      modal.classList.add('is-open');
      document.body.classList.add('no-scroll');
      lenis?.stop();
      if (modalTl) modalTl.play();
      else { modal.setAttribute('aria-hidden', 'false'); $('.modal__panel').style.transform = 'translateX(0)'; $('.modal__scrim').style.opacity = 1; }
    };
    const close = () => {
      modal.classList.remove('is-open');
      document.body.classList.remove('no-scroll');
      lenis?.start();
      if (modalTl) modalTl.reverse();
      else { modal.setAttribute('aria-hidden', 'true'); $('.modal__panel').style.transform = 'translateX(100%)'; $('.modal__scrim').style.opacity = 0; }
    };
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-open-modal]')) {
        e.preventDefault();
        if (document.body.classList.contains('menu-open')) closeMenu();
        open();
      } else if (e.target.closest('[data-close-modal]')) {
        close();
      }
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
    });
    initForm();
  }
  function initForm() {
    const form = $('#callForm');
    if (!form) return;
    const errorEl = $('[data-form-error]');
    const btnLabel = $('[data-btn-label]');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      errorEl.hidden = true;
      // validation
      let ok = true;
      $$('.field', form).forEach((f) => {
        const input = $('input, textarea', f);
        const bad = input.required && !input.checkValidity();
        f.classList.toggle('has-error', bad);
        if (bad) ok = false;
      });
      const consent = $('.consent', form);
      const consentBad = !$('input', consent).checked;
      consent.classList.toggle('has-error', consentBad);
      if (consentBad) ok = false;
      if (!ok) {
        errorEl.textContent = 'Please complete the highlighted fields.';
        errorEl.hidden = false;
        return;
      }
      // loading → success  (wire your endpoint in place of the timeout)
      btnLabel.textContent = 'Sending…';
      form.querySelector('button[type="submit"]').disabled = true;
      setTimeout(() => {
        const formPane = $('[data-modal-state="form"]');
        const okPane   = $('[data-modal-state="success"]');
        formPane.hidden = true;
        okPane.hidden = false;
        if (HAS_GSAP && !REDUCED) {
          gsap.from(okPane.children, { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.07 });
        }
      }, 1100);
    });
  }
  /* ----------------------------------------------------------
     COOKIE BANNER
     ---------------------------------------------------------- */
  function initCookie() {
    const bar = $('#cookie');
    if (!bar) return;
    if (localStorage.getItem('solara-cookie')) { bar.remove(); return; }
    const show = () => {
      bar.setAttribute('aria-hidden', 'false');
      if (HAS_GSAP && !REDUCED) gsap.to(bar, { y: 0, duration: 0.9, ease: 'power4.out' });
      else bar.style.transform = 'translateY(0)';
    };
    const hide = (choice) => {
      localStorage.setItem('solara-cookie', choice);
      bar.setAttribute('aria-hidden', 'true');
      if (HAS_GSAP && !REDUCED) gsap.to(bar, { y: '140%', duration: 0.6, ease: 'power3.in', onComplete: () => bar.remove() });
      else bar.remove();
    };
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('[data-cookie]');
      if (b) hide(b.dataset.cookie);
    });
    setTimeout(show, 900);
  }
  /* ----------------------------------------------------------
     AMBIENT VIDEO — drop the element if the source is missing
     ---------------------------------------------------------- */
  // Drop the decorative loop entirely if its sources are missing, rather than
  // leaving a black box. <source> failures surface as errors on the <source>
  // elements, so listen in the capture phase on the <video>.
  function initAmbient() {
    const v = $('[data-ambient]');
    if (!v) return;
    v.addEventListener('error', () => v.closest('.concept__loop')?.remove(), true);
  }
  /* ----------------------------------------------------------
     BOOT
     ---------------------------------------------------------- */
  function boot() {
    initSmoothScroll();
    initCursor();
    initMagnetic();
    initNav();
    initMenu();
    initModal();
    initAmbient();
    initPreloader(() => {
      // Line splitting and the marquee both measure text, so they must wait
      // for the webfonts — otherwise lines break in the wrong places.
      const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
      fonts.then(() => {
        // heroIntro() is fired by the preloader timeline, mid arch-opening
        heroScrollOut();
        initDayNight();
        initWipes();
        initDrift();
        initMarquee();
        initTextReveals();
        initMediaReveals();
        initReasons();
        initConcept();
        initMap();
        initTypes();
        initAmList();   // after the pins exist, so it measures the real layout
        initLiving();
        initArch();
        initFinal();
        initProgress();
        initCookie();
        if (HAS_GSAP) {
          ScrollTrigger.refresh();
          window.addEventListener('load', () => ScrollTrigger.refresh());
        }
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
