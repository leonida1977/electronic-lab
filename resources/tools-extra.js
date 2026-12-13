/* ==========================================================================
   MODULI AVANZATI: NE555, REGOLATORI LINEARI, OHM/E-SERIES, CAP/IND, PCB IPC-2221
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. TIMER & OSCILLATORE NE555 (ASTABILE / MONOSTABILE)
   -------------------------------------------------------------------------- */
let ne555Mode = 'astable';

function setNe555Mode(mode) {
    ne555Mode = mode;
    const btnAstable = document.getElementById('ne555-btn-astable');
    const btnMono = document.getElementById('ne555-btn-mono');
    const r2Card = document.getElementById('ne555-r2-card');

    if (btnAstable) btnAstable.classList.toggle('active', mode === 'astable');
    if (btnMono) btnMono.classList.toggle('active', mode === 'mono');
    if (r2Card) r2Card.style.display = (mode === 'astable') ? 'flex' : 'none';
    calcNE555();
}

function calcNE555() {
    const r1 = (parseFloat(document.getElementById('ne555-r1')?.value) || 0) * (parseFloat(document.getElementById('ne555-ur1')?.value) || 1);
    const r2 = (parseFloat(document.getElementById('ne555-r2')?.value) || 0) * (parseFloat(document.getElementById('ne555-ur2')?.value) || 1);
    const c = (parseFloat(document.getElementById('ne555-c')?.value) || 0) * (parseFloat(document.getElementById('ne555-uc')?.value) || 1);

    const primaryLbl = document.getElementById('ne555-primary-lbl');
    const primaryVal = document.getElementById('ne555-primary-val');
    const primarySub = document.getElementById('ne555-primary-sub');
    const dutyVal = document.getElementById('ne555-duty-val');
    const dutySub = document.getElementById('ne555-duty-sub');
    const timesVal = document.getElementById('ne555-times-val');
    const timesSub = document.getElementById('ne555-times-sub');
    const badge = document.getElementById('ne555-badge');
    const svg = document.getElementById('ne555-wave-svg');

    if (!primaryVal || r1 <= 0 || c <= 0 || (ne555Mode === 'astable' && r2 <= 0)) return;

    if (ne555Mode === 'astable') {
        const tHigh = Math.LN2 * (r1 + r2) * c;
        const tLow = Math.LN2 * r2 * c;
        const period = tHigh + tLow;
        const freq = 1 / period;
        const duty = (tHigh / period) * 100;

        primaryLbl.textContent = 'Frequenza di Oscillazione (f)';
        primaryVal.textContent = formatHz(freq);
        primarySub.textContent = `Periodo totale T = ${formatTimeSec(period)}`;

        dutyVal.textContent = `${duty.toFixed(2)} %`;
        dutySub.textContent = duty > 55 ? 'Duty > 50% (standard NE555)' : 'Quasi onda quadra (R2 >> R1)';

        timesVal.textContent = `TH: ${formatTimeSec(tHigh)}`;
        timesSub.textContent = `TL (scarica): ${formatTimeSec(tLow)}`;
        badge.textContent = `Astabile • ${formatHz(freq)} • DC ${duty.toFixed(1)}%`;

        if (svg) {
            const cycleW = 280;
            const highW = cycleW * (duty / 100);
            const lowW = cycleW - highW;
            let d = `M 30 115 L 50 115`;
            let x = 50;
            for (let i = 0; i < 2; i++) {
                d += ` L ${x} 35 L ${x + highW} 35 L ${x + highW} 115 L ${x + highW + lowW} 115`;
                x += cycleW;
            }
            svg.innerHTML = `
                <line x1="30" y1="35" x2="650" y2="35" stroke="#334155" stroke-dasharray="3 3"/>
                <line x1="30" y1="115" x2="650" y2="115" stroke="#334155" stroke-dasharray="3 3"/>
                <text x="24" y="39" fill="#10b981" font-family="monospace" font-size="10" text-anchor="end">VCC</text>
                <text x="24" y="119" fill="#94a3b8" font-family="monospace" font-size="10" text-anchor="end">0V</text>
                <path d="${d}" fill="none" stroke="#10b981" stroke-width="2.5"/>
                <text x="${50 + highW / 2}" y="25" fill="#38bdf8" font-family="monospace" font-size="10" text-anchor="middle">TH = ${formatTimeSec(tHigh)}</text>
                <text x="${50 + highW + lowW / 2}" y="132" fill="#f59e0b" font-family="monospace" font-size="10" text-anchor="middle">TL = ${formatTimeSec(tLow)}</text>
            `;
        }
    } else {
        const pulseT = 1.1 * r1 * c;
        primaryLbl.textContent = 'Durata Impulso di Uscita (Tw)';
        primaryVal.textContent = formatTimeSec(pulseT);
        primarySub.textContent = `Formula: 1.1 × R1 × C`;

        dutyVal.textContent = 'Monostabile (One-Shot)';
        dutySub.textContent = 'Trigger attivo basso su Pin 2 (minore di 1/3 VCC)';

        timesVal.textContent = `f_max ≈ ${formatHz(0.8 / pulseT)}`;
        timesSub.textContent = 'Frequenza massima di re-trigger consigliata';
        badge.textContent = `Monostabile • Impulso ${formatTimeSec(pulseT)}`;

        if (svg) {
            svg.innerHTML = `
                <line x1="30" y1="35" x2="650" y2="35" stroke="#334155" stroke-dasharray="3 3"/>
                <line x1="30" y1="115" x2="650" y2="115" stroke="#334155" stroke-dasharray="3 3"/>
                <text x="24" y="39" fill="#10b981" font-family="monospace" font-size="10" text-anchor="end">VCC</text>
                <text x="24" y="119" fill="#94a3b8" font-family="monospace" font-size="10" text-anchor="end">0V</text>
                <path d="M 30 115 L 140 115 L 140 35 L 440 35 L 440 115 L 650 115" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
                <text x="290" y="25" fill="#10b981" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle">Impulso Out: Tw = ${formatTimeSec(pulseT)}</text>
            `;
        }
    }
}

