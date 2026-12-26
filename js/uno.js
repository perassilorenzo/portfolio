// Invio a Formspree senza lasciare la pagina. Senza JavaScript i moduli partono nel modo classico.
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

// Assaggi: nome ed email si chiedono una volta sola, poi il browser se lo ricorda.
const KEY = "uno09-assaggi";
const known = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
const remember = () => { try { localStorage.setItem(KEY, "1"); } catch {} };

const gate = document.querySelector(".gate");
if (gate) {
  const locked = document.querySelectorAll("[data-locked]"), jumps = document.querySelectorAll('a[href="#copia"]');
  const show = (open) => {
    gate.hidden = open;
    locked.forEach((el) => (el.hidden = !open));
    jumps.forEach((a) => a.setAttribute("href", open ? "#copia" : "#sblocca"));
  };
  show(known());
  onSend(gate.querySelector("form"), () => {
    remember();
    show(true);
    locked[0].focus({ preventScroll: true });
    locked[0].scrollIntoView({ block: "start" });
  });
}

const ask = document.querySelector(".ask");
if (ask) {
  document.querySelectorAll("[data-ask]").forEach((a) =>
    a.addEventListener("click", (event) => {
      if (known()) return;
      event.preventDefault();
      ask.showModal();
    })
  );
  ask.querySelector(".ask-x").addEventListener("click", () => ask.close());
  ask.addEventListener("click", (event) => event.target === ask && ask.close());
  const form = ask.querySelector("form");
  onSend(form, () => {
    remember();
    form.hidden = true;
    ask.querySelector("h2 + p").textContent = "Fatto, è tuo.";
    const open = ask.querySelector(".ask-open");
    open.hidden = false;
    open.focus();
  });
}

// Numeri veri: il ramo "dati" del repo si aggiorna da solo ogni ora. Se non risponde restano quelli scritti nella pagina.
const spots = document.querySelectorAll("[data-n]");
if (spots.length)
  fetch("https://raw.githubusercontent.com/perassilorenzo/portfolio/dati/numeri.json")
    .then((reply) => (reply.ok ? reply.json() : Promise.reject()))
    .then((all) =>
      spots.forEach((el) => {
        const value = el.dataset.n.split(".").reduce((box, key) => box?.[key], all);
        if (value == null) return;
        const [whole, rest] = String(value).split(".");
        el.textContent = typeof value === "number" ? whole.replace(/\B(?=(\d{3})+$)/g, ".") + (rest ? "," + rest : "") : value;
      })
    )
    .catch(() => {});
