# Electronic / LAB

Workbench di progettazione, simulazione e calcolo elettronico disponibile sia come **Web App** su GitHub Pages sia come **Applicazione Desktop** multi-piattaforma (Windows / macOS) tramite Neutralinojs.

- **Web App Online:** https://leonida1977.github.io/electronic-lab/

## Strumenti Inclusi (13 Moduli)

1. **Resistenze in Parallelo & Solver Inverso** — Calcolo $R_{eq}$, conduttanza, schema dinamico e calcolo del resistore da aggiungere per raggiungere un target.
2. **Partitore Resistivo & Worst-Case Tolleranze** — Calcolo $V_{out}$, attenuazione dB e finestra minima/massima con tolleranze E12/E24/E96.
3. **Codice Colori THT & Decodifica SMD** — Bande a 4/5 colori e codici SMD 3 cifre, 4 cifre, notazione `R` ed EIA-96 (1%).
4. **Filtri Passivi (RC, RL, LC, RLC)** — Frequenza di taglio/risonanza, fattore $Q$, diagramma di Bode e simulatore oscilloscopio (sinusoidale, quadra, triangolare).
5. **Database & Inspector BJT** — Ricerca parametrica NPN/PNP con pinout SVG e link diretto ai datasheet PDF.
6. **Database & Inspector MOSFET** — Ricerca N-CH/P-CH, Logic-Level vs Standard Gate, $R_{DS(on)}$ e carica di gate $Q_g$.
7. **Database Circuiti Logici (74HC / 74HCT / CD4000)** — Tabelle di verità, pinout e tempi di propagazione.
8. **Resistenza Serie LED & Database Ottico** — Calcolo resistore limitatore singolo/serie, valore commerciale E24, potenza e database LED con datasheet.
9. **Timer & Oscillatore NE555** — Modalità Astabile e Monostabile con forma d'onda e tempi $T_{high}/T_{low}$.
10. **Regolatori Lineari (LM317 / 78xx)** — Calcolo partitore $V_{out}$, dissipazione termica e temperatura di giunzione.
11. **Legge di Ohm, Potenza & E-Series Matcher** — Calcolatore 4 grandezze ($V, I, R, P$) e ricerca valori standard E12/E24/E96.
12. **Condensatori & Induttori** — Condensatori: decodifica marcature (es. `104`, `472J`) e serie/parallelo. Induttori: marcature SMD (es. `101`, `4R7`, `4N7`), codice colori a 4 bande, serie/parallelo (senza mutua induttanza) e reattanza XL.
13. **Larghezza Piste PCB (IPC-2221)** — Dimensionamento tracce in `mm` e `mil` per tracce esterne e interne.

## Avvio Locale

- **Browser:** Apri `resources/index.html` con qualsiasi browser moderno.
- **Desktop (Neutralinojs):**
  ```bash
  neu update
  neu run