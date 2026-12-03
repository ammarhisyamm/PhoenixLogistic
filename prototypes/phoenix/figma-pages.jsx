import { Fragment, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, ArrowUpRight, CaretDown, Check, Clock, Crosshair,
  ChatCircle, ClockCounterClockwise, EnvelopeSimple, Globe, Handshake, Headset, List, MapPin, Package, Pause, Phone, Play, Quotes, SealCheck, Signature, Truck, Warehouse, X,
} from '@phosphor-icons/react';
import '@fontsource-variable/geist';
import { company, faqs, importEmail, legacyServiceSlugs, qualitySteps, services, transportEmail } from '../../src/data';
import { serviceIcons } from '../option2/icons';
import { photos } from '../option2/photos';
import { AmazonMark, HeroVideo } from './feedback-ui';
import { FormSelect, Input, Textarea } from './form-controls';
import networkRoutes from './home-network-routes.json';
import './figma-pages.css';
import './home.css';

const designImage = name => '/phoenix-prototype/figma-sync/' + name + '.webp';
const prototypeImage = name => '/phoenix-prototype/' + name;
const logo = '/assets/phoenix-logo-light.png';
const yard = prototypeImage('7e9fabec41c8fc5c4052f96779ee0264474129da.webp');
const qr = prototypeImage('a485409f0d78530d44d5ad3b329e6b01b6089637.png');
const quotePath = base => base + '/contact#quote';
const servicePath = (base, service) => base + '/services/' + service.slug;
const serviceCard = service => ({
  'amazon-fba-logistics': designImage('card-amazon'),
  'warehousing-and-3pl': designImage('card-warehouse'),
  'customs-clearance': designImage('card-customs'),
  'dangerous-goods': designImage('card-dangerous'),
})[service.slug] || photos.services[service.slug];
const serviceMenuPhoto = service => ({
  'amazon-fba-logistics': designImage('nav-amazon'),
  'warehousing-and-3pl': designImage('nav-warehouse'),
  'customs-clearance': designImage('nav-customs'),
  'dangerous-goods': designImage('nav-dangerous'),
})[service.slug] || photos.serviceHero[service.slug];

const history = [
  'Phoenix Global Logistics evolved from Phoenix International Cargo in 2021, building on more than 20 years of cargo and logistics experience.',
  'Today, our Australian family-owned business links international arrivals with warehouse processing, national road freight and final delivery.',
];
const stats = [
  [1200, '+', 'containers / year'],
  [960, 'k+', 'Cartons handled annually'],
  [21, '+', 'years logistics experience'],
];

export function figmaRoute(path = '/') {
  const route = path.replace(/\/$/, '') || '/';
  if (route === '/') return { page: 'home' };
  if (route === '/why-phoenix') return { page: 'why' };
  if (route === '/404') return { page: 'not-found' };
  if (['/tracking', '/contact', '/about', '/privacy', '/terms'].includes(route)) return { page: route.slice(1) };
  if (route === '/services') return { page: 'services', service: services[0] };
  const slug = /^\/services\/([^/]+)$/.exec(route)?.[1];
  const service = services.find(item => item.slug === (legacyServiceSlugs[slug] || slug));
  return service ? { page: 'services', service } : null;
}

function Action({ href, children, tone = 'red', ...props }) {
  return href
    ? <a className={'pf-action pf-' + tone} href={href} {...props}>{children}</a>
    : <button className={'pf-action pf-' + tone} {...props}>{children}</button>;
}

function Photo({ src, alt = '', eager = false, ...props }) {
  return <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" {...props} />;
}