/* --------------------------------------------------------------------------
   2. REGOLATORI LINEARI (LM317 / AMS1117 / SERIE 78xx) & DISSIPAZIONE TERMICA
   -------------------------------------------------------------------------- */
function calcRegulator() {
    const ic = document.getElementById('reg-ic')?.value || 'LM317';
    const vin = parseFloat(document.getElementById('reg-vin')?.value) || 0;
    const voutTarget = parseFloat(document.getElementById('reg-vout')?.value) || 5.0;
    const r1 = parseFloat(document.getElementById('reg-r1')?.value) || 240;
    const iload = (parseFloat(document.getElementById('reg-iload')?.value) || 0) / 1000;
    const rth = parseFloat(document.getElementById('reg-pkg-rth')?.value) || 65;

    const specs = {
        LM317: { vref: 1.25, dropout: 2.0, iadj: 0.00005, fixed: false },
        AMS1117: { vref: 1.25, dropout: 1.1, iadj: 0.00005, fixed: false },
        '7805': { vref: 5.0, dropout: 2.0, iadj: 0, fixed: true },
        '7812': { vref: 12.0, dropout: 2.0, iadj: 0, fixed: true }
    }[ic];

    const voutCard = document.getElementById('reg-vout-card');
    const r1Card = document.getElementById('reg-r1-card');
    if (voutCard) voutCard.style.display = specs.fixed ? 'none' : 'flex';
    if (r1Card) r1Card.style.display = specs.fixed ? 'none' : 'flex';

    const vout = specs.fixed ? specs.vref : voutTarget;
    const r2ValEl = document.getElementById('reg-r2-val');
    const r2SubEl = document.getElementById('reg-r2-sub');
    const pwrBox = document.getElementById('reg-pwr-box');
    const pwrVal = document.getElementById('reg-pwr-val');
    const pwrSub = document.getElementById('reg-pwr-sub');
    const tempVal = document.getElementById('reg-temp-val');
    const tempSub = document.getElementById('reg-temp-sub');

    if (!r2ValEl) return;

    if (specs.fixed) {
        r2ValEl.textContent = `Fisso ${vout.toFixed(1)} V`;
        r2SubEl.textContent = 'Nessun partitore esterno richiesto (solo cap 0.33uF / 0.1uF)';
    } else {
        if (vout <= specs.vref) {
            r2ValEl.textContent = 'Vout <= 1.25 V';
            r2SubEl.textContent = 'La tensione minima regolabile è Vref = 1.25 V';
        } else {
            const r2Ideal = r1 * ((vout / specs.vref) - 1);
            const r2E24 = findNearestESeries(r2Ideal, 'E24');
            const voutReal = specs.vref * (1 + r2E24 / r1) + (specs.iadj * r2E24);
            r2ValEl.textContent = `${formatOhms(r2Ideal)}`;
            r2SubEl.textContent = `E24: ${formatOhms(r2E24)} -> Vout reale = ${voutReal.toFixed(3)} V`;
        }
    }

    const vDrop = vin - vout;
    if (vDrop < specs.dropout) {
        pwrBox.className = 'telemetry-box warning';
        pwrVal.className = 'telemetry-value amber';
        pwrVal.textContent = `Dropout insufficiente!`;
        pwrSub.textContent = `Vin - Vout = ${vDrop.toFixed(2)} V (servono almeno ${specs.dropout} V)`;
        tempVal.textContent = 'Regolazione instabile';
        tempSub.textContent = `Alza Vin ad almeno ${(vout + specs.dropout).toFixed(1)} V`;
        return;
    }

    const pdiss = vDrop * iload;
    const tJunc = 25 + pdiss * rth;

    pwrBox.className = pdiss > 1.5 ? 'telemetry-box warning' : 'telemetry-box highlight';
    pwrVal.className = pdiss > 1.5 ? 'telemetry-value amber' : 'telemetry-value';
    pwrVal.textContent = `${pdiss.toFixed(3)} W`;
    pwrSub.textContent = `Caduta: ${vDrop.toFixed(2)} V @ ${(iload * 1000).toFixed(0)} mA`;

    tempVal.textContent = `Tj ≈ ${tJunc.toFixed(1)} °C`;
    tempSub.textContent = tJunc > 115
        ? 'ATTENZIONE: Obbligatorio dissipatore alettato!'
        : (tJunc > 75 ? 'Caldo: consigliato piccolo dissipatore' : 'Sicuro senza dissipatore (Tamb = 25°C)');
}

