// Prova della landing: 12 domande in ordine di importanza. Il primo "no" è la prima cosa da sistemare.
const QUESTIONS = [
  ["Chi clicca la tua pubblicità arriva su una pagina fatta apposta?", "Manda i clic su una pagina sola", "Se arrivano sulla home o sul profilo, devono cercare da soli. Porta ogni annuncio su una pagina che parla solo di quell’offerta."],
  ["La prima schermata ripete quello che dice l’annuncio?", "Ripeti la promessa dell’annuncio", "Se la pubblicità dice “preventivo gratuito”, quelle parole devono essere subito in alto. Altrimenti sembra la pagina sbagliata."],
  ["In cinque secondi uno sconosciuto capisce cosa vendi e a chi?", "Fai la prova dei cinque secondi", "Mostrala a qualcuno per cinque secondi, chiudi e chiedi cosa vendi. Se sbaglia, riscrivi il titolo con le parole che ti aspettavi da lui."],
  ["Dal telefono, senza Wi-Fi, si apre in meno di tre secondi?", "Alleggerisci la pagina", "Di solito il peso è nelle immagini e nei video. Riducili prima di toccare il resto, poi riprova fuori casa."],
  ["Il pulsante si vede senza scorrere?", "Porta il pulsante in alto", "Chi è già convinto non deve cercarlo. Mettilo nella prima schermata e ripetilo più in basso."],
  ["Il pulsante dice cosa succede dopo il clic?", "Riscrivi il pulsante", "“Richiedi il sopralluogo gratuito” è chiaro. “Invia” e “Scopri di più” no."],
  ["In tutta la pagina c’è una sola cosa da fare?", "Togli le uscite", "Menu, social e blog portano via persone che hai pagato per far arrivare. Lascia una strada sola."],
  ["Accanto alla promessa c’è una prova vera?", "Aggiungi una prova", "Un lavoro fatto, una recensione con nome, un numero che puoi dimostrare. “Leader del settore” non è una prova."],
  ["Il modulo chiede solo quello che ti serve per rispondere?", "Accorcia il modulo", "Per ogni campo chiediti cosa ci fai entro domani. Se devi richiamare, serve il telefono. Il resto lo chiedi a voce."],
  ["C’è scritto chi risponde, entro quando e se costa qualcosa?", "Di’ cosa succede dopo", "Basta una riga sotto il pulsante: “Ti chiama Marco entro domani, il preventivo è gratis”."],
  ["Il titolo è solo tuo, o potrebbe usarlo un concorrente? Rispondi sì se è solo tuo.", "Rendi il titolo tuo", "Copri il nome dell’azienda e rileggilo. Se va bene per chiunque, aggiungi cosa fai, per chi e dove."],
  ["Nell’ultimo mese ti sei mandato una richiesta di prova?", "Mandati una richiesta adesso", "Compila, invia e guarda dove arriva e dopo quanto. Clicca anche telefono, mail e WhatsApp."],
];
const $ = (s) => document.querySelector(s);
const start = $(".t-start"), asking = $(".t-ask"), end = $(".t-end");
const answers = [];

function show(section) {
  [start, asking, end].forEach((el) => (el.hidden = el !== section));
  window.scrollTo(0, 0);
}
function ask() {
  const n = answers.length;
  if (n === QUESTIONS.length) return finish();
  show(asking);
  $("#q").textContent = QUESTIONS[n][0];
  $(".bar i").style.width = (n / QUESTIONS.length) * 100 + "%";
  $(".bar").setAttribute("aria-valuenow", n);
  $("#q").focus({ preventScroll: true });
}
function entry(tag, [, title, text]) {
  const el = document.createElement(tag), b = document.createElement("b");
  b.textContent = title;
  el.append(b, text);
  return el;
}
function finish() {
  const todo = QUESTIONS.filter((_, i) => answers[i] !== "si"), left = todo.length - 1;
  show(end);
  $("#score").textContent = QUESTIONS.length - todo.length;
  $("#verdict").textContent = todo.length ? "Parti da qui." : "Regge. Adesso contano i numeri.";
  $(".first").replaceChildren(todo.length ? entry("p", todo[0]) : "Guarda quanti arrivano e quanti ti scrivono: da lì capisci cosa provare dopo.");
  $("#more").textContent = left > 1 ? `Ci sono altre ${left} cose da sistemare.` : left === 1 ? "C’è un’altra cosa da sistemare." : "Vuoi che le dia un’occhiata anch’io?";
  $(".lock .btn").textContent = left > 0 ? "Mostrami la lista" : "Sì, guardala";
  $("[name=punteggio]").value = QUESTIONS.length - todo.length + " su 12";
  $("[name=da_sistemare]").value = todo.map((t) => t[1]).join(", ") || "niente";
  $(".rest ol").replaceChildren(...todo.slice(1).map((t) => entry("li", t)));
  $("#verdict").focus({ preventScroll: true });
}
$("#go").addEventListener("click", ask);
$(".ans").addEventListener("click", (event) => {
  const a = event.target.dataset.a;
  if (a) { answers.push(a); ask(); }
});
$("#back").addEventListener("click", () => {
  if (answers.length) { answers.pop(); ask(); } else show(start);
});
onSend($(".lock form"), () => {
  $(".lock").hidden = true;
  $(".rest").hidden = false;
  $(".rest").focus({ preventScroll: true });
  $(".rest").scrollIntoView({ block: "nearest" });
});