function Header({ base, route }) {
  const [menu, setMenu] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const [preview, setPreview] = useState(route.service || services[0]);
  const ref = useRef(null);
  const menuButton = useRef(null);
  const servicesButton = useRef(null);

  useEffect(() => {
    function dismiss(event) {
      if (!ref.current?.contains(event.target)) {
        setMenu(false);
        setDropdown(false);
      }
    }
    function escape(event) {
      if (event.key !== 'Escape') return;
      if (dropdown) {
        setDropdown(false);
        servicesButton.current?.focus();
      } else if (menu) {
        setMenu(false);
        menuButton.current?.focus();
      }
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [dropdown, menu]);

  return <header className="pf-header" ref={ref}>
    <a href={base + '/'} aria-label="Phoenix Global Logistics home" className="pf-brand"><img src={logo} alt="" width="50" height="42" /></a>
    <nav className={'pf-nav' + (menu ? ' is-open' : '')} aria-label="Main navigation" id="pf-menu">
      <a className="pf-home-link" href={base + '/'} aria-current={route.page === 'home' ? 'page' : undefined}>Home</a>
      <button className="pf-service-trigger" type="button" ref={servicesButton} aria-expanded={dropdown} aria-controls="pf-services-menu" data-active={route.page === 'services'} onClick={() => setDropdown(open => !open)}>
        Services <CaretDown size={13} aria-hidden="true" />
      </button>
      <div id="pf-services-menu" className={'pf-mega' + (dropdown ? ' is-open' : '')} inert={!dropdown || undefined}>
        <div className="pf-mega-inner">
          <ul>{services.map(service => {
            const Icon = serviceIcons[service.slug];
            return <li key={service.slug}><a href={servicePath(base, service)} aria-current={route.service === service ? 'page' : undefined} data-preview={preview === service}
              onMouseEnter={() => setPreview(service)} onFocus={() => setPreview(service)}>
              <Icon size={17} aria-hidden="true" /><span><strong>{service.title}</strong><small>{service.description}</small></span>
            </a></li>;
          })}</ul>
          <a className="pf-mega-photo" href={servicePath(base, preview)} tabIndex={-1}>
            {dropdown && <Photo key={preview.slug} src={serviceMenuPhoto(preview)} />}
            <span className="pf-mega-caption"><strong>{preview.shortTitle}</strong><small>{preview.description}</small></span>
          </a>
        </div>
      </div>
      <a href={base + '/why-phoenix'} aria-current={route.page === 'why' ? 'page' : undefined}>Why Phoenix</a>
      <a href={base + '/about'} aria-current={route.page === 'about' ? 'page' : undefined}>About</a>
      <a href={base + '/contact'} aria-current={route.page === 'contact' ? 'page' : undefined}>Contact</a>
      <a className="pf-home-link" href={base + '/tracking'} aria-current={route.page === 'tracking' ? 'page' : undefined}>Track a shipment</a>
    </nav>
    <div className="pf-nav-actions">
      <Action tone="nav-track" href={base + '/tracking'} aria-current={route.page === 'tracking' ? 'page' : undefined}><Crosshair size={17} aria-hidden="true" /><span>Track</span></Action>
      <Action href={quotePath(base)} onClick={() => { setMenu(false); setDropdown(false); }}>Get a quote <ArrowUpRight size={15} aria-hidden="true" /></Action>
    </div>
    <button type="button" className="pf-menu-button" ref={menuButton} aria-expanded={menu} aria-controls="pf-menu" aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => { setDropdown(false); setMenu(open => !open); }}>
      {menu ? <X size={22} aria-hidden="true" /> : <List size={22} aria-hidden="true" />}
    </button>
  </header>;
}

function Carrier({ concise = false }) {
  return <div className={'pf-carrier' + (concise ? ' is-concise' : '')}>
    <AmazonMark size={concise ? 16 : 36} />
    <div><strong>Amazon Partner Carrier</strong>{!concise && <p>Approved for small-parcel deliveries into Amazon fulfilment centres across NSW, QLD and VIC.</p>}</div>
  </div>;
}

function TruckLivery() {
  return <Photo src={designImage('about-truck-livery')} className="pf-truck-livery" />;
}

function Footer({ base, wordmark = false }) {
  const [open, setOpen] = useState(false);
  return <footer className="pf-footer">
    <div className="pf-wrap">
      <div className="pf-footer-grid">
        <div className="pf-footer-company">
          <a href={base + '/'} aria-label="Phoenix Global Logistics home"><Photo src={logo} width="88" height="73" /></a>
          <p>Australian family-owned logistics, with more than 20 years of cargo experience.</p>
          <p>ABN {company.abn}</p>
          <Carrier concise />
          <nav aria-label="Footer navigation">
            <a href={base + '/'}>Home</a><a href={base + '/about'}>About us</a><a href={base + '/#services'}>Services</a><a href={company.clientLogin}>Client login</a>
          </nav>
        </div>
        <figure>
          <button type="button" className="pf-truck" aria-label="Open truck curtains" aria-pressed={open} onClick={() => setOpen(value => !value)}>
            <span className="pf-footer-vehicle">
              <Photo src={designImage('phoenix-curtainsider-open')} />
              <span className="pf-truck-closed">
                <Photo src={designImage('phoenix-curtainsider-closed')} />
                <TruckLivery />
              </span>
            </span>
          </button>
          <figcaption>Freight moving across Australia, every day.</figcaption>
        </figure>
        <div className="pf-footer-contact">
          <h2>Contact</h2>
          {['transport', 'import', 'info'].map(inbox => {
            const address = inbox + '@phoenixgloballogistics.com.au';
            return <a key={inbox} href={'mailto:' + address}>{address}</a>;
          })}
          <h3>Office hours</h3>
          <p>Office: {company.officeHours}<br />Warehouse: {company.warehouseHours}</p>
          <div className="pf-qr"><Photo src={qr} alt="Phoenix WeChat QR code" width="70" height="70" /><div><strong>WeChat</strong><br />Scan to connect</div></div>
        </div>
      </div>
      <div className="pf-footer-bottom"><p>© 2026 Phoenix Global Logistics</p><a href={base + '/privacy'}>Privacy Policy</a><a href={base + '/terms'}>Terms of Carriage &amp; Conditions</a></div>
    </div>
    {wordmark && <div className="pf-footer-wordmark" aria-hidden="true">Phoenix</div>}
  </footer>;
}

function ServiceHeroMedia({ slug }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const path = '/phoenix-prototype/service-banners/' + slug;

  useEffect(() => {
    const player = ref.current;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;

    function update() {
      if (!visible || paused || motion.matches || navigator.connection?.saveData || document.hidden) {
        player.pause();
        return;
      }
      if (!player.hasAttribute('src')) {
        player.src = path + (matchMedia('(max-width: 767px)').matches ? '-mobile' : '') + '.mp4';
      }
      player.play().catch(() => {});
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(player);
    motion.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
      player.pause();
    };
  }, [path, paused]);

  return <>
    <div className="pf-service-hero-media" aria-hidden="true">
      <picture>
        <source media="(max-width: 767px)" srcSet={path + '-mobile.webp'} />
        <Photo src={path + '.webp'} eager />
      </picture>
      <video ref={ref} muted loop playsInline preload="none" data-playing={ready || undefined} onPlaying={() => setReady(true)} />
    </div>
    {ready && <button className="pf-service-video-toggle" type="button" aria-label={paused ? 'Play banner video' : 'Pause banner video'} onClick={() => setPaused(value => !value)}>
      {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
    </button>}
  </>;
}

function Hero({ children, title, text, image, video, serviceSlug, label, kind = '' }) {
  return <section className={'pf-hero ' + kind}>
    {serviceSlug ? <ServiceHeroMedia key={serviceSlug} slug={serviceSlug} /> :
      video ? <HeroVideo /> : <Photo className="pf-cover" src={image} eager />}
    <div className="pf-wrap pf-hero-copy">
      {label && <span className="pf-hero-label">{label}</span>}
      <h1>{title}</h1><p>{text}</p>{children}
    </div>
  </section>;
}

function QuoteCta({ base, support = false, compact = false }) {
  return <section className={'pf-cta' + (support ? ' is-support' : compact ? ' is-compact' : '')}>
    <Photo className="pf-cover" src={support ? prototypeImage('0372be51480b7767b2e1eb99b2680753d578da82.webp') : yard} />
    <div className="pf-wrap">
      <h2>{support ? 'Need help with a consignment?' : 'Let’s plan your next shipment.'}</h2>
      <p>{support ? 'For urgent enquiries, include your consignment number and shipment details.' : 'Send your origin, destination and freight details to our team.'}</p>
      <Action href={quotePath(base)} tone="white">Request a quote</Action>
    </div>
  </section>;
}

const aboutCharts = [
  ['containers', 257, 46],
  ['cartons', 85, 85],
  ['experience', 257, 22],
];

function Statistics({ numbered = false, showCharts = false }) {
  return <dl className={'pf-stats' + (numbered ? ' is-numbered' : '')}>
    {stats.map(([number, suffix, label], index) => <div key={label}>
      {numbered && <span aria-hidden="true">{index + 1}</span>}
      <dt>{label}</dt><dd aria-label={number.toLocaleString('en-AU') + suffix}>
        <span data-count={number} data-suffix={suffix} aria-hidden="true">{number.toLocaleString('en-AU') + suffix}</span>
      </dd>
      {showCharts && <Photo
        className={'pf-home-stat-chart is-' + aboutCharts[index][0]}
        src={prototypeImage('figma-sync/about-' + aboutCharts[index][0] + '-chart.svg')}
        width={aboutCharts[index][1]} height={aboutCharts[index][2]}
      />}
    </div>)}
  </dl>;
}

const featuredServices = [3, 2, 1, 0, 4, 5].map(index => services[index]);
const railDetails = [
  ['International', 'Air freight coordination', 'FCL and LCL sea freight', 'Consolidation in China'],
  ['Road', 'Phoenix fleet and contracted operators', 'LTL and FTL freight', 'Shipment scans and signed delivery proof'],
  ['Warehousing', 'Short- and long-term pallet storage', 'Pick, pack and dispatch', 'Inventory processing and distribution'],
  ['Amazon FBA', 'Approved Amazon Partner Carrier', 'FNSKU labelling and pallet preparation', 'Fulfilment-centre delivery bookings'],
  ['Customs', 'Import documentation', 'Tariff compliance coordination', 'Biosecurity and quarantine coordination'],
  ['Dangerous goods', 'Cargo and packaging assessment', 'Documentation review', 'Acceptance confirmed before booking'],
];
const servicePhoto = service => ['international-freight', 'customs-clearance', 'dangerous-goods'].includes(service.slug)
  ? prototypeImage('service-banners/' + service.slug + '-mobile.webp')
  : serviceCard(service);
const prefersReducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
function scrollToSection(id) {
  const target = document.getElementById(id);
  if (!target) return null;
  // Lets the motion script settle a hidden block first, so the scroll lands on its final position.
  document.dispatchEvent(new CustomEvent('phoenix:before-jump', { detail: target }));
  target.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth', block: 'start' });
  window.history.replaceState(null, '', '#' + id);
  return target;
}

// The line icons in public/assets/icon-*.svg, inlined so they follow the text colour.
const lineIcons = {
  container: <><path d="M4 10H44V38H4V10Z" /><path d="M12 10V38M20 10V38M28 10V38M36 10V38" /></>,
  globe: <><path d="M42 24a18 18 0 1 1-36 0a18 18 0 0 1 36 0Z" /><path d="M6 24h36M19.5 24c0-7.5 1.5-15 4.5-18c3 3 4.5 10.5 4.5 18s-1.5 15-4.5 18c-3-3-4.5-10.5-4.5-18Z" /></>,
  document: <><path d="M12 4H30L38 12V44H12V4Z" /><path d="M30 4V12H38M18 22H32M18 29H32M18 36H26" /></>,
  truck: <><path d="M28 34V12H4V34H28ZM28 34H43V26L36 19H28V34Z" /><circle cx="12" cy="36" r="4" /><circle cx="36" cy="36" r="4" /></>,
  parcel: <><path d="M6 14L24 6L42 14V34L24 42L6 34V14Z" /><path d="M6 14L24 22M24 22L42 14M24 22V42" /></>,
  warehouse: <><path d="M4 18L24 6L44 18V42H4V18Z" /><path d="M12 42V24H36V42M12 30H36M12 36H36" /></>,
  pin: <><path d="M24 44s14-12 14-24a14 14 0 0 0-28 0c0 12 14 24 14 24Z" /><path d="M18 18L24 15L30 18V25L24 28L18 25V18Z" /></>,
};
function LineIcon({ name, size = 22 }) {
  return <svg className="pf-line-icon" viewBox="0 0 48 48" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{lineIcons[name]}</svg>;
}

const railChips = [
  ['Sea freight', 'container', 'international-freight'],
  ['Air freight', 'globe', 'international-freight'],
  ['Customs clearance', 'document', 'customs-clearance'],
  ['Road transport', 'truck', 'road-freight-and-transport'],
  ['Last-mile delivery', 'pin', 'road-freight-and-transport'],
  ['Warehousing', 'warehouse', 'warehousing-and-3pl'],
  ['3PL', 'parcel', 'warehousing-and-3pl'],
];

function HomeHeroMedia() {
  const video = useRef(null);
  useEffect(() => {
    const player = video.current;
    if (prefersReducedMotion()) return;
    // Play only while the hero is on screen; decoding off screen costs frames elsewhere on the page.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !document.hidden) player.play().catch(() => {});
      else player.pause();
    });
    observer.observe(player);
    return () => observer.disconnect();
  }, []);
  return <div className="pf-hh-media" aria-hidden="true">
    <div className="pf-hh-media-inner">
      <picture>
        <source media="(max-width: 767px) and (orientation: portrait)" srcSet="/option2/media/cine-poster-m.webp" />
        <img className="pf-hh-poster" src="/option2/media/cine-poster.webp" alt="" width="1600" height="900" fetchPriority="high" decoding="async" />
      </picture>
      <video ref={video} muted loop playsInline preload="metadata" onTimeUpdate={({ currentTarget }) => {
        if (currentTarget.currentTime >= .8) currentTarget.setAttribute('data-ready', '');
      }}>
        <source media="(max-width: 767px) and (orientation: portrait)" src="/option2/media/cine-m.mp4" type="video/mp4" />
        <source src="/option2/media/cine-540.mp4" type="video/mp4" />
      </video>
    </div>
  </div>;
}

