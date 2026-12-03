import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, CustomEase);

// One easing for every reveal, read from --pf-ease so CSS and GSAP stay in step.
function sharedEase() {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--pf-ease');
  const points = /cubic-bezier\(([^)]+)\)/.exec(value)?.[1] || '.22, 1, .36, 1';
  CustomEase.create('pf-ease', points.split(',').map(Number).join(','));
  return 'pf-ease';
}

// Count-ups keep the width of the final figure, so the line never reflows while counting.
function countUp(target, counts) {
  if (counts.has(target)) return;
  const final = target.dataset.final ?? target.textContent;
  const total = Number(target.dataset.count);
  const suffix = target.dataset.suffix || '';
  const value = { current: 0 };
  const update = () => { target.textContent = Math.round(value.current).toLocaleString('en-AU') + suffix; };
  update();
  const tween = gsap.to(value, { current: total, duration: 1.2, ease: 'power3.out', onUpdate: update, onComplete: () => {
    target.textContent = final;
    counts.delete(target);
  } });
  counts.set(target, { tween, final });
}
function holdWidth(target) {
  target.dataset.final ??= target.textContent;
  target.style.minWidth = target.getBoundingClientRect().width + 'px';
}

// Network map: China ports, then the sea lanes draw, the depots pop, then road legs and cities.
// It plays forward once. Jumping past it leaves the map fully drawn.
function mapSequence(figure, ease) {
  const stage = name => Array.from(figure.querySelectorAll(`[data-stage="${name}"]`));
  const origins = stage('origin');
  const depots = stage('depot');
  const cities = stage('city');
  const sea = Array.from(figure.querySelectorAll('.pf-home-map-sea path[data-draw]'));
  const air = Array.from(figure.querySelectorAll('.pf-home-map-air path'));
  const road = Array.from(figure.querySelectorAll('.pf-home-map-road path'));
  const lines = [...sea, ...road];
  const pins = [...origins, ...depots, ...cities];
  figure.setAttribute('data-drawing', '');
  lines.forEach(path => {
    const length = path.getTotalLength();
    gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
  });
  gsap.set(pins, { opacity: 0, scale: .6, transformOrigin: '50% 50%' });
  if (air.length) gsap.set(air, { opacity: 0 });

  const done = () => {
    gsap.set(lines, { clearProps: 'strokeDasharray,strokeDashoffset' });
    gsap.set([...pins, ...air], { clearProps: 'opacity,transform' });
    figure.removeAttribute('data-drawing');
  };
  const pop = { opacity: 1, scale: 1, duration: .5, ease };
  const timeline = gsap.timeline({ paused: true, onComplete: done })
    .to(origins, { ...pop, stagger: .08 }, .15)
    .to(sea, { strokeDashoffset: 0, duration: 1.1, ease: 'power1.inOut', stagger: .12 }, .45)
    .to(air, { opacity: 1, duration: .6, ease }, .7)
    .to(depots, { ...pop, stagger: .1 }, 1.45)
    .to(road, { strokeDashoffset: 0, duration: .9, ease: 'power1.inOut', stagger: .03 }, 1.7)
    .to(cities, { ...pop, stagger: .06 }, 1.85);
  return {
    play: () => timeline.play(),
    finish: () => { timeline.progress(1); },
    kill: () => { timeline.kill(); done(); },
  };
}

