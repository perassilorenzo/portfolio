# AGENTS.md — Knowledge Base Portfolio

Guida per agenti AI che lavorano su questo repository.

## Panoramica

Portfolio bilingue (IT/EN) di Lorenzo Perassi, single-page. Deploy su Cloudflare Pages.
Stack: HTML5 + CSS3 + JS vanilla + Bootstrap 5.3 (CDN) + Express (dev server) + Formspree (form).

## Comandi

```bash
# Server di sviluppo (porta a scelta)
PORT=3011 node server.js

# Rebuild CSS minificato (OBBLIGATORIO dopo ogni modifica a combined.css)
node_modules/.bin/csso css/combined.css --output css/combined.min.css

# Rebuild CSS demo template (OBBLIGATORIO dopo ogni modifica a templates.css)
node_modules/.bin/csso css/templates.css --output css/templates.min.css

# Rebuild CSS home (OBBLIGATORIO dopo ogni modifica a home.css, poi alzare ?v= in index.html)
node_modules/.bin/csso css/home.css --output css/home.min.css

# Verifiche pre-commit
node --check script.js          # sintassi JS
curl -s -o /dev/null -w "%{http_code}" http://localhost:PORT/   # smoke test
```

## Convenzioni critiche

- **CSS**: `css/combined.css` è la fonte; `combined.min.css` va SEMPRE rigenerato con csso.
  Il file contiene regole duplicate: le ultime vincono. Le media query mobile sono
  raggruppate a FINE file (blocco "MOBILE CONTACT + CONFIGURATOR", perf block, footer).
- **Design home**: `css/home.css` + `js/home.js` stanno SOPRA combined.css/script.js (tutto sotto
  `body.v2`). Copertina `#cover`: lamina WebGL (`.foil-canvas`), lettere SVG `.ltr`, sagoma
  `assets/cover-figure.webp`; cade con lo scroll e atterra in `#landing` nel footer. Progetti = schede
  sticky impilate (colori per ordine con `:nth-child`). Per cambiare l'aspetto della home partire da qui.
  Oggetti per sezione: nastro intro = metro da sarto, chi sono = documento (`.id-card`) + pila di foto (`.pile`), confronto = portatile (`.laptop-lid`), perché io = `.show` (chat, foto dei progetti, schema), loghi = logo e nome semplici che scorrono, esperienze = cartellini col filo, certificati =
  cartelle per ente (markup in `issuerFolderHTML`, script.js), contatti = biglietto call + cartolina (il timbro
  `.postmark` compare con `.lp-form-status--ok`). La nav e comune a tutte le pagine: `css/nav.css` (classe `uno`, colori per pagina `uno-home|landing|guide|portfolio`).
- **Demo template**: 6 landing standalone in `templates/<nome>/index.html` (URL
  `/templates/<nome>`, funziona su Cloudflare Pages ed Express). NON usano Bootstrap,
  combined.css né script.js: condividono `css/templates.css` (+min via csso) e
  `js/templates.js`. Temi via classe body (`theme-minimal`, …), prefissi `mn- md- bd- lx- cr- el-`.
  Il video placeholder è in `.tpl-video-frame` (commento "VIDEO SLOT" segna il punto di sostituzione).
- **i18n**: dizionario `LANG` in script.js (~riga 522 IT, ~875 EN). Ogni chiave nuova
  va aggiunta in ENTRAMBE le lingue. Applicazione via `setLang($)` + attributi
  `data-lang-key` / `data-lang-html` / `data-lang-title` / `data-lang-placeholder`.
- **Form contatti**: SEMPLICE (Nome, Email, Tipo progetto facoltativo, Messaggio).
  Invio AJAX a Formspree (`mvznrbeq`) con feedback inline `.lp-form-status`.
  Honeypot `_gotcha`. Il campo nascosto `config-riepilogo` (riepilogo testuale)
  viene deduplicato a ogni submit. NON resettare il form dopo l'invio.
  Niente configuratore/prezzi: rimossi da HTML+JS (storico: slider `#cf-slider`,
  `aggStatoConfig()`, deep-link `?config=1` — non più attivi).
- **Sezioni** (ordine): hero → #story (UNICO racconto editoriale in 3 atti:
  manifesto con foto `assets/personal/` + #comparison slider in banda
  `.lp-band` + 5 punti numerati `.lp-story-point`; stili `.lp-story-*` in
  fondo a combined.css) → #collaborations (marquee `.lp-collab-marquee` in
  banda `.lp-band`, set x4 per loop -50% seamless) → #projects →
  #experience → #certifications (include il contributo open source XERJ:
  filtro "Contributi", card cartella `.lp-folder-*`, logo `assets/xerj-mark.svg`)
  → #contact. Niente #about, niente #tools, niente #services,
  niente #lets-build, niente #convinced.
- **Estetica**: le modifiche non devono cambiare l'aspetto visibile senza esplicita
  richiesta dell'utente.

## Gotchie note

- **Bootstrap**: i link CDN e `bootstrap.Collapse` in script.js sono ESSENZIALI.
  Il toggler navbar richiede `data-bs-toggle="collapse" data-bs-target="#navLinks"`
  sull'HTML: senza quelli il burger non apre il menu.
- **Icone devicon**: self-hosted in `assets/devicon/` (css + woff). Il css referenzia
  anche .ttf che non esiste: innocuo (i browser usano il woff).
- **Video progetti**: serviti come `.webm` (VP9) con fallback `.mp4`, poster `.webp`.
- **Scroll mobile**: niente `backdrop-filter` sulla navbar né `.lp-bg-glow` sotto 768px
  (causavano scroll scattoso — blocco "PERF MOBILE" a fine combined.css).
- **pkill node** può appendersi in WSL: killare per PID preso da `ss -tlnp`.
- **Verifica server**: il primo curl spesso ritorna 000 (race di avvio): riprovare
  o controllare `ss -tlnp | grep PORT`.
- **Browser rendering non disponibile** in questo ambiente (mancano librerie di sistema
  per chromium): fare verifica statica (brace balance, div balance, node --check).

## Deploy

Cloudflare Pages dal repo GitHub (`perassilorenzo/portfolio`). File speciali:
- `_headers` — security headers (nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy)
- `404.html` — pagina errore bilingue standalone
- `manifest.json` — PWA (icone 180/512)

## Pulizia history git

La history conteneva video .MOV da decine di MB (rimossi dal tree ma presenti nei
vecchi commit). Se il repo cresce di nuovo: `git filter-repo --force
--strip-blobs-bigger-than 5M`, poi ri-aggiungere origin e force-push.
