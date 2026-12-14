// Startseite: Tiefe, Scroll-Ablauf, Fragen und Karten-Ring. Ohne Skript bleibt alles lesbar.
document.documentElement.classList.add('js');

const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const alle = (s) => [...document.querySelectorAll(s)];

// Einblenden
const zeigen = new IntersectionObserver((eintraege) => {
  eintraege.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('da');
    zeigen.unobserve(e.target);
  });
}, { rootMargin: '0px 0px -10% 0px' });
alle('.auf').forEach((el) => zeigen.observe(el));

// Teilen: der Schritt in der Bildschirmmitte bestimmt die Ansicht im Gerät
const ablauf = document.querySelector('.ablauf');
const schritte = alle('.schritte li');
const tiefen = alle('[data-tiefe]');

function beimScrollen() {
  const mitte = window.innerHeight * 0.55;
  let aktiv = schritte[0];
  schritte.forEach((s) => { if (s.getBoundingClientRect().top < mitte) aktiv = s; });
  ablauf.dataset.schritt = aktiv.dataset.s;

  // Ebenen bewegen sich unterschiedlich schnell
  if (ruhig) return;
  tiefen.forEach((el) => {
    const r = el.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    el.style.transform = `translate3d(0, ${r.top * Number(el.dataset.tiefe)}px, 0)`;
  });
}
window.addEventListener('scroll', beimScrollen, { passive: true });
beimScrollen();

// Auftakt: die Bühne neigt sich zum Zeiger
const held = document.querySelector('.held');
const raum = document.querySelector('.raum');
if (!ruhig && window.matchMedia('(hover: hover)').matches) {
  held.addEventListener('pointermove', (e) => {
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;
    raum.style.setProperty('--ry', `${-14 + x * 16}deg`);
    raum.style.setProperty('--rx', `${6 - y * 10}deg`);
  });
}

// Auftakt: treibende Knoten mit Verbindungen
const flaeche = document.querySelector('.staub');
const stift = flaeche.getContext('2d');
let breite = 0;
let hoehe = 0;
let knoten = [];
let sichtbar = true;

function aufbauen() {
  const dichte = window.devicePixelRatio || 1;
  breite = flaeche.clientWidth;
  hoehe = flaeche.clientHeight;
  flaeche.width = breite * dichte;
  flaeche.height = hoehe * dichte;
  stift.setTransform(dichte, 0, 0, dichte, 0, 0);
  knoten = Array.from({ length: Math.min(70, Math.round(breite / 20)) }, () => ({
    x: Math.random() * breite,
    y: Math.random() * hoehe,
    vx: (Math.random() - 0.5) * 0.25,
    vy: (Math.random() - 0.5) * 0.25,
    r: 1.2 + Math.random() * 2.8,
  }));
  malen();
}

function malen() {
  stift.clearRect(0, 0, breite, hoehe);
  knoten.forEach((a, i) => {
    for (let j = i + 1; j < knoten.length; j++) {
      const b = knoten[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d > 130) continue;
      stift.strokeStyle = `rgba(11, 93, 107, ${0.22 * (1 - d / 130)})`;
      stift.beginPath();
      stift.moveTo(a.x, a.y);
      stift.lineTo(b.x, b.y);
      stift.stroke();
    }
    stift.fillStyle = 'rgba(11, 93, 107, 0.35)';
    stift.beginPath();
    stift.arc(a.x, a.y, a.r, 0, Math.PI * 2);
    stift.fill();
  });
}

function treiben() {
  if (sichtbar) {
    knoten.forEach((k) => {
      k.x += k.vx;
      k.y += k.vy;
      if (k.x < 0 || k.x > breite) k.vx *= -1;
      if (k.y < 0 || k.y > hoehe) k.vy *= -1;
    });
    malen();
  }
  requestAnimationFrame(treiben);
}

aufbauen();
let letzteBreite = breite;
window.addEventListener('resize', () => {
  // Nur bei neuer Breite: die Adressleiste am Handy ändert sonst ständig die Höhe
  if (flaeche.clientWidth === letzteBreite) return;
  letzteBreite = flaeche.clientWidth;
  aufbauen();
});
new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; }).observe(flaeche);
if (!ruhig) requestAnimationFrame(treiben);

// Fragen
const gespraech = document.querySelector('.gespraech');
const wahl = alle('.wahl button');
wahl.forEach((knopf) => {
  knopf.addEventListener('click', () => {
    gespraech.dataset.f = knopf.dataset.f;
    wahl.forEach((k) => k.setAttribute('aria-pressed', String(k === knopf)));
  });
});

// Karten-Ring
const karussell = document.querySelector('.karussell');
const karten = alle('.art');
const teil = 360 / karten.length;
let winkel = 0;
let ziel = 0;
let zieht = null;
let ruht = false;
let ringSichtbar = false;

function stellen() {
  const radius = window.innerWidth < 640 ? 230 : 380;
  karten.forEach((karte, i) => {
    const w = winkel + i * teil;
    const vorn = (Math.cos((w * Math.PI) / 180) + 1) / 2; // 1 = ganz vorn
    karte.style.transform = `translateZ(${-radius}px) rotateY(${w}deg) translateZ(${radius}px)`;
    karte.style.opacity = String(0.25 + 0.75 * vorn);
    karte.style.zIndex = String(Math.round(vorn * 100));
  });
}

function drehen() {
  if (ringSichtbar) {
    if (!ruhig && !ruht && zieht === null) ziel -= 0.08;
    winkel += (ziel - winkel) * (ruhig ? 1 : 0.09);
    stellen();
  }
  requestAnimationFrame(drehen);
}

alle('.pfeile button').forEach((knopf) => {
  knopf.addEventListener('click', () => {
    ziel = Math.round(ziel / teil) * teil + Number(knopf.dataset.dreh) * teil;
    ruht = true;
  });
});
karussell.addEventListener('pointerdown', (e) => { zieht = e.clientX; karussell.setPointerCapture(e.pointerId); });
karussell.addEventListener('pointermove', (e) => {
  if (zieht === null) return;
  ziel += (e.clientX - zieht) * 0.35;
  zieht = e.clientX;
});
['pointerup', 'pointercancel'].forEach((n) => karussell.addEventListener(n, () => { zieht = null; }));
karussell.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') ruht = true; });
karussell.addEventListener('pointerleave', () => { ruht = false; });
new IntersectionObserver(([e]) => { ringSichtbar = e.isIntersecting; }).observe(karussell);
window.addEventListener('resize', stellen);
stellen();
requestAnimationFrame(drehen);