/* --------------------------------------------------------------------------
   3. LEGGE DI OHM, POTENZA & E-SERIES MATCHER (E12 / E24 / E96)
   -------------------------------------------------------------------------- */
function calcOhmSuite() {
    const v = parseFloat(document.getElementById('ohm-v')?.value);
    const iMa = parseFloat(document.getElementById('ohm-i')?.value);
    const r = parseFloat(document.getElementById('ohm-r')?.value);
    const pMw = parseFloat(document.getElementById('ohm-p')?.value);

    const hasV = !isNaN(v) && v > 0;
    const hasI = !isNaN(iMa) && iMa > 0;
    const hasR = !isNaN(r) && r > 0;
    const hasP = !isNaN(pMw) && pMw > 0;

    let resV = 0, resI = 0, resR = 0, resP = 0;

    if (hasV && hasI) {
        resV = v; resI = iMa / 1000; resR = resV / resI; resP = resV * resI;
    } else if (hasV && hasR) {
        resV = v; resR = r; resI = resV / resR; resP = (resV * resV) / resR;
    } else if (hasV && hasP) {
        resV = v; resP = pMw / 1000; resI = resP / resV; resR = (resV * resV) / resP;
    } else if (hasI && hasR) {
        resI = iMa / 1000; resR = r; resV = resI * resR; resP = resI * resI * resR;
    } else if (hasI && hasP) {
        resI = iMa / 1000; resP = pMw / 1000; resV = resP / resI; resR = resP / (resI * resI);
    } else if (hasR && hasP) {
        resR = r; resP = pMw / 1000; resV = Math.sqrt(resP * resR); resI = Math.sqrt(resP / resR);
    }

    const outEl = document.getElementById('ohm-result-main');
    const subEl = document.getElementById('ohm-result-sub');
    if (outEl && subEl) {
        if (resV > 0) {
            outEl.textContent = `V = ${resV.toFixed(3)} V  |  I = ${(resI * 1000).toFixed(2)} mA`;
            subEl.textContent = `R = ${formatOhms(resR)}  |  Potenza P = ${resP >= 1 ? resP.toFixed(3) + ' W' : (resP * 1000).toFixed(2) + ' mW'}`;
        } else {
            outEl.textContent = 'Inserisci 2 grandezze';
            subEl.textContent = 'Lascia vuoti gli altri 2 campi per calcolarli automaticamente';
        }
    }

    const targetOhms = (parseFloat(document.getElementById('eseries-target')?.value) || 0) * (parseFloat(document.getElementById('eseries-unit')?.value) || 1);
    const e12 = findNearestESeries(targetOhms, 'E12');
    const e24 = findNearestESeries(targetOhms, 'E24');
    const e96 = findNearestESeries(targetOhms, 'E96');

    const eValEl = document.getElementById('eseries-result-val');
    const eSubEl = document.getElementById('eseries-result-sub');
    if (eValEl && eSubEl && targetOhms > 0) {
        const err24 = ((e24 - targetOhms) / targetOhms) * 100;
        eValEl.textContent = `E24: ${formatOhms(e24)} (${err24 >= 0 ? '+' : ''}${err24.toFixed(2)}%)`;
        eSubEl.textContent = `E12 (10%): ${formatOhms(e12)}  |  E96 (1%): ${formatOhms(e96)}`;
    }
}

