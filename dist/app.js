'use strict';
document.documentElement.classList.add('js');
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const header = $('.header');
const menu = $('#navigation');
const menuToggle = $('#menu-toggle');
let menuOpen = false;

function setMenu(open) {
  menuOpen = open;
  menu.classList.toggle('open', open);
  menu.inert = !open;
  header.classList.toggle('menu-open', open);
  document.body.classList.toggle('locked', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  $('#menu-label').textContent = open ? 'CLOSE' : 'MENU';
  if (open) menu.querySelector('a').focus({ preventScroll: true });
  else menuToggle.focus({ preventScroll: true });
}
menuToggle.addEventListener('click', () => setMenu(!menuOpen));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menuOpen) setMenu(false);
  if (e.key === 'Tab' && menuOpen) {
    const links = [...menu.querySelectorAll('a')];
    if (e.shiftKey && document.activeElement === links[0]) { e.preventDefault(); menuToggle.focus(); }
    else if (!e.shiftKey && document.activeElement === links.at(-1)) { e.preventDefault(); menuToggle.focus(); }
    else if (document.activeElement === menuToggle) { e.preventDefault(); (e.shiftKey ? links.at(-1) : links[0]).focus(); }
  }
});
let scrollPending = false;
function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 60);
  scrollPending = false;
}
window.addEventListener('scroll', () => {
  if (!scrollPending) { scrollPending = true; requestAnimationFrame(updateHeader); }
}, { passive: true });
updateHeader();
$$('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
  const id = link.getAttribute('href').slice(1);
  const target = document.getElementById(id);
  if (!target) return;
  event.preventDefault();
  const top = id === 'top' ? 0 : target.getBoundingClientRect().top + window.scrollY - 70;
  history.replaceState(null, '', `#${id}`);
  window.scrollTo({ top, behavior: id === 'top' || motion.matches ? 'instant' : 'smooth' });
}));

const features = [
  ['ONLINE SHOPPING', 'From discovering millets<br>to making them yours.', 'A complete shopping journey with organised collections, detailed product pages, a simple cart and a streamlined checkout. Payment options can be selected to suit Soulfit.', 'lifestyle.webp'],
  ['SHIPPING MECHANISM', 'From your store<br>to their doorstep.', 'A proposed shipping integration with serviceability checks, delivery charges, shipment creation and order tracking. Courier partners, coverage and rates will be confirmed for the production store.', 'hero.webp'],
  ['GST & BILLING', 'Every order.<br>Clearly accounted for.', 'Product tax settings, customer billing details and downloadable invoices, configured around Soulfit’s confirmed GST details and accountant-approved tax rules.', 'lifestyle.webp'],
  ['CONTENT MANAGEMENT', 'Your story.<br>In your hands.', 'An easy content management system to add and edit products, collections, descriptions, images and website content, without needing to change code.', 'hero.webp'],
  ['COUPONS & DISCOUNTS', 'Good reasons<br>to come back.', 'Create coupon codes and product offers with defined validity, usage limits and eligible products. Apply discounts to one product or a selection of any size.', 'lifestyle.webp'],
  ['BASIC SEO', 'Help the right people<br>find your goodness.', 'A recommended SEO foundation: descriptive page titles, meta descriptions, clean URLs, image descriptions, a sitemap and indexable product content. Search performance grows with continued work.', 'hero.webp']
];
let activeFeature = 0;
let featureTimer;
let featureVisible = false;
let featurePaused = false;
function queueFeature() {
  clearTimeout(featureTimer);
  if (featureVisible && !featurePaused && !motion.matches && !document.hidden) {
    featureTimer = setTimeout(() => selectFeature((activeFeature + 1) % features.length), 7000);
  }
}
function selectFeature(index) {
  if (!Number.isInteger(index) || index < 0 || index >= features.length) return;
  activeFeature = index;
  const [kicker, title, description, image] = features[index];
  $('#feature-kicker').textContent = kicker;
  $('#feature-title').innerHTML = title;
  $('#feature-description').textContent = description;
  $('#feature-image').src = `assets/${image}`;
  $('#feature-image').alt = image === 'hero.webp' ? 'Millet collection in glass jars' : 'Millet grains being prepared in a sunlit kitchen';
  $$('.feature-tabs button').forEach((button, i) => {
    button.setAttribute('aria-selected', String(i === index));
    button.tabIndex = i === index ? 0 : -1;
  });
  $('#feature-copy').setAttribute('aria-labelledby', `tab-${index}`);
  if (window.gsap && !motion.matches) {
    gsap.fromTo('#feature-copy', { y: 20, opacity: .3 }, { y: 0, opacity: 1, duration: .7, ease: 'power3.out', overwrite: true });
    gsap.fromTo('#feature-image', { scale: 1.055, opacity: .65 }, { scale: 1, opacity: 1, duration: 1, ease: 'power3.out', overwrite: true });
  }
  queueFeature();
}
$('#feature-copy').setAttribute('role', 'tabpanel');
$('#feature-copy').setAttribute('aria-labelledby', 'tab-0');
$$('.feature-tabs button').forEach((button, i) => {
  button.addEventListener('click', () => selectFeature(i));
  button.addEventListener('keydown', e => {
    const next = e.key === 'ArrowDown' ? (i + 1) % features.length : e.key === 'ArrowUp' ? (i + features.length - 1) % features.length : e.key === 'Home' ? 0 : e.key === 'End' ? features.length - 1 : null;
    if (next !== null) { e.preventDefault(); selectFeature(next); $(`#tab-${next}`).focus(); }
  });
});
new IntersectionObserver(([entry]) => { featureVisible = entry.isIntersecting; queueFeature(); }, { threshold: .25 }).observe($('#features'));
$('#features').addEventListener('mouseenter', () => { featurePaused = true; queueFeature(); });
$('#features').addEventListener('mouseleave', () => { featurePaused = false; queueFeature(); });
$('#features').addEventListener('focusin', () => { featurePaused = true; queueFeature(); });
$('#features').addEventListener('focusout', e => { if (!$('#features').contains(e.relatedTarget)) { featurePaused = false; queueFeature(); } });
document.addEventListener('visibilitychange', queueFeature);

