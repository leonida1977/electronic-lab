# Electronic / LAB — Regole di progetto

Workbench di progettazione, simulazione e calcolo elettronico. Web App (GitHub Pages) e app desktop (Neutralinojs, Windows/macOS). Interfaccia **in italiano**.

## Struttura

- `index.html` → redirect a `resources/workbench.html`
- `resources/workbench.html` → home (hero + griglia `tool-card`) e un `<section id="module-XXX" class="module-card">` per ogni strumento
- `resources/style.css` → unico design system (variabili `:root`)
- `resources/utils.js` → navigazione (`goHome`, `openModule`), formattatori (`formatOhms`, `formatHz`, `formatTimeSec`, `formatHenries`, `formatFarads`), serie E (`E_SERIES_TABLES`, `findNearestESeries`), `getDatasheetUrl`, persistenza input in localStorage
- `resources/passive.js`, `active.js`, `led.js`, `tools-extra.js` → logica dei moduli
- `neutralino.config.json` → config desktop

## Regole generali (valide per tutti gli agenti)

1. **Zero dipendenze esterne**: niente CDN, framework o librerie. Solo HTML/CSS/JS vanilla e SVG inline. Deve funzionare offline e dentro Neutralino.
2. **Un solo design system**: colori, raggi e font arrivano solo dalle variabili CSS di `style.css`. Niente colori hardcoded nuovi, niente stili inline se esiste già una classe.
3. **Lingua**: testi UI, commenti e messaggi in italiano. Nomi di funzioni e variabili come nel codice esistente.
4. **Stile del codice**: segui i file vicini (indentazione a 4 spazi, `getElementById(...)?.value`, funzioni `calcXxx()` richiamate da `oninput`, commenti a blocco in maiuscolo per le sezioni).
5. **Nuovo modulo = checklist completa**:
   - `tool-card` nella griglia della home con `onclick="openModule('nome')"`, icona SVG, tag, titolo, descrizione
   - `<section id="module-nome" class="module-card">` con `card-header` e `card-body`
   - se serve inizializzazione al primo avvio, aggancio in `openModule()` di `utils.js`
   - script caricato in `workbench.html` (prima del blocco Neutralino)
   - aggiornare `README.md` (elenco e conteggio moduli)
6. **Non rompere l'esistente**: gli input con `id` vengono salvati automaticamente in localStorage; non riusare `id` esistenti e non usare `id` con "search" per valori da persistere.
7. Prima di consegnare, verifica che home, apertura modulo, tasto Esc e persistenza funzionino ancora.

## Agenti

| Agente | Quando usarlo |
|---|---|
| `layout-grafica` | Qualsiasi modifica a HTML/CSS, nuove card, icone, schemi SVG, controllo coerenza visiva |
| `elettronica` | Formule, calcoli, database componenti, validazione degli input, correttezza tecnica |
| `animazioni` | Animazioni e feedback visivi contestuali (forme d'onda, flusso di corrente, stati) |

**Flusso per un nuovo strumento:** `elettronica` definisce modello e formule → `layout-grafica` costruisce markup e stile → `animazioni` aggiunge il comportamento visivo → `layout-grafica` fa la revisione finale di coerenza.