function clearOhmFields() {
    ['ohm-v', 'ohm-i', 'ohm-r', 'ohm-p'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    calcOhmSuite();
}

/* --------------------------------------------------------------------------
   4. CONDENSATORI & INDUTTORI (DECODIFICA CODICI & SERIE/PARALLELO)
   -------------------------------------------------------------------------- */
function decodeCapCode() {
    const raw = (document.getElementById('cap-code-input')?.value || '').trim().toUpperCase();
    const valEl = document.getElementById('cap-code-val');
    const subEl = document.getElementById('cap-code-sub');
    if (!valEl || !subEl) return;

    const tolMap = { B: '±0.1 pF', C: '±0.25 pF', D: '±0.5 pF', F: '±1%', G: '±2%', J: '±5%', K: '±10%', M: '±20%', Z: '+80/-20%' };
    const match = raw.match(/^([0-9]{3})([A-Z]?)$/);
    if (match) {
        const digits = match[1];
        const tolChar = match[2];
        const sig = parseInt(digits.slice(0, 2), 10);
        const exp = parseInt(digits[2], 10);
        const pf = sig * Math.pow(10, exp);
        const farads = pf * 1e-12;
        const tolTxt = tolChar && tolMap[tolChar] ? `Tolleranza ${tolChar} (${tolMap[tolChar]})` : 'Tolleranza non specificata';
        valEl.textContent = `${formatFarads(farads)} (${pf.toLocaleString('it-IT')} pF)`;
        subEl.textContent = `${(pf / 1000).toFixed(3)} nF | ${(pf / 1e6).toFixed(6)} uF — ${tolTxt}`;
        return;
    }

    valEl.textContent = 'Codice non valido';
    subEl.textContent = 'Inserisci 3 cifre + eventuale lettera tolleranza (es. 104, 472J, 220K)';
}

function calcCapInd() {
    decodeCapCode();
    const c1 = (parseFloat(document.getElementById('ci-v1')?.value) || 0) * (parseFloat(document.getElementById('ci-u1')?.value) || 1e-6);
    const c2 = (parseFloat(document.getElementById('ci-v2')?.value) || 0) * (parseFloat(document.getElementById('ci-u2')?.value) || 1e-6);

    const parEl = document.getElementById('ci-par-val');
    const serEl = document.getElementById('ci-ser-val');
    if (!parEl || !serEl || c1 <= 0 || c2 <= 0) return;

    const cPar = c1 + c2;
    const cSer = (c1 * c2) / (c1 + c2);
    parEl.textContent = formatFarads(cPar);
    serEl.textContent = formatFarads(cSer);
}

/* --------------------------------------------------------------------------
   5. LARGHEZZA PISTE PCB (IPC-2221)
   -------------------------------------------------------------------------- */
function calcPCB() {
    const amps = parseFloat(document.getElementById('pcb-curr')?.value) || 0;
    const oz = parseFloat(document.getElementById('pcb-oz')?.value) || 1;
    const dT = parseFloat(document.getElementById('pcb-dt')?.value) || 10;
    const layer = document.getElementById('pcb-layer')?.value || 'ext';

    const extEl = document.getElementById('pcb-ext-val');
    const extSub = document.getElementById('pcb-ext-sub');
    const intEl = document.getElementById('pcb-int-val');
    const intSub = document.getElementById('pcb-int-sub');
    if (!extEl || amps <= 0 || dT <= 0) return;

    const thicknessMils = oz * 1.378;
    const areaExtMils2 = Math.pow(amps / (0.048 * Math.pow(dT, 0.44)), 1 / 0.725);
    const widthExtMils = areaExtMils2 / thicknessMils;
    const widthExtMm = widthExtMils * 0.0254;

    const areaIntMils2 = Math.pow(amps / (0.024 * Math.pow(dT, 0.44)), 1 / 0.725);
    const widthIntMils = areaIntMils2 / thicknessMils;
    const widthIntMm = widthIntMils * 0.0254;

    if (layer === 'ext') {
        extEl.textContent = `${widthExtMm.toFixed(2)} mm (${widthExtMils.toFixed(1)} mil)`;
        extSub.textContent = `Layer Esterno • Rame ${oz} oz (${(oz * 35).toFixed(0)} um) • ΔT = +${dT}°C`;
        intEl.textContent = `${widthIntMm.toFixed(2)} mm (${widthIntMils.toFixed(1)} mil)`;
        intSub.textContent = 'Equivalente su Layer Interno (minore dissipazione)';
    } else {
        extEl.textContent = `${widthIntMm.toFixed(2)} mm (${widthIntMils.toFixed(1)} mil)`;
        extSub.textContent = `Layer Interno • Rame ${oz} oz (${(oz * 35).toFixed(0)} um) • ΔT = +${dT}°C`;
        intEl.textContent = `${widthExtMm.toFixed(2)} mm (${widthExtMils.toFixed(1)} mil)`;
        intSub.textContent = 'Equivalente su Layer Esterno (Top / Bottom)';
    }
}

// INIZIALIZZAZIONE
restoreWorkspaceState();
calcNE555();
calcRegulator();
calcOhmSuite();
calcCapInd();
calcPCB();