const chapters = [
  ['THE SHOPPING EXPERIENCE', 'A complete online store for Soulfit’s millet range. Product discovery, a simple shopping cart, checkout, shipping and GST billing, brought together in one considered experience.'],
  ['THE OPERATIONAL FOUNDATION', 'A dashboard to see your orders. An inventory system to manage your products. A CMS to keep content fresh. Mark any number of products out of stock or apply discounts across your chosen range.'],
  ['THE GROWTH FOUNDATION', 'Coupons and considered discounts to support promotions. A recommended basic SEO setup to help customers find you. A user-friendly experience that feels at home on phones, tablets and desktops.']
];
let activeChapter = 0;
function selectChapter(index) {
  activeChapter = index;
  $('#chapter-label').textContent = `0${index + 1} / 03 — ${chapters[index][0]}`;
  $('#chapter-text').textContent = chapters[index][1];
  $$('.scope-thumbs button').forEach((button, i) => { button.classList.toggle('active', i === index); button.setAttribute('aria-pressed', String(i === index)); });
  if (window.gsap && !motion.matches) gsap.fromTo('#chapter-text', { y: 18, opacity: .2 }, { y: 0, opacity: 1, duration: .6, ease: 'power3.out', overwrite: true });
}
$$('.scope-thumbs button').forEach((button, i) => button.addEventListener('click', () => selectChapter(i)));
$('#next-chapter').addEventListener('click', () => selectChapter((activeChapter + 1) % chapters.length));
$('#print-proposal').addEventListener('click', () => window.print());

const dialog = $('#vision-dialog');
$('#open-film').addEventListener('click', () => { dialog.showModal(); document.body.classList.add('locked'); });
function closeFilm() { dialog.close(); document.body.classList.remove('locked'); }
$('#close-film').addEventListener('click', closeFilm);
$('#film-explore').addEventListener('click', closeFilm);
dialog.addEventListener('close', () => document.body.classList.remove('locked'));
dialog.addEventListener('click', e => { if (e.target === dialog) { const box = dialog.getBoundingClientRect(); if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) closeFilm(); } });

const benefitObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => { if (entry.isIntersecting) $('#benefit-current').textContent = String($$('.benefit').indexOf(entry.target) + 1).padStart(2, '0'); });
}, { rootMargin: '-20% 0px -40% 0px', threshold: 0 });
$$('.benefit').forEach(e => benefitObserver.observe(e));