function QuickQuote({ base }) {
  function submit(event) {
    const quote = document.getElementById('quote');
    if (!quote) return; // No form on this page: the browser opens the contact page with the fields in the URL.
    event.preventDefault();
    const detail = Object.fromEntries(new FormData(event.currentTarget));
    scrollToSection('quote');
    quote.dispatchEvent(new CustomEvent('phoenix:prefill', { detail }));
  }
  return <form className="pf-qq" action={base + '/contact#quote'} method="get" onSubmit={submit} aria-label="Quick quote">
    <label className="pf-qq-field"><span>From</span><input name="origin" placeholder="e.g. Shenzhen, China" autoComplete="off" /></label>
    <label className="pf-qq-field"><span>To</span><input name="destination" placeholder="e.g. Sydney NSW" autoComplete="off" /></label>
    <label className="pf-qq-field pf-qq-service"><span>Service</span>
      <select name="service" defaultValue="">
        <option value="">Choose a service</option>
        {services.map(service => <option key={service.slug} value={service.slug}>{service.shortTitle}</option>)}
      </select>
      <CaretDown size={14} aria-hidden="true" />
    </label>
    <button type="submit" className="pf-action pf-red">Get quote <ArrowRight size={15} aria-hidden="true" /></button>
  </form>;
}

const heroWords = ['Your', 'Freight.', 'Our', 'Focus'];
function HomeHero({ base }) {
  function watch(event) {
    const story = scrollToSection('our-story');
    if (!story) return;
    event.preventDefault();
    story.querySelector('.pf-story-play')?.focus({ preventScroll: true });
  }
  return <section className="pf-hh" aria-labelledby="pf-hh-title">
    <HomeHeroMedia />
    <div className="pf-hh-shade" aria-hidden="true" />
    <div className="pf-hh-glow" aria-hidden="true" />
    <div className="pf-wrap pf-hh-copy">
      <p className="pf-hh-badge"><span>New</span>Amazon-approved carrier for NSW, VIC and QLD</p>
      <h1 id="pf-hh-title" className="pf-hh-title">{heroWords.map((word, index) => <Fragment key={word}>
        <span className="pf-hh-word" style={{ '--i': index }}><span>{word}</span></span>{index < heroWords.length - 1 ? ' ' : ''}
      </Fragment>)}</h1>
      <p className="pf-hh-sub">Sea, air, customs, trucks, warehousing and Amazon FBA prep.<br className="pf-desktop-break" /> One Australian family-owned team moving freight from China to your customer’s door.</p>
      <div className="pf-hh-actions">
        <Action href="#quote" onClick={event => { if (scrollToSection('quote')) event.preventDefault(); }}>Request a Quote <ArrowRight size={16} aria-hidden="true" /></Action>
        <a className="pf-action pf-white pf-hh-watch" href="#our-story" onClick={watch}><span className="pf-hh-play"><Play size={11} weight="fill" aria-hidden="true" /></span>Watch Our Story</a>
      </div>
      <QuickQuote base={base} />
    </div>
    <nav className="pf-hh-rail" aria-label="Our services">
      <div className="pf-hh-marquee">{[0, 1].map(copy => <ul key={copy} aria-hidden={copy ? true : undefined}>
        {railChips.map(([label, icon, slug]) => <li key={label}>
          <a href={base + '/services/' + slug} tabIndex={copy ? -1 : undefined}><LineIcon name={icon} /><span>{label}</span></a>
        </li>)}
      </ul>)}</div>
    </nav>
  </section>;
}

const trustItems = [
  [SealCheck, 'Amazon-approved carrier', 'FC deliveries in NSW, VIC and QLD.'],
  [ClockCounterClockwise, '21 years in cargo', 'Built on Phoenix International Cargo.'],
  [Signature, 'Proof on every delivery', 'Depot scans and a signed POD.'],
  [Headset, 'A real team you can reach', 'Sydney and Melbourne, 08:00–17:30.'],
];
function TrustBar() {
  return <section className="pf-trust" aria-label="Why freight owners choose Phoenix">
    <div className="pf-wrap">
      <ul className="pf-trust-card">
        {trustItems.map(([Icon, title, text], index) => <li key={title} style={{ "--i": index }}>
          <Icon size={28} weight="light" aria-hidden="true" />
          <div><strong>{title}</strong><p>{text}</p></div>
        </li>)}
      </ul>
    </div>
  </section>;
}

function Count({ value, suffix }) {
  const text = value.toLocaleString('en-AU') + suffix;
  return <span className="pf-count"><span className="pf-visually-hidden">{text}</span><span data-count={value} data-suffix={suffix} aria-hidden="true">{text}</span></span>;
}

// Headline words sit in their own masks so they can slide up with the scroll. "\n" is a desktop-only break.
function Words({ text }) {
  return text.split('\n').map((line, index) => <Fragment key={line}>
    {index > 0 && <> <br className="pf-desktop-break" /></>}
    {line.split(' ').map((word, i) => <Fragment key={i}>{i > 0 && ' '}<span className="pf-word"><span>{word}</span></span></Fragment>)}
  </Fragment>);
}

function HomeLabel({ children }) {
  return <span className="pf-home-label">{children}</span>;
}

const homeJourney = [
  ['Arrive', 'Port Botany or Port of Melbourne'],
  ['Depot', 'Received, checked and stored'],
  ['Dispatch', 'Metro, interstate or linehaul'],
  ['Delivered', 'Signed proof of delivery'],
];

// Ascending bars and year segments for the about stats (decoration; the figures are in the text).
const mix = (from, to, t) => '#' + [0, 2, 4].map(i => Math.round(parseInt(from.slice(i + 1, i + 3), 16) * (1 - t) + parseInt(to.slice(i + 1, i + 3), 16) * t).toString(16).padStart(2, '0')).join('');
const containerBars = Array.from({ length: 12 }, (_, i) => ({ height: 34 + i * 6, color: mix('#f6b8bd', '#e31b24', i / 11) }));
const experienceYears = Array.from({ length: 21 }, (_, i) => i >= 16);

function HomeAbout({ base }) {
  return <section className="pf-section pf-about2" aria-labelledby="pf-about-title">
    <div className="pf-wrap">
      <div className="pf-split-heading">
        <div><HomeLabel>About Phoenix</HomeLabel><h2 id="pf-about-title"><Words text="From depot to door." /></h2></div>
        <p>Australian family-owned logistics, linking international arrivals with warehousing, road freight and final delivery.</p>
      </div>
      <div className="pf-about2-feature">
        <div className="pf-about2-copy">
          <h3>Australian-owned.<br />Connected globally.</h3>
          <p>Our Sydney and Melbourne depots connect international freight with Australian warehousing and road transport.</p>
          <Action href={base + '/about'} tone="white">About us <ArrowRight size={16} aria-hidden="true" /></Action>
        </div>
        <div className="pf-about2-photo"><Photo src={prototypeImage('service-banners/road-freight-and-transport.webp')} alt="Phoenix truck at the Wetherill Park depot" /></div>
      </div>
      <ul className="pf-about2-stats">
        <li>
          <span className="pf-about2-label">Containers per year</span>
          <Count value={1200} suffix="+" />
          <div className="pf-about2-bars" aria-hidden="true">{containerBars.map(({ height, color }, i) =>
            <span key={i} data-grow="bar" style={{ height: height + '%', background: color }} />)}</div>
        </li>
        <li>
          <div className="pf-about2-ring" aria-hidden="true">
            <svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" pathLength="100" />
              <circle className="is-value" cx="22" cy="22" r="18" pathLength="100" strokeDasharray="100" strokeDashoffset="22" data-grow="ring" data-final="22" /></svg>
            <b>80k</b>
          </div>
          <span className="pf-about2-label">Cartons per year</span>
          <Count value={960} suffix="k+" />
          <small>≈ 80k cartons a month</small>
        </li>
        <li>
          <span className="pf-about2-label">Years of experience</span>
          <Count value={21} suffix="+" />
          <div className="pf-about2-years" aria-hidden="true">{experienceYears.map((recent, i) => <span key={i} data-grow="segment" className={recent ? 'is-recent' : undefined} />)}</div>
          <small>Phoenix Global Logistics since 2021</small>
        </li>
        <li className="is-amazon">
          <span className="pf-about2-amazon"><AmazonMark size={26} /></span>
          <strong>Amazon Partner Carrier</strong>
          <span className="pf-about2-chips"><span>NSW</span><span>QLD</span><span>VIC</span></span>
        </li>
      </ul>
      <ol className="pf-about2-journey">
        {homeJourney.map(([title, detail], index) => <li key={title}>
          <span className="pf-about2-step" aria-hidden="true">0{index + 1}<i>0{index + 1}</i></span>
          <div><strong>{title}</strong><p>{detail}</p></div>
          {index < homeJourney.length - 1 && <span className="pf-about2-arrow" data-grow="arrow" aria-hidden="true" />}
        </li>)}
      </ol>
    </div>
  </section>;
}

