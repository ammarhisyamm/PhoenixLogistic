import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function revealHome(site) {
  const animations = new Map();
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (target.matches(':focus-within')) continue;
      const animation = target.animate(
        [{ opacity: .18, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }],
        { duration: 760, easing: 'cubic-bezier(.22, 1, .36, 1)' }
      );
      animations.set(target, animation);
      animation.finished.then(() => animations.delete(target), () => animations.delete(target));
    }
  }, { threshold: .04 });
  site.querySelectorAll('[data-home-reveal], .pf-footer-grid').forEach(element => {
    if (element.getBoundingClientRect().top >= innerHeight) observer.observe(element);
  });
  const showFocused = ({ target }) => {
    const block = target.closest('[data-home-reveal], .pf-footer-grid');
    if (block) {
      observer.unobserve(block);
      animations.get(block)?.cancel();
    }
  };
  site.addEventListener('focusin', showFocused);
  return () => {
    observer.disconnect();
    animations.forEach(animation => animation.cancel());
    site.removeEventListener('focusin', showFocused);
  };
}

export function setupFigmaMotion(site, page) {
  if (typeof IntersectionObserver !== 'function') return;
  const motion = gsap.matchMedia();

  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const mobile = matchMedia('(max-width: 860px)').matches;
    const disposeReveal = page === 'home' ? revealHome(site) : null;
    const counts = new Map();
    const observeCount = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observeCount.unobserve(target);
        const final = target.textContent;
        const total = Number(target.dataset.count);
        const suffix = target.dataset.suffix;
        const value = { current: 0 };
        const update = () => { target.textContent = Math.round(value.current).toLocaleString('en-AU') + suffix; };
        update();
        const tween = gsap.to(value, { current: total, duration: 1.1, ease: 'power3.out', onUpdate: update, onComplete: () => {
          target.textContent = final;
          counts.delete(target);
        } });
        counts.set(target, { tween, final });
      }
    }, { threshold: .25 });
    site.querySelectorAll('[data-count]').forEach(element => observeCount.observe(element));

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
      disposeReveal?.();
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

  const services = site.querySelector('.pf-services');
  if (services) {
    motion.add('(min-width: 901px) and (min-height: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const panel = services.querySelector('.pf-services-panel');
      const list = panel.querySelector('.pf-service-list');
      const top = 84;
      const distance = () => list.scrollWidth - list.clientWidth;
      services.setAttribute('data-scroll-rail', '');
      const sync = ({ progress }) => { list.scrollLeft = distance() * progress; };
      const trigger = ScrollTrigger.create({
        trigger: services,
        start: `top ${top}px`,
        end: () => `+=${distance()}`,
        pin: panel,
        refreshPriority: 1,
        onUpdate: sync,
        onRefresh: sync,
      });

      function moveTo(left, behavior) {
        window.scrollTo({ top: trigger.start + gsap.utils.clamp(0, distance(), left), behavior });
      }
      function navigate(event) {
        event.preventDefault();
        moveTo(event.detail, 'smooth');
      }
      function followFocus({ target }) {
        if (!target.matches(':focus-visible')) return;
        const item = target.closest('li');
        const viewport = list.getBoundingClientRect();
        const bounds = item.getBoundingClientRect();
        if (bounds.left < viewport.left || bounds.right > viewport.right) {
          moveTo(item.offsetLeft - list.firstElementChild.offsetLeft, 'instant');
        }
      }
      list.addEventListener('phoenix:rail-scroll', navigate);
      list.addEventListener('focusin', followFocus);
      return () => {
        list.removeEventListener('phoenix:rail-scroll', navigate);
        list.removeEventListener('focusin', followFocus);
        services.removeAttribute('data-scroll-rail');
      };
    }, site);
  }
  return () => motion.revert();
}