// Scroll reveals. Markup opts in with:
//   [data-reveal-head]  a section intro; its [data-reveal="heading" | "copy"] children rise 32px / 22px, 90ms apart
//   [data-reveal-cards] a group whose children rise and fade 75ms apart
//   [data-reveal]       anything else that rises on its own
// Nothing is hidden until this runs, so the page reads fine without JavaScript. Only blocks below
// the first screen are hidden. A block reveals when its trigger is reached OR already passed, so
// anchor jumps, restored scroll positions and fast flicks never leave content behind: blocks above
// the viewport appear instantly, blocks in view animate.
function revealOnScroll(site, ease, counts) {
  const units = [];
  const claimed = new Set();
  site.querySelectorAll('[data-reveal-head]').forEach(head => {
    const targets = Array.from(head.querySelectorAll('[data-reveal]'));
    targets.forEach(target => claimed.add(target));
    if (targets.length) units.push({ trigger: head, targets, stagger: .09 });
  });
  site.querySelectorAll('[data-reveal-cards]').forEach(group => {
    units.push({ trigger: group, targets: Array.from(group.children), stagger: .075 });
  });
  site.querySelectorAll('[data-reveal]').forEach(target => {
    if (!claimed.has(target)) units.push({ trigger: target, targets: [target], stagger: 0 });
  });
  const distance = target => target.dataset.reveal === 'heading' ? 32 : target.dataset.reveal === 'copy' ? 22 : 28;

  const pending = new Set();
  let anchor = null;
  try { anchor = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { /* malformed hash */ }
  for (const unit of units) {
    // Blocks already on screen, and the block an anchor link points at, are never hidden.
    if (unit.trigger.getBoundingClientRect().top < innerHeight || (anchor && unit.trigger.contains(anchor))) continue;
    unit.photos = unit.targets.flatMap(target => Array.from(target.querySelectorAll('.pf-what-photo')));
    // Small graphics inside a block: bars grow, year segments fill, rings draw, journey arrows extend.
    const grow = kind => unit.targets.flatMap(target => Array.from(target.querySelectorAll(`[data-grow="${kind}"]`)));
    unit.grow = { bar: grow('bar'), segment: grow('segment'), ring: grow('ring'), arrow: grow('arrow') };
    unit.counts = Array.from(unit.trigger.querySelectorAll('[data-count]'));
    unit.map = unit.trigger.matches('[data-map-sequence]') ? mapSequence(unit.trigger, ease) : null;
    unit.counts.forEach(holdWidth);
    gsap.set(unit.targets, { opacity: 0, y: (index, target) => distance(target) });
    if (unit.photos.length) gsap.set(unit.photos, { scale: 1.08 });
    const { bar, segment, ring, arrow } = unit.grow;
    if (bar.length) gsap.set(bar, { scaleY: 0, transformOrigin: '50% 100%' });
    if (segment.length) gsap.set(segment, { opacity: 0 });
    if (ring.length) gsap.set(ring, { strokeDashoffset: 100 });
    if (arrow.length) gsap.set(arrow, { scaleX: 0, transformOrigin: '0 50%' });
    pending.add(unit);
  }

  const clear = unit => {
    gsap.set([...unit.targets, ...unit.photos], { clearProps: 'opacity,transform' });
    const graphics = Object.values(unit.grow || {}).flat();
    if (graphics.length) gsap.set(graphics, { clearProps: 'opacity,transform,strokeDashoffset' });
  };
  function show(unit, animate) {
    pending.delete(unit);
    if (!animate) {
      clear(unit);
      unit.map?.finish();
      return;
    }
    unit.timeline = gsap.timeline({ onComplete: () => clear(unit) })
      .to(unit.targets, { opacity: 1, y: 0, duration: .85, ease, stagger: unit.stagger }, 0);
    if (unit.photos.length) unit.timeline.to(unit.photos, { scale: 1, duration: 1.3, ease, stagger: unit.stagger }, 0);
    const { bar, segment, ring, arrow } = unit.grow;
    if (bar.length) unit.timeline.to(bar, { scaleY: 1, duration: .7, ease, stagger: .04 }, .25);
    if (segment.length) unit.timeline.to(segment, { opacity: 1, duration: .3, ease: 'none', stagger: .035 }, .4);
    if (ring.length) unit.timeline.to(ring, { strokeDashoffset: (index, target) => Number(target.dataset.final), duration: 1.2, ease }, .3);
    if (arrow.length) unit.timeline.to(arrow, { scaleX: 1, duration: .45, ease, stagger: .22 }, .35);
    unit.counts.forEach(target => countUp(target, counts));
    unit.map?.play();
  }

  let frame = 0;
  function check() {
    frame = 0;
    const line = innerHeight * .88;
    for (const unit of pending) {
      const bounds = unit.trigger.getBoundingClientRect();
      if (bounds.top < line) show(unit, bounds.bottom > 0);
    }
  }
  let idle = 0;
  function settle() {
    for (const unit of pending) {
      const bounds = unit.trigger.getBoundingClientRect();
      if (bounds.top < innerHeight) show(unit, bounds.bottom > 0);
    }
  }
  const schedule = () => {
    frame ||= requestAnimationFrame(check);
    // Scrolling stopped: also show blocks resting on the bottom edge, so no blank strip is left.
    clearTimeout(idle);
    idle = setTimeout(settle, 180);
  };
  function showFocused({ target }) {
    for (const unit of pending) if (unit.trigger.contains(target)) show(unit, false);
  }
  const showJumpTarget = ({ detail }) => showFocused({ target: detail });
  document.addEventListener('phoenix:before-jump', showJumpTarget);
  // Safety net: anything still waiting above the fold after load is shown.
  const safety = setTimeout(settle, 2500);
  const events = ['scroll', 'resize', 'hashchange', 'pageshow', 'load'];
  events.forEach(type => addEventListener(type, schedule, { passive: true }));
  site.addEventListener('focusin', showFocused);
  ScrollTrigger.addEventListener('refresh', schedule);
  check();

  return () => {
    clearTimeout(safety);
    clearTimeout(idle);
    cancelAnimationFrame(frame);
    events.forEach(type => removeEventListener(type, schedule));
    site.removeEventListener('focusin', showFocused);
    document.removeEventListener('phoenix:before-jump', showJumpTarget);
    ScrollTrigger.removeEventListener('refresh', schedule);
    for (const unit of units) {
      unit.timeline?.kill();
      unit.map?.kill();
      if (unit.photos) clear(unit);
    }
  };
}

// Scroll scenes for the About page and the home About section. They are scrubbed: every state is a
// function of the scroll position, so cards animate on each pass and a jump, anchor or reload always
// lands on the right frame. Blocks that sit on the first screen at scroll 0 stay static.
function scene(trigger, build, { start = 'top 96%', end = 'top 60%' } = {}) {
  if (!trigger || trigger.getBoundingClientRect().top + scrollY < innerHeight * .85) return;
  // clamp(): near the page end the scene still completes.
  build(gsap.timeline({ defaults: { ease: 'power2.out', duration: 1 }, scrollTrigger: { trigger, start, end: `clamp(${end})`, scrub: .5 } }));
}
function headline(heading) {
  if (!heading) return;
  scene(heading, tl => tl.fromTo(heading.querySelectorAll('.pf-word > span'), { yPercent: 115 }, { yPercent: 0, stagger: .12 }), { end: 'top 70%' });
}
const rise = element => scene(element, tl => tl.fromTo(element, { opacity: 0, y: 36 }, { opacity: 1, y: 0 }), { end: 'top 74%' });
// A row of cards tips up one after another; stacked on phones, each card gets its own scene.
function cards(list, mobile, inside) {
  const items = Array.from(list?.children || []);
  const enter = (tl, card, at) => {
    tl.fromTo(card, mobile ? { opacity: 0, y: 44 } : { opacity: 0, y: 90, scale: .94, rotateX: -14, transformPerspective: 1000 }, mobile ? { opacity: 1, y: 0 } : { opacity: 1, y: 0, scale: 1, rotateX: 0 }, at);
    inside?.(tl, card, at + .35);
  };
  if (mobile) items.forEach(card => scene(card, tl => enter(tl, card, 0), { end: 'top 70%' }));
  else scene(list, tl => items.forEach((card, index) => enter(tl, card, index * .3)), { end: 'top 48%' });
}

function aboutScenes(site, mobile) {
  // Home: "From depot to door."
  const home = site.querySelector('.pf-about2');
  if (home) {
    headline(home.querySelector('h2'));
    rise(home.querySelector('.pf-split-heading > p'));
    const feature = home.querySelector('.pf-about2-feature');
    scene(feature, tl => tl.fromTo(feature, { scale: .94, clipPath: 'inset(16% 8% 16% 8% round 36px)' }, { scale: 1, clipPath: 'inset(0% 0% 0% 0% round 16px)' }), { end: 'top 46%' });
    const photo = feature.querySelector('img');
    gsap.fromTo(photo, { scale: 1.14, yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: feature, start: 'top bottom', end: 'bottom top', scrub: true } });
    cards(home.querySelector('.pf-about2-stats'), mobile, (tl, card, at) => {
      const part = selector => card.querySelectorAll(selector);
      if (part('[data-grow="bar"]').length) tl.fromTo(part('[data-grow="bar"]'), { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .6, stagger: .05 }, at);
      if (part('[data-grow="ring"]').length) tl.fromTo(part('[data-grow="ring"]'), { strokeDashoffset: 100 }, { strokeDashoffset: (i, ring) => Number(ring.dataset.final) }, at);
      if (part('[data-grow="segment"]').length) tl.fromTo(part('[data-grow="segment"]'), { opacity: 0 }, { opacity: 1, duration: .2, stagger: .04 }, at);
      if (part('.pf-about2-chips > span').length) tl.fromTo(part('.pf-about2-chips > span'), { opacity: 0, scale: .5 }, { opacity: 1, scale: 1, duration: .4, stagger: .2, ease: 'back.out(2)' }, at);
    });
    const journey = home.querySelector('.pf-about2-journey');
    if (mobile) cards(journey, true);
    else scene(journey, tl => Array.from(journey.children).forEach((step, index, all) => {
      const light = step.querySelector('.pf-about2-step i');
      const arrow = step.querySelector('.pf-about2-arrow');
      tl.fromTo(step.querySelector('div'), { opacity: .3 }, { opacity: 1, duration: .4 }, index)
        .fromTo(light, { opacity: 0, scale: .4 }, { opacity: 1, scale: 1, duration: .4 }, index);
      if (arrow) tl.fromTo(arrow, { scaleX: 0, transformOrigin: '0 50%' }, { scaleX: 1, duration: .6 }, index + .4);
      if (index < all.length - 1) tl.to(light, { opacity: 0, duration: .3 }, index + 1.1);
    }), { start: 'top 92%', end: 'top 45%' });
  }

  // About page
  const teams = site.querySelector('.pf-teams');
  if (!teams) return;
  const history = site.querySelector('.pf-history');
  headline(history.querySelector('h2'));
  history.querySelectorAll('p').forEach(rise);
  headline(teams.querySelector('h2'));
  rise(teams.querySelector('.pf-split-heading > p'));
  cards(teams.querySelector('.pf-team-grid'), mobile, (tl, card, at) => {
    tl.fromTo(card.querySelector('.pf-team-photo'), { clipPath: 'inset(100% 0% 0% 0% round 8px)' }, { clipPath: 'inset(0% 0% 0% 0% round 8px)' }, at - .2);
  });
  const values = site.querySelector('.pf-values');
  headline(values.querySelector('h2'));
  rise(values.querySelector('.pf-values-heading > p'));
  const frame = values.querySelector('.pf-values-photo');
  scene(frame, tl => tl.fromTo(frame, { clipPath: 'inset(14% 16% 14% 16% round 32px)' }, { clipPath: 'inset(0% 0% 0% 0% round 12px)' }), { end: 'top 30%' });
  rise(values.querySelector('.pf-values-depot'));
  cards(values.querySelector('.pf-value-grid'), mobile);
  const cta = site.querySelector('.pf-cta .pf-wrap');
  if (cta) scene(cta, tl => tl.fromTo(cta.children, { opacity: 0, y: 34 }, { opacity: 1, y: 0, stagger: .2 }), { end: 'top 70%' });
}

