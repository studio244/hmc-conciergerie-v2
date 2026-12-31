/* HMC : interactions de base, puis animations GSAP ScrollTrigger */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const WA = 'https://wa.me/212662130627?text=';

// --- Interactions (fonctionnent sans animation) ---
$$('.file').forEach(f => { const c = f.firstElementChild.cloneNode(true); c.setAttribute('aria-hidden', 'true'); f.append(c); });
$$('.bien, .bien-lien').forEach(a => { a.href = WA + encodeURIComponent(`Bonjour HMC, je souhaite connaître les disponibilités pour ${a.dataset.bien}.`); });

const tete = $('#tete'), menu = $('.menu');
const fermer = () => { tete.classList.remove('ouvert'); menu.setAttribute('aria-expanded', 'false'); };
menu.onclick = () => menu.setAttribute('aria-expanded', tete.classList.toggle('ouvert'));
$$('#nav a').forEach(a => a.addEventListener('click', fermer));
addEventListener('keydown', e => e.key === 'Escape' && fermer());

const video = $('.hero video'), pause = $('.pause');
const etat = () => { pause.setAttribute('aria-label', video.paused ? 'Lire la vidéo' : 'Mettre la vidéo en pause'); $('use', pause).setAttribute('href', video.paused ? '#lire' : '#pause'); };
if (video) {
  video.onplay = video.onpause = etat;
  pause.onclick = () => video.paused ? video.play() : video.pause();
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { video.autoplay = false; video.pause(); }
}

// Barre de réservation
const resa = $('.resa');
if (resa) {
  const { arrivee: a, depart: d } = resa.elements;
  const jour = (base, n) => { const x = base ? new Date(base + 'T12:00') : new Date(); x.setDate(x.getDate() + n); return x.toLocaleDateString('sv'); };
  a.min = jour('', 0); d.min = jour('', 1);
  a.onchange = () => { if (!a.value) return; d.min = jour(a.value, 1); if (d.value && d.value < d.min) d.value = d.min; };
  [a, d].forEach(i => i.addEventListener('click', () => { try { i.showPicker(); } catch { /* saisie au clavier */ } }));
  resa.onsubmit = e => {
    e.preventDefault();
    const f = new FormData(resa), fr = v => v.split('-').reverse().join('/');
    open(WA + encodeURIComponent(`Bonjour HMC, je souhaite réserver un séjour.\nPropriété : ${f.get('bien')}\nArrivée : ${fr(f.get('arrivee'))}\nDépart : ${fr(f.get('depart'))}\nVoyageurs : ${f.get('voyageurs')}`), '_blank', 'noopener');
  };
}

if ($('#contact form')) $('#contact form').onsubmit = e => {
  e.preventDefault();
  const d = new FormData(e.target);
  open(WA + encodeURIComponent(`Bonjour HMC, je souhaite faire estimer mon bien.\nNom : ${d.get('nom')}\nLieu : ${d.get('lieu')}\nType : ${d.get('type')}\nChambres : ${d.get('chambres')}`), '_blank', 'noopener');
};

// Filtre des propriétés
$$('.filtres button').forEach(b => b.onclick = () => {
  $$('.filtres button').forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('.fiche').forEach(f => { f.hidden = b.value && f.dataset.type !== b.value; });
  $('.compte').textContent = $$('.fiche:not([hidden])').length + ($$('.fiche:not([hidden])').length > 1 ? ' propriétés' : ' propriété');
  ScrollTrigger.refresh();
});

// --- Animations ---
gsap.registerPlugin(ScrollTrigger, SplitText);
if (!document.body.classList.contains('page')) ScrollTrigger.create({ start: 80, end: 1e7, toggleClass: { targets: tete, className: 'plein' } });

