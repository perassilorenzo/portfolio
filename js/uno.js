// Email: invia a Formspree senza lasciare la pagina. Senza JavaScript il modulo parte nel modo classico.
document.querySelectorAll(".mail form").forEach((form) => {
  const note = form.querySelector(".mail-note");
  const button = form.querySelector("button");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    note.className = "mail-note";
    note.textContent = "Invio in corso…";
    try {
      const reply = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!reply.ok) throw new Error(reply.status);
      form.querySelectorAll("label, .mail-row").forEach((el) => (el.hidden = true));
      note.classList.add("is-ok");
      note.textContent = "Fatto, ci sei. Ci sentiamo via mail.";
    } catch {
      note.classList.add("is-error");
      note.textContent = "Non è partita. Riprova, oppure scrivimi su Instagram: @diario_di_uno_09";
      button.disabled = false;
    }
  });
});