function homeParallax(site, mobile) {
  const media = site.querySelector('.pf-hh-media-inner');
  if (media) {
    gsap.to(media, {
      yPercent: mobile ? 3 : 6, ease: 'none',
      scrollTrigger: { trigger: media.closest('.pf-hh'), start: 'top top', end: 'bottom top', scrub: true },
    });
  }
  const map = site.querySelector('.pf-home-map-art');
  if (map && !mobile) {
    gsap.fromTo(map, { y: 22 }, {
      y: -22, ease: 'none',
      scrollTrigger: { trigger: map, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  }
}

export function setupFigmaMotion(site, page) {
  if (typeof IntersectionObserver !== 'function') return;
  const motion = gsap.matchMedia();

  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const mobile = matchMedia('(max-width: 860px)').matches;
    const counts = new Map();
    const disposeReveal = revealOnScroll(site, sharedEase(), counts);
    if (page === 'home') homeParallax(site, mobile);
    if (page === 'home' || page === 'about') aboutScenes(site, mobile);
    // Figures outside a reveal group (service and about pages) count when they come into view.
    const observeCount = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observeCount.unobserve(target);
        countUp(target, counts);
      }
    }, { threshold: .25 });
    site.querySelectorAll('[data-count]').forEach(element => {
      if (element.closest('[data-reveal-head], [data-reveal-cards], [data-reveal]')) return;
      holdWidth(element);
      observeCount.observe(element);
    });

    const gallery = site.querySelector('.pf-about-truck');
    const vehicle = gallery?.querySelector('.pf-about-vehicle');
    const cargo = gallery?.querySelector('.pf-about-cargo');
    if (vehicle && cargo) {
      const open = 'inset(4% 4% 31% 20%)';
      const partlyClosed = 'inset(4% 25% 31% 20%)';
      const closed = 'inset(4% 80% 31% 20%)';
      // Sweep the same distance on either side of the centre, even when the viewport resizes.
      const edge = () => (gallery.closest('.pf-history').clientWidth + vehicle.offsetWidth) / 2 - vehicle.offsetWidth * .2;
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: gallery, start: 'top 95%', end: mobile ? 'bottom 37%' : 'bottom 52%', scrub: .32, invalidateOnRefresh: true },
      })
        .fromTo(vehicle, { x: edge }, { x: () => -edge(), duration: 1 }, 0)
        .fromTo(cargo, { clipPath: open }, { clipPath: partlyClosed, duration: .28 }, .38)
        .to(cargo, { clipPath: closed, duration: .18 }, .66);
    }

    site.querySelectorAll('.pf-stats dd').forEach(number => {
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: number, start: 'top 96%', end: 'bottom 36%', scrub: true },
      })
        .to(number, { color: '#c5121e', duration: .5 })
        .to(number, { color: '#232022', duration: .5 });
    });

    site.querySelectorAll('.pf-team-photo, .pf-values-photo').forEach(frame => {
      gsap.fromTo(frame.firstElementChild, { scale: 1.05, yPercent: -2 }, {
        yPercent: 2, ease: 'none',
        scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });

    if (!mobile) {
      site.querySelectorAll('.pf-home-about-side img').forEach(image => {
        gsap.fromTo(image, { y: 18 }, {
          y: -6, ease: 'none',
          scrollTrigger: { trigger: image.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });
    }

    return () => {
      disposeReveal();
      observeCount.disconnect();
      counts.forEach(({ tween, final }, element) => {
        tween.kill();
        element.textContent = final;
      });
    };
  }, site);
  const work = site.querySelector('.pf-work-layout');
  if (work) {
    // Keep the pinned photograph and its matching copy within the same viewport.
    motion.add('(min-width: 861px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)', () => {
      const layers = Array.from(work.querySelectorAll('.pf-work-stack img'));
      const headings = work.querySelectorAll('article h3');
      work.setAttribute('data-work-motion', '');
      layers.slice(1).forEach((layer, index) => {
        gsap.fromTo(layer, { yPercent: 101 }, {
          yPercent: 0, ease: 'none',
          scrollTrigger: { trigger: headings[index + 1], start: 'top 68%', end: 'top 53%', scrub: .2 },
        });
      });
      return () => work.removeAttribute('data-work-motion');
    }, site);
  }

  return () => motion.revert();
}
