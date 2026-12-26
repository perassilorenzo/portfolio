// Da dove arriva chi si iscrive: ?da=claude nel link, altrimenti il sito da cui è venuto. Vale per tutta la visita.
const params = new URLSearchParams(location.search);
let from = params.get("da") || "";
try {
  if (!from) from = sessionStorage.getItem("uno09-da") || "";
  if (!from && document.referrer) {
    const host = new URL(document.referrer).hostname;
    if (host !== location.hostname) from = host;
  }
  if (from) sessionStorage.setItem("uno09-da", from);
} catch {}
document.querySelectorAll("input[name=da]").forEach((el) => (el.value = from.slice(0, 40)));

// Invio al servizio delle mail (iscriviti.uno09.it) senza lasciare la pagina. Senza JavaScript i moduli partono nel modo classico.
async function send(form) {
  const reply = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
  if (!reply.ok) throw new Error(reply.status);
}
const FAILED = "Non è partita. Riprova, oppure scrivimi su Instagram: @diario_di_uno_09";

function onSend(form, done) {
  const note = form.querySelector(".mail-note"), button = form.querySelector("button[type=submit]");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    note.textContent = "Un attimo…";
    try {
      await send(form);
      note.textContent = "";
      done(note);
    } catch {
      note.textContent = FAILED;
    }
    button.disabled = false;
  });
}

document.querySelectorAll(".mail form").forEach((form) =>
  onSend(form, (note) => {
    form.querySelectorAll("label, .mail-row").forEach((el) => (el.hidden = true));
    note.textContent = "Fatto, ci sei. Ci sentiamo via mail.";
  })
);

// Sfida: chi si iscrive riceve subito la richiesta da copiare; il browser se lo ricorda.
const KEY = "uno09-sfida";
const gate = document.querySelector("#segui");
if (gate) {
  const form = gate.querySelector("form"), done = gate.querySelector(".done");
  const open = () => { form.hidden = true; done.hidden = false; };
  try { if (params.has("iscritto") || localStorage.getItem(KEY)) open(); } catch {}
  onSend(form, () => {
    try { localStorage.setItem(KEY, "1"); } catch {}
    open();
    done.focus();
  });
}

const START = new Date(2026, 11, 23);
const day = Math.min(30, Math.max(1, Math.floor((Date.now() - START) / 864e5) + 1));

// Numeri veri: il ramo "dati" del repo si aggiorna da solo ogni mezz’ora. Se non risponde restano quelli scritti nella pagina.
const spots = document.querySelectorAll("[data-n]");
if (spots.length)
  fetch("https://raw.githubusercontent.com/perassilorenzo/portfolio/dati/numeri.json")
    .then((reply) => (reply.ok ? reply.json() : Promise.reject()))
    .then((all) =>
      ({ ...all, giorno: day }))
    .then((all) =>
      spots.forEach((el) => {
        const value = el.dataset.n.split(".").reduce((box, key) => box?.[key], all);
        if (value == null) return;
        const [whole, rest] = String(value).split(".");
        el.textContent = typeof value === "number" ? whole.replace(/\B(?=(\d{3})+$)/g, ".") + (rest ? "," + rest : "") : value;
      })
    )
    .catch(() => {});