function HomeServices({ base }) {
  const [active, setActive] = useState(0);
  const hover = index => event => { if (event.pointerType === 'mouse') setActive(index); };
  return <section id="services" className="pf-section pf-what" aria-labelledby="pf-what-title">
    <div className="pf-wrap">
      <div className="pf-split-heading" data-reveal-head>
        <div><HomeLabel>What we do</HomeLabel><h2 id="pf-what-title" data-reveal="heading">Six services. One team for your freight.</h2></div>
        <p data-reveal="copy">From international arrivals to storage, transport and delivery.</p>
      </div>
      <ul className="pf-what-cards" data-reveal-cards>
        {featuredServices.map((service, index) => {
          const [category, ...points] = railDetails[index];
          const open = active === index;
          return <li key={service.slug} className={'pf-what-card' + (open ? ' is-active' : '')} onPointerEnter={hover(index)}>
            <Photo className="pf-what-photo" src={servicePhoto(service)} />
            <button type="button" className="pf-what-toggle" aria-expanded={open} aria-controls={'pf-what-' + service.slug} onClick={() => setActive(index)} onFocus={() => setActive(index)}>
              <span className="pf-what-index">{String(index + 1).padStart(2, '0')}</span><span className="pf-what-name">{service.shortTitle}</span>
            </button>
            <div className="pf-what-body" id={'pf-what-' + service.slug} inert={!open || undefined}>
              <span className="pf-what-category">{category}</span>
              <h3>{service.title}</h3>
              <ul>{points.map(point => <li key={point}>{point}</li>)}</ul>
              <Action href={servicePath(base, service)} tone="white" aria-label={'Explore ' + service.title}>Explore <ArrowRight size={15} aria-hidden="true" /></Action>
            </div>
          </li>;
        })}
      </ul>
    </div>
  </section>;
}

const barcode = [3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3];
const fbaFlow = [
  ['container', 'Unload', 'Container unloading and carton sorting'],
  ['document', 'Label', 'FNSKU barcoding and quality checks'],
  ['parcel', 'Palletise', 'FBA palletising and inbound documentation'],
  ['truck', 'Deliver to FC', 'Delivery slot booking and FC delivery'],
];
function FbaBand({ base }) {
  const fba = services[0];
  return <section className="pf-fba" aria-labelledby="pf-fba-title">
    <div className="pf-wrap">
      <div className="pf-fba-grid">
        <div data-reveal-head>
          <span className="pf-fba-kicker"><AmazonMark size={18} /> Amazon FBA inbound &amp; prep</span>
          <h2 id="pf-fba-title" data-reveal="heading">Container to fulfilment centre. Done right.</h2>
          <p data-reveal="copy">{fba.intro}</p>
          <div className="pf-actions" data-reveal="copy">
            <Action href={servicePath(base, fba)} tone="white">Amazon FBA prep <ArrowRight size={15} aria-hidden="true" /></Action>
            <Action href="#quote" tone="ghost" onClick={event => { if (scrollToSection('quote')) event.preventDefault(); }}>Request a quote</Action>
          </div>
        </div>
        <ul className="pf-fba-points" data-reveal-cards>
          <li>
            <div className="pf-fba-graphic pf-fba-containers" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <span key={i} data-grow="bar" style={{ height: 28 + i * 8 + '%' }} />)}</div>
            <strong className="pf-fba-number">~<Count value={50} suffix="" /></strong>
            <span>containers a month for Amazon-related operations</span>
          </li>
          <li>
            <div className="pf-fba-graphic pf-fba-ring" aria-hidden="true">
              <svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" pathLength="100" />
                <circle className="is-value" cx="22" cy="22" r="18" pathLength="100" strokeDasharray="100" strokeDashoffset="30" data-grow="ring" data-final="30" /></svg>
              <b>55k</b>
            </div>
            <strong className="pf-fba-number"><Count value={55000} suffix="" /></strong>
            <span>cartons processed monthly</span>
          </li>
          <li>
            <div className="pf-fba-graphic pf-fba-states">{['NSW', 'VIC', 'QLD'].map(state => <span key={state} data-grow="segment"><Check size={12} weight="bold" aria-hidden="true" />{state}</span>)}</div>
            <strong className="pf-fba-number is-text">Approved carrier</strong>
            <span>Small-parcel deliveries into Amazon fulfilment centres</span>
          </li>
          <li>
            <div className="pf-fba-graphic pf-fba-barcode" aria-hidden="true">{barcode.map((width, i) => <span key={i} data-grow="segment" style={{ flexGrow: width }} />)}</div>
            <strong className="pf-fba-number is-text">FNSKU</strong>
            <span>Labelling, palletising and delivery-slot booking</span>
          </li>
        </ul>
      </div>
      <ol className="pf-fba-flow" data-reveal-cards aria-label="How FBA inbound works">
        {fbaFlow.map(([icon, title, text], index) => <li key={title}>
          <span className="pf-fba-flow-icon"><LineIcon name={icon} size={22} /></span>
          <div><strong><small>0{index + 1}</small> {title}</strong><p>{text}</p></div>
          {index < fbaFlow.length - 1 && <span className="pf-about2-arrow is-light" data-grow="arrow" aria-hidden="true" />}
        </li>)}
      </ol>
    </div>
  </section>;
}

const networkSteps = [
  ['Pickup in China', 'Origin', 'Partners collect and consolidate at the factory or warehouse.'],
  ['Sea or air', 'In transit', 'FCL, LCL or air freight into Australia.'],
  ['Customs clearance', 'On arrival', 'We coordinate entries, duties and paperwork with clearance partners.'],
  ['Phoenix depot', 'Sydney · Melbourne', 'Freight is unpacked, checked and stored or cross-docked.'],
  ['Delivered', 'Your door or Amazon FC', 'Freight moves to your destination, with signed proof of delivery.'],
];

const networkLanes = [['sea', 'Sea freight'], ['air', 'Air freight']];
const networkFacts = [
  ['sea', 'Sea freight', '12–18 days', 'FCL and LCL, indicative'],
  ['air', 'Air freight', '1–3 days', 'Time-critical cargo, indicative'],
  ['depot', 'Customs clearance', 'In-house', 'Entries, duties and paperwork'],
  ['dark', 'Delivery network', '6 states', 'NSW, VIC, QLD, SA, WA, NT'],
];

// [city, type, x, y, side]. Each label sits beside its own dot, on the side away from the lanes.
const networkCities = [
  ['Shanghai', 'Origin port', 188.8, 42.1, 'above-right'],
  ['Ningbo', 'Origin port', 189.8, 61.7, 'above-left'],
  ['Shenzhen', 'Origin port', 97.1, 163.2, 'above'],
  ['Darwin', 'Delivery network', 304.7, 606.4, 'left'],
  ['Brisbane', 'Delivery network', 579.2, 805.3, 'right'],
  ['Perth', 'Delivery network', 119.4, 869.4, 'right'],
  ['Adelaide', 'Delivery network', 400.7, 913.7, 'below-left'],
  ['Sydney', 'Phoenix depot', 556.7, 897.8, 'below-right'],
  ['Melbourne', 'Phoenix depot', 479.4, 958.1, 'below-right'],
];
const cityStage = type => type === 'Origin port' ? 'origin' : type === 'Phoenix depot' ? 'depot' : 'city';