async function start() {
  if (!window.gsap || !window.ScrollTrigger) {
    $('.intro').remove();
    $('.closing-card').style.transform = 'translate(-50%, -50%)';
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  const heroImage = $('.hero-image');
  const ready = Promise.allSettled([heroImage.decode(), document.fonts.ready]);
  await Promise.race([ready, new Promise(resolve => setTimeout(resolve, 4500))]);
  if (!motion.matches) {
    const count = { value: 0 };
    gsap.timeline({ defaults: { ease: 'power3.inOut' } })
      .to('.intro-track i', { width: '100%', duration: .65 }, 0)
      .to(count, { value: 100, duration: .65, onUpdate: () => { $('#load-count').textContent = `${Math.round(count.value)}%`; } }, 0)
      .to('.intro-center', { opacity: 0, duration: .25 }, .7)
      .to('.intro-top', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, .85)
      .to('.intro-bottom', { yPercent: 100, duration: 1.1, ease: 'expo.inOut' }, .85)
      .from('.hero-image', { scale: 1.15, duration: 1.8, ease: 'power3.out' }, 1)
      .from('.hero-head h1 span', { yPercent: 100, opacity: 0, duration: .9, stagger: .1, ease: 'power4.out' }, 1.3)
      .from('.hero-head .arrow-button,.hero-bottom,.hero-foot', { y: 25, opacity: 0, duration: .7, stagger: .12 }, 1.6)
      .set('.intro', { display: 'none' });
  } else $('.intro').remove();

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    // Reference: next full-screen scene covers the pinned hero.
    gsap.to('.hero-media', { yPercent: -20, ease: 'none', scrollTrigger: { trigger: '.statement', start: 'top bottom', end: 'top top', scrub: true } });
    const statement = gsap.timeline({ scrollTrigger: { trigger: '.statement', start: 'top top', end: '+=100%', pin: true, scrub: .6 } });
    statement.to('.statement-copy.first', { y: -35, opacity: 0, duration: .35 }, .15)
      .fromTo('.statement-copy.second', { y: 35, opacity: 0 }, { y: 0, opacity: 1, duration: .45 }, .4)
      .to('.statement-image', { yPercent: -12, duration: 1, ease: 'none' }, 0);

    $$('.benefit .photo').forEach(photo => {
      gsap.from(photo, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'power3.out', scrollTrigger: { trigger: photo, start: 'top 92%', once: true } });
    });
    gsap.to('.vision-scene>img', { scale: 1.16, ease: 'none', scrollTrigger: { trigger: '.vision-scene', start: 'top bottom', end: 'bottom top', scrub: .6 } });
    $$('.vision-notes article').forEach(article => gsap.from(article, { y: 50, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: article, start: 'top 85%', once: true } }));
    if (innerWidth > 768) ScrollTrigger.create({ trigger: '.features', start: 'top top', end: '+=60%', pin: true });

    gsap.set('.closing-card', { xPercent: -50, yPercent: 110, x: 0, y: 0 });
    const closing = gsap.timeline({ scrollTrigger: { trigger: '.closing', start: 'top top', end: '+=200%', pin: true, scrub: 1, invalidateOnRefresh: true } });
    closing.to('.closing-bg', { scale: 1.13, duration: 1.8, ease: 'none' }, 0)
      .to('.closing-left', { x: () => -innerWidth * .45, scale: .55, duration: 1.2, ease: 'none' }, 0)
      .to('.closing-right', { x: () => innerWidth * .45, scale: .55, duration: 1.2, ease: 'none' }, 0)
      .to('.closing-card', { yPercent: -50, duration: 1.2, ease: 'power1.out' }, .45)
      .to({}, { duration: .5 });
    gsap.fromTo('.footer-image>img', { yPercent: -15, scale: 1.15 }, { yPercent: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.footer-image', start: 'top bottom', end: 'bottom bottom', scrub: 1 } });
  });
  ScrollTrigger.refresh();
}
start().catch(error => { console.error('Motion setup:', error); $('.intro')?.remove(); });
motion.addEventListener('change', queueFeature);
