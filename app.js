// Suche im Auftakt: Die gewählte Frage lässt den Weg im Netz aufleuchten und zeigt den Fund.
document.documentElement.classList.add('js');

const hirn = document.querySelector('.hirn');
const knoepfe = document.querySelectorAll('.fragen button');

knoepfe.forEach((knopf) => {
  knopf.addEventListener('click', () => {
    hirn.dataset.aktiv = knopf.dataset.treffer;
    knoepfe.forEach((k) => k.setAttribute('aria-pressed', String(k === knopf)));
  });
});