function HomeNetwork() {
  const map = useRef(null);

  useEffect(() => {
    const figure = map.current;
    if (!('IntersectionObserver' in window)) {
      figure.dataset.inView = true;
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      figure.dataset.inView = entry.isIntersecting;
    });
    observer.observe(figure);
    return () => observer.disconnect();
  }, []);

  return <section className="pf-section pf-home-network" aria-labelledby="home-network-title">
    <div className="pf-wrap pf-home-network-grid">
      <div className="pf-home-network-copy">
        <div data-reveal-head>
          <HomeLabel>Network</HomeLabel>
          <h2 id="home-network-title" data-reveal="heading">China to your door.</h2>
          <p data-reveal="copy">Our partners in China handle pickup and consolidation. From customs coordination to final delivery, our team keeps your freight moving through our Australian network.</p>
        </div>
        <ul className="pf-home-network-facts" data-reveal-cards>
          {networkFacts.map(([kind, label, value, note]) => <li key={label}>
            <span className="pf-home-network-key" data-kind={kind}>{label}</span>
            <strong>{value}</strong>
            <span>{note}</span>
          </li>)}
        </ul>
        <ol className="pf-home-network-steps" data-reveal-cards>
          {networkSteps.map(([title, stage, description], index) => <li key={title}>
            <span className="pf-step-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <div><strong>{title}</strong> <span>{stage}</span><p>{description}</p></div>
          </li>)}
        </ol>
        <p className="pf-home-network-note">Transit times vary by route and service. Your quote confirms timing.</p>
      </div>
      <figure className="pf-home-map" ref={map} data-in-view="false" data-map-sequence data-reveal>
        <figcaption>
          <ul aria-label="Map legend">
            {[['sea', 'Sea freight'], ['air', 'Air freight'], ['depot', 'Phoenix depots'], ['city', 'Ports and cities']].map(([id, label]) =>
              <li className="pf-home-network-key" data-kind={id} key={id}>{label}</li>)}
          </ul>
        </figcaption>
        <div className="pf-home-map-art" id="home-network-routes">
          <Photo src={prototypeImage('figma-sync/home-network-open.svg')} width="690" height="1040" />
          <svg viewBox="0 0 690 1040" aria-hidden="true">
            <g className="pf-home-map-road" data-muted="false">
              {networkRoutes.road.map(path => <path d={path} key={path} data-draw />)}
            </g>
            {networkLanes.map(([id]) => <g key={id} className={'pf-home-map-' + id} data-muted="false">
              {networkRoutes[id].map(path => <path d={path} key={path} data-draw={id === 'sea' || undefined} />)}
              {id === 'sea' && networkRoutes.sea.map((path, index) => <path className="pf-home-map-current" d={path} pathLength="100" key={'flow-' + index} />)}
            </g>)}
            {networkCities.map(([city, type, x, y]) => {
              const depot = type === 'Phoenix depot';
              return <g key={city} className={depot ? 'pf-home-map-depot' : 'pf-home-map-pin'} data-stage={cityStage(type)}>
                {depot && <circle cx={x} cy={y} r="13" />}
                <circle cx={x} cy={y} r={depot ? 7 : 4.2} />
              </g>;
            })}
          </svg>
          <ul className="pf-home-map-labels" aria-label="Ports, depots and delivery cities">
            {networkCities.map(([city, type, x, y, side]) => <li key={city} data-depot={type === 'Phoenix depot'} data-stage={cityStage(type)} data-side={side} style={{ left: x / 6.9 + '%', top: y / 10.4 + '%' }}>
              <span><strong>{city}</strong><small>{type}</small></span>
            </li>)}
          </ul>
        </div>
      </figure>
    </div>
  </section>;
}

const homeMilestones = [
  ['Before 2021', 'Phoenix International Cargo', 'The foundations in China–Australia cargo.'],
  ['2021', 'Phoenix Global Logistics', 'Phoenix carried that experience into a new operation.'],
  ['Today', 'Sydney and Melbourne', 'Two Australian bases, with freight connections nationwide.'],
];

function HomeStory({ base }) {
  const video = useRef(null);
  const [playing, setPlaying] = useState(false);
  function play() {
    const player = video.current;
    setPlaying(true);
    player.play().catch(() => setPlaying(false));
    player.focus({ preventScroll: true });
  }
  return <section id="our-story" className="pf-section pf-home-story" aria-labelledby="pf-story-title">
    <div className="pf-wrap">
      <div className="pf-split-heading" data-reveal-head>
        <div><HomeLabel>Our story</HomeLabel><h2 id="pf-story-title" data-reveal="heading">Built by a family.</h2></div>
        <p data-reveal="copy">How Phoenix grew from international cargo into an Australian logistics operation, and what it means to have one team across each handover.</p>
      </div>
      <figure className="pf-story-player" data-reveal data-playing={playing || undefined}>
        <div className="pf-story-frame">
          <video ref={video} playsInline preload="none" controls={playing} poster={designImage('team-warehouse')} onEnded={() => setPlaying(false)} aria-label="The Phoenix story">
            <source media="(max-width: 767px) and (orientation: portrait)" src="/option2/media/cine-m.mp4" type="video/mp4" />
            <source src="/option2/media/cine-540.mp4" type="video/mp4" />
          </video>
          {!playing && <button type="button" className="pf-story-play" onClick={play} aria-label="Play the Phoenix story video">
            <span><Play size={26} weight="fill" aria-hidden="true" /></span>
          </button>}
        </div>
        <figcaption>
          <Quotes size={26} weight="fill" aria-hidden="true" />
          <blockquote>Experience carried forward into a new chapter.</blockquote>
          <span>Phoenix Global Logistics · Sydney and Melbourne</span>
        </figcaption>
      </figure>
      <ol className="pf-home-milestones" data-reveal-cards>{homeMilestones.map(([date, title, description]) => <li key={date}><small>{date}</small><strong>{title}</strong><p>{description}</p></li>)}</ol>
      <Action href={base + '/about'} tone="white">Read our story <ArrowRight size={16} aria-hidden="true" /></Action>
    </div>
  </section>;
}

const galleryPhotos = [
  ['Wetherill Park depot', 'Sydney head depot', designImage('about-values')],
  ['Warehouse floor', 'Freight receiving and storage', designImage('about-warehouse')],
  ['Dispatch', 'Loading freight for its next leg', designImage('why-depot-in')],
  ['On the ground', 'The team checking incoming freight', designImage('about-operations')],
  ['Phoenix fleet', 'Metro and interstate transport', prototypeImage('service-banners/road-freight-and-transport.webp')],
];
function HomeGallery() {
  return <section className="pf-section pf-home-gallery" aria-labelledby="pf-gallery-title">
    <div className="pf-wrap">
      <div className="pf-split-heading" data-reveal-head>
        <div><HomeLabel>Inside Phoenix</HomeLabel><h2 id="pf-gallery-title" data-reveal="heading">The people behind your freight.</h2></div>
        <p data-reveal="copy">A closer look at the depots, fleet and teams moving your freight.</p>
      </div>
      <div className="pf-home-gallery-grid" data-reveal-cards>{galleryPhotos.map(([title, description, src]) =>
        <figure key={title}><Photo src={src} /><figcaption><strong>{title}</strong><p>{description}</p></figcaption></figure>
      )}</div>
    </div>
  </section>;
}

function HomeFaq() {
  return <section className="pf-section pf-home-faq" aria-labelledby="pf-faq-title">
    <div className="pf-wrap pf-home-faq-grid">
      <div data-reveal-head><HomeLabel>FAQ</HomeLabel><h2 id="pf-faq-title" data-reveal="heading">Questions, answered.</h2><p data-reveal="copy">A few things to know before you book or request a quote.</p></div>
      <div className="pf-faq-list" data-reveal-cards>{[faqs[3], ...faqs.slice(0, 3)].map(({ question, answer }, index) =>
        <details key={question} open={index === 0 || undefined}><summary>{question}<CaretDown size={17} aria-hidden="true" /></summary><p>{answer}</p></details>
      )}</div>
    </div>
  </section>;
}

function HomeQuote() {
  return <section className="pf-section pf-home-quote" aria-labelledby="pf-quote-title">
    <div className="pf-wrap">
      <div className="pf-quote-split" data-reveal>
        <div className="pf-quote-intro">
          <Photo className="pf-cover" src={designImage('why-hero')} alt="" />
          <div data-reveal-head>
            <h2 id="pf-quote-title" data-reveal="heading">Let’s plan your next shipment.</h2>
            <p data-reveal="copy">Tell us what you’re moving and where it needs to go. Our team will follow up with the next steps.</p>
          </div>
          <div className="pf-quote-contact">
            <div>
              <strong>Email operations</strong>
              <a href={'mailto:' + transportEmail}>{transportEmail}</a>
              <p>Office hours <span>{company.officeHours}</span></p>
            </div>
            <figure><Photo src={qr} alt="Phoenix WeChat QR code" width="72" height="72" /><figcaption>WeChat</figcaption></figure>
          </div>
        </div>
        <QuoteForm compact />
      </div>
    </div>
  </section>;
}

function Home({ base }) {
  return <>
    <HomeHero base={base} />
    <TrustBar />
    <HomeAbout base={base} />
    <HomeServices base={base} />
    <FbaBand base={base} />
    <HomeNetwork />
    <HomeStory base={base} />
    <HomeGallery />
    <Industries />
    <HomeFaq />
    <HomeQuote />
  </>;
}

function industryPhoto(name, alt) {
  const small = designImage('industry-' + name + '-600');
  const large = designImage('industry-' + name + '-960');
  return {
    src: small, alt,
    srcSet: `${small} 600w, ${large} 960w`,
    sizes: '(max-width: 860px) 89vw, (max-width: 1440px) 30vw, 432px',
  };
}

