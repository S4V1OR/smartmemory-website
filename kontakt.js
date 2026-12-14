// Kontaktformular: schickt die Eingaben an die Funktion "contact" (Supabase, Frankfurt).
const ZIEL = 'https://afqlraopvkysqmqzioyv.supabase.co/functions/v1/contact';
const FEHLER = {
  400: 'Bitte prüfe deine E-Mail-Adresse und schreib mindestens zehn Zeichen.',
  429: 'Gerade kamen zu viele Nachrichten an. Versuch es später oder schreib an contact@smartmemory.app.',
};
const SONST = 'Das hat nicht geklappt. Schreib uns bitte an contact@smartmemory.app.';

const formular = document.querySelector('#kontakt');
const meldung = document.querySelector('#meldung');
const knopf = formular.querySelector('button');
formular.hidden = false;

formular.addEventListener('submit', async (ereignis) => {
  ereignis.preventDefault();
  if (!formular.reportValidity()) return;

  knopf.disabled = true;
  meldung.textContent = 'Wird gesendet …';
  try {
    const antwort = await fetch(ZIEL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(formular))),
    });
    if (antwort.ok) {
      formular.reset();
      meldung.textContent = 'Danke, deine Nachricht ist angekommen.';
    } else {
      meldung.textContent = FEHLER[antwort.status] ?? SONST;
    }
  } catch {
    meldung.textContent = SONST;
  }
  knopf.disabled = false;
});