const mm = gsap.matchMedia();
document.fonts.ready.then(() => {
  mm.add({ ok: '(prefers-reduced-motion:no-preference)', bureau: '(min-width:961px)' }, ({ conditions: { ok, bureau } }) => {
    if (!ok) return;

    const lenis = new Lenis({ lerp: .11, anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    const tic = t => lenis.raf(t * 1000);
    gsap.ticker.add(tic); gsap.ticker.lagSmoothing(0);

    // Le hero est épinglé : « Accueil » et le logo remontent à 0, pas à la position calculée de la section
    const accueil = e => { e.preventDefault(); e.stopPropagation(); lenis.scrollTo(0); };
    $$('a[href="#haut"]').forEach(a => a.addEventListener('click', accueil));

    const dessiner = (cible, vars) => $(cible) && gsap.fromTo(cible, { strokeDasharray: 1, strokeDashoffset: 1, autoAlpha: 0 }, { strokeDashoffset: 0, autoAlpha: 1, ease: 'none', ...vars });

    if (video) {
    // Hero : entrée, puis la vidéo se referme en cadre pendant le défilement
    gsap.from('.hero h1, .hero-txt p, .actions, .resa', { y: 46, opacity: 0, duration: 1.1, stagger: .13, ease: 'power3.out' });
    dessiner('.hero .dessin', { duration: 1, delay: .9, ease: 'power2.inOut' });
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.hero', start: () => $('.hero').offsetHeight > innerHeight + 1 ? 'bottom bottom' : 'top top', end: bureau ? '+=110%' : '+=60%', pin: true, scrub: .6 } })
      .to('.hero-txt', { y: -140, autoAlpha: 0, duration: .4 }, 0)
      .fromTo('.resa', { y: 0, autoAlpha: 1 }, { y: 60, autoAlpha: 0, duration: .3, immediateRender: false }, 0)
      .to('.puces, .pause', { y: 60, autoAlpha: 0, duration: .3 }, 0)
      .to('.voile', { opacity: .62, duration: 1 }, 0)
      .fromTo('.cadre', { clipPath: 'inset(0% 0% 0% 0% round 0px)' }, { clipPath: bureau ? 'inset(13% 9% 7% 9% round 32px)' : 'inset(12% 5% 6% 5% round 24px)', duration: 1 }, 0)
      .fromTo('.cadre video', { scale: 1.18 }, { scale: 1, duration: 1 }, 0)
      .fromTo('.hero-fin', { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: .4 }, .42)
      .to({}, { duration: .12 });
    }

    // Titres : mot à mot
    const titres = $$('.titre').map(t => {
      const s = new SplitText(t, { type: 'words' });
      gsap.from(s.words, { yPercent: 70, opacity: 0, rotate: 5, transformOrigin: '0 100%', duration: .9, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: t, start: 'top 86%' } });
      return s;
    });

    // Trois cartes : un paquet qui s'ouvre en éventail
    if (bureau && $('.carte')) gsap.from('.carte', { xPercent: i => (1 - i) * 104, rotate: i => (i - 1) * 7, y: 90, ease: 'none', scrollTrigger: { trigger: '.cartes3', start: 'top 95%', end: 'top 42%', scrub: .6 } });
    else $$('.carte').forEach(c => gsap.from(c, { y: 60, opacity: 0, duration: .8, scrollTrigger: { trigger: c, start: 'top 88%' } }));

    // Traits dessinés par le défilement
    dessiner('.onde path', { scrollTrigger: { trigger: '.onde', start: 'top 95%', end: 'bottom 45%', scrub: .6 } });

    // Services : flèches et cartes
    if (bureau) $$('.groupe').forEach(g => {
      const [a, b] = $$('.fleche path', g);
      gsap.timeline({ scrollTrigger: { trigger: g, start: 'top 55%', end: 'top 5%', scrub: .6 } })
        .fromTo(a, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', duration: .7 })
        .fromTo(b, { strokeDasharray: 1, strokeDashoffset: 1, autoAlpha: 0 }, { strokeDashoffset: 0, autoAlpha: 1, ease: 'none', duration: .3 });
    });
    $$('.serv, .detail .corps').forEach(c => gsap.from(c, { y: 110, scale: .93, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top 62%', scrub: .5 } }));

    const jouer = (sel, fn) => { const el = $(sel); if (el) fn(gsap.timeline({ defaults: { duration: .55, ease: 'power3.out' }, scrollTrigger: { trigger: el, start: 'top 66%', toggleActions: 'play none none reverse' } })); };
    jouer('.chat', t => t.from('.chat span', { y: 26, scale: .85, opacity: 0, stagger: .32, transformOrigin: i => i === 1 ? '100% 100%' : '0 100%' }));
    jouer('.cles', t => t.from('.cles .boite:first-child', { x: -40, opacity: 0 }).from('.lien-pts', { scaleX: 0, transformOrigin: 'left' }).from('.cles .boite:last-child', { x: 40, opacity: 0 }, '-=.2').from('.cles .ico', { rotate: -70, stagger: .15 }, .2));
    jouer('.pieces', t => t.from('.pieces .boite', { y: 30, opacity: 0, stagger: .1 }).from('.pieces .actif', { outlineColor: 'rgba(239,101,62,0)', scale: .94 }, '-=.1'));
    jouer('.coches', t => t.from('.coches .boite', { x: -34, opacity: 0, stagger: .14 }).from('.coche', { scale: 0, ease: 'back.out(2.4)', stagger: .18 }, .35));
    jouer('.annonce', t => t.from('.annonce .boite', { x: 150, opacity: 0, stagger: .12, duration: .8 }).from('.annonce .boite:first-child img', { scale: .7, opacity: 0 }, .35));
    jouer('.rang', t => t.from('.rang .boite:first-child', { y: 204, duration: 1.1, ease: 'power2.inOut' }, .2).from('.rang .boite:not(:first-child)', { y: -68, duration: .5, stagger: { each: .16, from: 'end' }, ease: 'power2.inOut' }, .3));
    jouer('.cal', t => t.fromTo('.jours div', { '--p': 0 }, { '--p': 1, stagger: .07, duration: .8 }));

    // Étapes : elles se révèlent l'une après l'autre
    const et = $$('.etapes .et'), fl = $$('.etapes .fl svg');
    if (bureau && et[0]) gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.etapes ol', start: 'top 82%', end: 'top 32%', scrub: .6 } })
      .from(et[0], { opacity: 0, y: 50 }).from(fl[0], { clipPath: 'inset(-30% 100% -30% 0%)' }).from(et[1], { opacity: 0, y: 50 }).from(fl[1], { clipPath: 'inset(-30% 100% -30% 0%)' }).from(et[2], { opacity: 0, y: 50 });
    else et.forEach(e => gsap.from(e, { opacity: 0, y: 40, duration: .7, scrollTrigger: { trigger: e, start: 'top 86%' } }));

    // Voyageurs : section épinglée, défilement horizontal
    if (bureau && $('.voy')) {
      const rail = $('.rail'), d = () => rail.scrollWidth - $('.vue').clientWidth;
      gsap.timeline({ defaults: { ease: 'none', duration: 1 }, scrollTrigger: { trigger: '.voy', start: 'top top', end: () => '+=' + d() * 1.15, pin: true, scrub: .6, invalidateOnRefresh: true } })
        .to(rail, { x: () => -d() }, 0).fromTo('.jauge i', { scaleX: .15 }, { scaleX: 1 }, 0).fromTo('.voy .fond', { yPercent: 34 }, { yPercent: 0 }, 0);
    }

    if ($('.visu')) gsap.fromTo('.visu>img', { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.visu', scrub: true } });

    // Propriétés
    dessiner('.dune path', { scrollTrigger: { trigger: '.ex', start: 'top 55%', end: 'bottom 80%', scrub: .6 } });
    $$('.bien').forEach((b, i) => {
      gsap.fromTo($('img', b), { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: b, scrub: true } });
      gsap.from(b, { y: bureau ? 80 + i * 60 : 60, ease: 'none', scrollTrigger: { trigger: b, start: 'top bottom', end: bureau ? 'top 45%' : 'top 70%', scrub: .5 } });
    });

    // Pages intérieures : sommaire suivi, photos en profondeur
    $$('.detail').forEach(d => ScrollTrigger.create({ trigger: d, start: 'top 45%', end: 'bottom 45%', toggleClass: { targets: `.sommaire a[href="#${d.id}"]`, className: 'ici' } }));
    $$('.fiche').forEach(f => gsap.fromTo($('img', f), { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: f, scrub: true } }));
    if ($('.tetiere')) {
      gsap.from('.tetiere p', { y: 30, opacity: 0, duration: .9, delay: .3, ease: 'power3.out' });
      gsap.fromTo('.tetiere img', { yPercent: 60 }, { yPercent: 0, duration: 1.6, ease: 'power3.out' });
    }

    // Le soleil HMC se lève derrière l'équipe
    if ($('.nous')) gsap.fromTo('.astre', { yPercent: 95 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.nous', start: 'top 60%', end: 'bottom 90%', scrub: .6 } });
    if ($('.duo')) gsap.from('.duo figure', { clipPath: 'inset(100% 0% 0% 0% round 14px)', duration: 1.1, stagger: .15, ease: 'power3.inOut', scrollTrigger: { trigger: '.duo', start: 'top 82%' } });
    $$('[data-n]').forEach(n => gsap.from(n, { textContent: 0, snap: { textContent: 1 }, duration: 1.2, ease: 'power1.out', scrollTrigger: { trigger: n, start: 'top 90%' } }));

    if ($('.joindre')) gsap.from('.joindre .bloc', { y: 120, scale: .94, ease: 'none', scrollTrigger: { trigger: '.joindre', start: 'top bottom', end: 'top 55%', scrub: .5 } });
    dessiner('.joindre path', { stagger: .4, scrollTrigger: { trigger: '.joindre', start: 'top 70%', end: 'top 35%', scrub: .6 } });

    // FAQ : photos en profondeur
    if (bureau) $$('.flot img').forEach(i => gsap.fromTo(i, { y: -i.dataset.v * .6 }, { y: +i.dataset.v * .6, ease: 'none', scrollTrigger: { trigger: '.faq', scrub: .8 } }));

    if ($('.trio')) gsap.from('.trio .ph', { clipPath: 'inset(0% 0% 100% 0% round 14px)', duration: 1.1, stagger: .14, ease: 'power3.inOut', scrollTrigger: { trigger: '.trio', start: 'top 80%' } });

    const maj = () => ScrollTrigger.refresh();
    $$('details').forEach(d => d.addEventListener('toggle', maj));

    return () => { titres.forEach(s => s.revert()); gsap.ticker.remove(tic); lenis.destroy(); $$('a[href="#haut"]').forEach(a => a.removeEventListener('click', accueil)); $$('details').forEach(d => d.removeEventListener('toggle', maj)); };
  });
  addEventListener('load', () => ScrollTrigger.refresh());
});