const industries = [
  ['E-Commerce & Fulfilment', 'Inbound, pick and pack, and Amazon FBA prep for online sellers.',
    industryPhoto('fulfilment', 'Phoenix team members checking cartons on warehouse shelves')],
  ['Retail & Wholesale', 'Pallet storage, replenishment and distribution into retail networks.',
    industryPhoto('retail', 'Phoenix team member beside wrapped pallets and a forklift at the loading dock')],
  ['FMCG & Consumer Goods', 'Warehouse handling and distribution for fast-moving inventory.',
    industryPhoto('fmcg', 'Warehouse team member beside rows of palletised cartons')],
  ['Solar & Renewable Energy', 'Transport and handling for renewable energy products and equipment.',
    { src: photos.sectors['Solar & renewable technology'], alt: 'Aerial view of industrial rooftops and loading bays' }],
  ['Industrial & Manufacturing', 'Inbound coordination and road freight for industrial inventory.',
    industryPhoto('industrial', 'Phoenix team members handling freight beside a shipping container')],
];

function Industries() {
  const [active, setActive] = useState(0);
  return <section className="pf-section pf-wrap pf-industries" aria-labelledby="pf-industries-title">
    <div data-reveal-head>
      <HomeLabel>Industries we serve</HomeLabel>
      <h2 id="pf-industries-title" data-reveal="heading">The Logistics Behind<br className="pf-desktop-break" /> Australian Business.</h2>
      <p data-reveal="copy">Operational experience across e-commerce, retail, FMCG, renewable energy and industrial freight.</p>
    </div>
    <div className="pf-industry-grid">
      <div className="pf-industry-list" aria-label="Industries" data-reveal-cards>
        {industries.map(([title], index) => <button type="button" aria-pressed={active === index} key={title} onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} onClick={() => setActive(index)}>
          <ArrowRight aria-hidden="true" size={23} />{title}
        </button>)}
      </div>
      <figure key={active} className="pf-industry-photo" data-reveal>
        <Photo {...industries[active][2]} />
        <figcaption>{industries[active][1]}</figcaption>
      </figure>
    </div>
  </section>;
}

function CompanyOverview({ base, photo = designImage('home-intro'), alignStats = false }) {
  return <section className={'pf-section pf-wrap pf-home-about' + (alignStats ? ' pf-home-about-aligned' : '')}>
      <div className="pf-home-about-side">
        <div><Photo src={photo} alt="Phoenix freight operations" /><h2>About Phoenix</h2></div>
        <Carrier />
      </div>
      <div>
        <div className="pf-home-intro"><p>Experience carried forward into a new chapter. {history.join(' ')}</p><Action href={base + '/about'} tone="outline">About Us</Action></div>
        <Statistics />
      </div>
    </section>;
}

function RelatedServices({ base, service }) {
  const related = services.filter(item => item !== service).slice(0, 3);
  const [active, setActive] = useState(0);
  return <section className="pf-section pf-related">
    <div className="pf-wrap">
      <div className="pf-split-heading"><h2>Connected logistics<br className="pf-desktop-break" /> services</h2><div><p>Support for the next stage of your shipment.</p><Action tone="outline" href={base + '/#services'}>Explore our services <ArrowUpRight size={16} aria-hidden="true" /></Action></div></div>
      <div className="pf-related-cards" onMouseLeave={() => setActive(0)}>
        {related.map((item, index) => <a key={item.slug} className={active === index ? 'is-active' : ''} href={servicePath(base, item)} aria-label={item.title} onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)}>
          <Photo src={serviceCard(item)} /><span>{item.title}</span>
        </a>)}
      </div>
    </div>
  </section>;
}

function ServicePage({ base, service }) {
  const amazon = service === services[0];
  const includes = amazon ? [service.includes[1], service.includes[0], ...service.includes.slice(2)] : service.includes;
  const details = amazon ? ['amazon-approved', 'amazon-volume', 'amazon-compliance'].map(designImage) : photos.serviceDetails[service.slug];
  return <>
    <Hero kind="pf-service-hero" title={service.title} text={service.intro} serviceSlug={service.slug}>
      <ul className="pf-tags">{(amazon ? ['Receiving', 'Processing', 'FBA delivery'] : service.tags).map(tag => <li key={tag}>{tag}</li>)}</ul>
    </Hero>
    <section className="pf-section pf-wrap pf-included">
      <div><h2>What’s included</h2><p>{service.audience}</p><small><Check aria-hidden="true" size={15} /> Handled in-house, every shipment</small></div>
      <ul>{includes.map(item => <li key={item}><span><Check size={15} weight="bold" aria-hidden="true" /></span>{item}</li>)}</ul>
    </section>
    <section className="pf-section pf-service-proof" aria-label="Phoenix logistics in numbers"><div className="pf-wrap"><Statistics numbered /></div></section>
    <section className="pf-section pf-wrap pf-work">
      <div className="pf-split-heading"><h2>How we work</h2><p>Sydney and Melbourne depots, Australian linehaul and established China supply-chain connections.</p></div>
      <div className="pf-work-layout">
        <div className="pf-work-stack" aria-hidden="true">
          {details.map(src => <Photo key={src} src={src} />)}
        </div>
        <div className="pf-work-steps">
          {service.details.map(({ title, text }, index) => <article key={title}>
            <Photo className="pf-work-photo" src={details[index]} />
            <div className="pf-work-copy"><h3>{title}</h3><p>{text}</p></div>
          </article>)}
        </div>
      </div>
    </section>
    <RelatedServices base={base} service={service} />
    <QuoteCta base={base} />
  </>;
}

const stages = [
  ['Depot-In', 'Freight received and scanned into the depot.'],
  ['Sorting', 'Goods checked, sorted and allocated for their next move.'],
  ['Out for Delivery', 'Scanned out at the depot and loaded with a driver for delivery.'],
  ['Signed POD', 'Delivery signature recorded as proof of delivery.'],
];

function TrackingWidget() {
  const configured = import.meta.env.VITE_TRANSVIRTUAL_TRACKING_EMBED_URL;
  let embed;
  if (configured) {
    try {
      const url = new URL(configured);
      if (url.protocol === 'https:' && /^([a-z0-9-]+\.)*transvirtual\.(com|com\.au)$/i.test(url.hostname)) embed = url.href;
    } catch {
      // Invalid configuration falls back to the booking confirmation instructions.
    }
  }
  return <div className="pf-tracking-widget">
    {embed ? <>
      <iframe src={embed} title="Track your shipment with Transvirtual" />
      <p>Powered by Transvirtual</p>
    </> : <>
      <strong>Transvirtual tracking widget</strong>
      <p>Use the tracking link on your booking confirmation.</p>
    </>}
  </div>;
}

function Tracking({ base }) {
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [automatic, setAutomatic] = useState(0);
  const route = useRef(null);
  const active = hovered ?? selected;
  const stop = active ?? automatic;

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    if (typeof IntersectionObserver !== 'function' || active !== null) return;
    let visible = false;
    let timer;
    function schedule() {
      clearInterval(timer);
      if (visible && !preference.matches && !document.hidden) {
        timer = setInterval(() => setAutomatic(stage => (stage + 1) % stages.length), 2200);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }, { threshold: .4 });
    observer.observe(route.current);
    preference.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', schedule);
    return () => {
      observer.disconnect();
      clearInterval(timer);
      preference.removeEventListener('change', schedule);
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [active]);

  return <>
    <Hero title="Track your shipment" text="Use your Transvirtual consignment number or the tracking link issued with your booking confirmation." image={prototypeImage('13ef57acee602a4df33245a6d724ff0a76d7e919.webp')}>
      <TrackingWidget />
    </Hero>
    <section className="pf-section pf-wrap pf-tracking">
      <h2>From Depot to Delivery</h2>
      <p>Sydney and Melbourne depots, Australian linehaul and established China supply-chain connections.</p>
      <div className="pf-tracker" ref={route} aria-hidden="true">
        <div className="pf-track-road" />
        <div className="pf-track-carriage" style={{ '--stage': stop }}><Photo src={designImage('tracker-truck')} /></div>
      </div>
      <ol className="pf-stages" onMouseLeave={() => setHovered(null)}>
        {stages.map(([title, text], index) => <li key={title}>
          <button type="button" aria-pressed={selected === index} className={active === index ? 'is-active' : ''} onMouseEnter={() => setHovered(index)} onFocus={() => setHovered(index)} onBlur={() => setHovered(null)} onClick={() => setSelected(value => value === index ? null : index)}>
            <span className="pf-stage-number">{index + 1}</span><span className="pf-stage-title">{title}</span><span>{text}</span>
          </button>
        </li>)}
      </ol>
    </section>
    <QuoteCta base={base} support />
  </>;
}

const contactRows = [
  { title: 'Transport enquiries', note: 'FBA, warehousing, road freight and dangerous goods.', email: transportEmail, Icon: Truck },
  { title: 'Import enquiries', note: 'International freight and customs documentation.', email: importEmail, Icon: Globe },
];

