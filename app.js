// Karteikasten im Auftakt: Die gewählte Frage zieht die passende Karte nach oben.
document.documentElement.classList.add('js');

const knoepfe = document.querySelectorAll('.fragen button');
const karten = document.querySelectorAll('.stapel .karte');
const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)');

function zeige(id) {
  knoepfe.forEach((k) => k.setAttribute('aria-pressed', String(k.dataset.karte === id)));
  karten.forEach((k) => k.classList.toggle('treffer', k.dataset.id === id));
}

knoepfe.forEach((knopf) => {
  knopf.addEventListener('click', () => {
    const id = knopf.dataset.karte;
    if (document.startViewTransition && !ruhig.matches) document.startViewTransition(() => zeige(id));
    else zeige(id);
  });
});