function ContactDetails() {
  return <div className="pf-contact-details">
    <h2>Direct to our team.</h2>
    {contactRows.map(({ title, note, email, Icon }) => <article key={title}><Icon size={30} aria-hidden="true" /><div><h3>{title}</h3><p>{note}</p><a href={'mailto:' + email}>{email}</a></div></article>)}
    <article><Clock size={30} aria-hidden="true" /><div><h3>Operational hours</h3><p>Office: {company.officeHours}<br />Warehouse: {company.warehouseHours}</p><small>ABN {company.abn}</small></div></article>
    <article id="depots"><MapPin size={30} aria-hidden="true" /><div><h3>Our depots</h3><dl><dt>Sydney</dt><dd>{company.sydneyAddress}</dd><dt>Melbourne</dt><dd>{company.melbourneAddress}</dd></dl></div></article>
    <div className="pf-contact-qr pf-qr"><Photo src={qr} alt="Phoenix WeChat QR code" width="74" height="74" /><div><h3>Connect on WeChat</h3><p>Scan for cross-border and international shipping enquiries.</p></div></div>
  </div>;
}

const quoteFields = [
  ['name', 'Your name', 'Full name', 'text', 'name'],
  ['company', 'Company', 'Business name', 'text', 'organization'],
  ['country', 'Country', 'E.g. Australia', 'text', 'country-name'],
  ['phone', 'Phone', '+61', 'tel', 'tel'],
  ['email', 'Email', 'So we can send your quote', 'email', 'email'],
];

const serviceOptions = services.map(service => [service.slug, service.title]);
const freightOptions = ['Palletised freight', 'Cartons', 'Container freight', 'Dangerous goods', 'Other'].map(label => [label, label]);

const compactQuoteFields = [
  ['origin', 'Origin', 'Suburb, state or country', 'text'],
  ['destination', 'Destination', 'Suburb, state or country', 'text'],
  ['name', 'Name', 'Full name', 'text', 'name'],
  ['email', 'Email', 'Work email address', 'email', 'email'],
];

// Origin and destination go into their own fields when the form has them, otherwise into the details.
function fillRoute(fields, { origin, destination }) {
  const route = [['origin', 'Origin', origin], ['destination', 'Destination', destination]].filter(([, , value]) => value);
  const notes = [];
  for (const [key, label, value] of route) {
    const field = fields.namedItem(key);
    if (field) field.value = value;
    else notes.push(label + ': ' + value);
  }
  if (notes.length) fields.namedItem('details').value = notes.join('\n');
}

function QuoteForm({ compact = false }) {
  const fieldsToShow = compact ? compactQuoteFields : quoteFields;
  const formRef = useRef(null);
  const [sent, setSent] = useState(false);
  const [serviceSlug, setServiceSlug] = useState('');
  useEffect(() => {
    const fields = formRef.current.elements;
    const query = new URLSearchParams(location.search);
    const slug = query.get('service');
    if (services.some(service => service.slug === slug)) setServiceSlug(slug);
    fillRoute(fields, { origin: query.get('origin'), destination: query.get('destination') });
  }, []);
  useEffect(() => {
    // The hero's quick-quote bar hands its fields over to this form.
    const form = formRef.current;
    function prefill({ detail }) {
      if (services.some(service => service.slug === detail.service)) setServiceSlug(detail.service);
      fillRoute(form.elements, detail);
      const next = Array.from(form.querySelectorAll('input[required]')).find(field => !field.value);
      requestAnimationFrame(() => next?.focus({ preventScroll: true }));
    }
    form.addEventListener('phoenix:prefill', prefill);
    return () => form.removeEventListener('phoenix:prefill', prefill);
  }, []);
  function prepare(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const service = services.find(item => item.slug === data.get('service'));
    if (!service) return;
    const email = service.department === 'import' ? importEmail : transportEmail;
    const subject = 'Freight quote · ' + service.title;
    const body = [...fieldsToShow.map(([key, label]) => label + ': ' + data.get(key)), 'Service: ' + service.title, ...(!compact ? ['Freight type: ' + data.get('freight')] : []), '', data.get('details')].join('\n');
    setSent(true);
    location.href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }
  const serviceField = <div className={'pf-field' + (compact ? ' pf-full' : '')}>
    <label htmlFor="quote-service">Service<span aria-hidden="true">*</span></label>
    <FormSelect id="quote-service" name="service" placeholder="Choose a service" options={serviceOptions} value={serviceSlug} onValueChange={setServiceSlug} required />
  </div>;
  return <form className="pf-quote-form" id="quote" onSubmit={prepare} ref={formRef}>
    <h2>Request a quote</h2><p>{compact ? 'Share the basics so we can help with your shipment.' : 'Share the details below, then send your request using your email app.'}</p>
    <div className="pf-fields">
      {compact && serviceField}
      {fieldsToShow.map(([key, label, placeholder, type, autoComplete]) => <div className="pf-field" key={key}>
        <label htmlFor={'quote-' + key}>{label}<span aria-hidden="true">*</span></label>
        <Input id={'quote-' + key} name={key} type={type} placeholder={placeholder} autoComplete={autoComplete} required />
      </div>)}
      {!compact && serviceField}
      {!compact && <div className="pf-field pf-full">
        <label htmlFor="quote-freight">Freight type<span aria-hidden="true">*</span></label>
        <FormSelect id="quote-freight" name="freight" placeholder="Choose a freight type" options={freightOptions} required />
      </div>}
      <div className="pf-field pf-full">
        <label htmlFor="quote-details">{compact ? 'Freight details' : 'Special requests'}</label>
        <Textarea id="quote-details" name="details" rows={4} placeholder={compact ? 'Include quantities, dimensions and weight if you have them.' : 'Pick-up and delivery locations, timing, dimensions or anything we should know.'} />
      </div>
    </div>
    {compact
      ? <button type="submit" className="pf-action pf-red pf-quote-submit">Request a quote <ArrowRight size={17} aria-hidden="true" /></button>
      : <Action type="submit">Prepare Quote Request</Action>}
    {sent && <p role="status">Send the prepared request from your email app.</p>}
    <small>We use your details to respond to your enquiry. <a href="/privacy">Privacy Policy</a>.</small>
  </form>;
}

function Contact() {
  return <>
    <Hero title="Request a freight quote" text="One-off shipment or regular contract. Connect with the right operational team and start your quote." image={prototypeImage('609ab62862a3dc41c582a4f7cd3be11fff895722.webp')} />
    <section className="pf-section pf-wrap pf-contact"><ContactDetails /><QuoteForm /></section>
  </>;
}

const teams = [
  ['Warehouse', 'Receiving, inspecting, preparing and storing freight.', 'about-warehouse', Warehouse],
  ['Operations', 'Coordinating shipment information, bookings and depot movements.', 'about-operations', Package],
  ['Transport', 'Connecting collections, transport and delivery with our fleet and operator network.', 'about-transport', Truck],
];
const values = [
  ['Our mission', 'Connect international arrivals, warehousing and Australian transport through coordination and careful freight handling.', Crosshair],
  ['How we grow', 'Build long-term relationships, strengthen our Australian operation and keep communication at the center of our service.', Handshake],
  ['Our foundations', 'Teams in Sydney and Melbourne, an owned fleet, contracted operators and established China–Australia trade connections.', Globe],
];

function About({ base }) {
  return <>
    <Hero title="A family business. An established operation." text="Australian-owned logistics with more than 20 years of cargo experience and a hands-on approach to every shipment." image={prototypeImage('09445c1e0faf987225a9c223d03627222f866cd0.webp')} />
    <section className="pf-section pf-history">
      <div className="pf-about-road" aria-hidden="true" />
      <div className="pf-wrap">
      <h2><Words text={"Experience carried forward\ninto a new chapter."} /></h2>
      {history.map(line => <p key={line}>{line}</p>)}
      <figure className="pf-about-truck">
        <div className="pf-about-vehicle">
          <Photo src={designImage('phoenix-curtainsider-closed')} className="pf-about-body" alt="Phoenix curtainsider truck" />
          <TruckLivery />
          <div className="pf-about-cargo"><Photo src={designImage('phoenix-curtainsider-open')} /></div>
        </div>
      </figure>
    </div></section>
    <section className="pf-section pf-wrap pf-teams">
      <div className="pf-split-heading"><h2><Words text="Family-owned. Supported by hands-on teams." /></h2><p>{history[0]}</p></div>
      <div className="pf-team-grid">{teams.map(([title, text, photo, Icon]) => <article key={title}>
        <Icon size={28} aria-hidden="true" /><h3>{title}</h3><p>{text}</p><div className="pf-team-photo"><Photo src={designImage(photo)} /></div>
      </article>)}</div>
    </section>
    <section className="pf-section pf-values"><div className="pf-wrap">
      <p className="pf-eyebrow">Our Values</p>
      <div className="pf-values-heading">
        <h2><Words text="Carrier capability with the care of a family business." /></h2>
        <p>Experience carried forward into a new chapter. {history.join(' ')}</p>
      </div>
      <div className="pf-values-stage">
        <div className="pf-values-photo"><Photo src={designImage('about-values')} alt="Phoenix freight staged outside the Wetherill Park depot" /></div>
        <div className="pf-value-grid">{values.map(([title, text, Icon]) => <article key={title}>
          <Icon size={28} aria-hidden="true" /><h3>{title}</h3><p>{text}</p>
        </article>)}</div>
        <div className="pf-values-depot"><strong>Wetherill Park, Sydney</strong><p>Head depot · Warehouse {company.warehouseHours}</p></div>
      </div>
    </div></section>
    <QuoteCta base={base} compact />
  </>;
}

const processPhotos = ['why-office-intake', 'why-depot-in', 'why-wrap', 'why-depot-out', 'why-signed'].map(designImage);
const processTitles = ['Office Intake', 'Depot In Scan', 'Wrap & Prepare', 'Depot Out Scan', 'Signed Proof Of Delivery'];

function FreightProcess() {
  const [opened, setOpened] = useState(null);
  return <section className="pf-wrap pf-section pf-why-process" aria-labelledby="why-process">
    <div className="pf-split-heading">
      <h2 id="why-process">From office intake to<br className="pf-desktop-break" /> signed delivery.</h2>
      <p>Depot scans, the Phoenix Red Table check and automated wrapping help identify preparation issues and protect freight before dispatch.</p>
    </div>
    <ol className="pf-process-steps">
      {qualitySteps.map((step, index) => <li key={step.title}>
        <button type="button" className="pf-process-step" aria-expanded={opened === index} aria-controls={'pf-process-photo-' + index}
          onClick={event => {
            if (event.detail === 0 || !matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine)').matches) {
              setOpened(current => current === index ? null : index);
            }
          }} onKeyDown={event => { if (event.key === 'Escape') setOpened(null); }}>
          <span className="pf-process-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          <span className="pf-process-copy"><strong>{processTitles[index]}</strong><span>{step.text}</span></span>
        </button>
        <div className="pf-process-photo" id={'pf-process-photo-' + index} aria-hidden="true">
          <Photo src={processPhotos[index]} />
        </div>
      </li>)}
    </ol>
  </section>;
}

function DirectSupport({ base }) {
  const operations = [
    [EnvelopeSimple, 'Email Operations', transportEmail, 'mailto:' + transportEmail],
    [Phone, 'Request a Callback', 'Send your phone number and shipment reference.', quotePath(base)],
    [MapPin, 'Visit a Depot', 'Wetherill Park, NSW and Truganina, VIC.', base + '/contact#depots'],
    [ChatCircle, 'Scan to Connect', 'WeChat for local and cross-border enquiries.', qr],
  ];
  return <section className="pf-why-support pf-section">
    <div className="pf-wrap">
      <div className="pf-why-support-top">
        <div>
          <h2>Tracking and direct<br className="pf-desktop-break" /> support.</h2>
          <p>Scans recorded as freight moves feed the shipment updates available in Transvirtual. Check your consignment online, or speak with our operations team for help with the details.</p>
        </div>
        <div className="pf-why-tracking">
          <TrackingWidget />
          <div className="pf-why-client">
            <div><h3>Already a client?</h3><p>Access your Transvirtual account.</p></div>
            <Action tone="outline" href={company.clientLogin}>Log in to Transvirtual</Action>
          </div>
        </div>
      </div>
      <h2 className="pf-why-operations-title">Contact operations directly.</h2>
      <ul className="pf-why-operations">{operations.map(([Icon, title, description, href]) =>
        <li key={title}><a href={href} className="pf-why-operation" target={href === qr ? '_blank' : undefined} rel={href === qr ? 'noopener' : undefined}>
          <span className="pf-why-operation-top">
            <span className="pf-why-operation-icon"><Icon size={23} aria-hidden="true" /></span>
            {href === qr && <Photo src={qr} alt="Phoenix WeChat QR code" width="112" height="112" />}
          </span>
          <span className="pf-why-operation-copy"><strong>{title}</strong><span>{description}</span></span>
        </a></li>
      )}</ul>
    </div>
  </section>;
}

function WhyPhoenix({ base }) {
  return <>
    <Hero kind="pf-why-hero" image={designImage('why-hero')} title="Good freight handling starts before dispatch." text="Our fleet, operator network and depot processes help keep freight moving from receiving through to delivery.">
      <div className="pf-why-credential"><AmazonMark size={32} /><div><strong>Amazon Partner Carrier</strong><span>Small-parcel deliveries · NSW, QLD &amp; VIC</span></div></div>
    </Hero>
    <CompanyOverview base={base} photo={designImage('why-about')} />
    <FreightProcess />
    <DirectSupport base={base} />
    <QuoteCta base={base} compact />
  </>;
}

function LegalSection({ id, title, children }) {
  return <section className="pf-legal-row" aria-labelledby={id}>
    <h2 id={id}>{title}</h2>
    <div>{children}</div>
  </section>;
}

function Privacy() {
  return <>
    <Hero label="Website privacy" title="Your enquiry details." text="How information is handled by this website." image="/assets/cover-privacy.webp" />
    <div className="pf-section pf-wrap pf-legal">
      <LegalSection id="quote-enquiries" title="Quote enquiries">
        <p>The quote form prepares an email on your device. The website does not submit your form details to a server. Your enquiry reaches Phoenix when you send the prepared email using your email provider.</p>
      </LegalSection>
      <LegalSection id="shipment-support" title="Shipment support">
        <p>Consignment references entered into the tracking form appear in the page address and in a prepared email if you choose to request a tracking link. Enter only the shipment reference, not passwords or other account credentials.</p>
      </LegalSection>
      <LegalSection id="your-browser" title="Your browser">
        <p>This website does not use advertising analytics or non-essential cookies. Fonts and website imagery are served with the website. Your hosting and email providers may process technical information as part of delivering their services.</p>
      </LegalSection>
      <LegalSection id="privacy-contact" title="Contact Phoenix">
        <p>For questions about information you provide to our team, contact <a href={'mailto:' + transportEmail}>{transportEmail}</a>.</p>
      </LegalSection>
    </div>
  </>;
}

function Terms() {
  return <>
    <Hero label="Terms of Carriage & Conditions" title="Terms for your shipment." text="Request the current Phoenix Global Logistics terms of carriage and service conditions before booking." image="/assets/cover-terms.webp" />
    <div className="pf-section pf-wrap pf-legal">
      <LegalSection id="request-terms" title="Request the current terms">
        <p>Contact the relevant operational team for the terms and conditions that apply to your freight service.</p>
        <div className="pf-actions">
          <Action tone="outline" href={`mailto:${transportEmail}?subject=Terms%20of%20carriage%20request`}>Transport terms <ArrowUpRight size={15} aria-hidden="true" /></Action>
          <Action tone="outline" href={`mailto:${importEmail}?subject=Service%20conditions%20request`}>Import service conditions <ArrowUpRight size={15} aria-hidden="true" /></Action>
        </div>
      </LegalSection>
    </div>
  </>;
}

function NotFound({ base }) {
  return <section className="pf-section pf-not-found">
    <div className="pf-wrap">
      <span className="pf-hero-label">404</span>
      <h1>Page not found.</h1>
      <p>Explore Phoenix services or return to the homepage.</p>
      <div className="pf-actions">
        <Action href={base + '/'}><ArrowLeft size={16} aria-hidden="true" /> Back to home</Action>
        <Action tone="outline" href={base + '/#services'}>Explore services <ArrowRight size={16} aria-hidden="true" /></Action>
      </div>
    </div>
  </section>;
}

export function FigmaPages({ route, base = '' }) {
  const pages = { home: Home, services: ServicePage, tracking: Tracking, contact: Contact, about: About, why: WhyPhoenix, privacy: Privacy, terms: Terms, 'not-found': NotFound };
  const Page = pages[route.page];
  const root = useRef(null);
  useEffect(() => {
    const site = root.current;
    let active = true;
    let dispose;
    import('./figma-motion').then(({ setupFigmaMotion }) => {
      if (active) dispose = setupFigmaMotion(site, route.page);
    }).catch(error => {
      // The page remains usable when the animation bundle cannot load.
      console.warn('Phoenix motion unavailable', error);
    });
    return () => {
      active = false;
      dispose?.();
    };
  }, []);
  return <div className="pf-site" ref={root}>
    <a className="pf-skip" href="#pf-content">Skip to content</a>
    <Header base={base} route={route} />
    <main id="pf-content"><Page base={base} service={route.service} /></main>
    <Footer base={base} wordmark={route.page === 'home'} />
  </div>;
}
