/* ==========================================================================
   MODULI PASSIVI: PARALLELO, PARTITORE (CON TOLLERANZE), CODICE COLORI/SMD, FILTRI
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. RESISTENZE IN PARALLELO & SOLVER INVERSO
   -------------------------------------------------------------------------- */
let branches = [
    { id: 1, val: 60, unit: 1000 },
    { id: 2, val: 60, unit: 1000 }
];
let nextBranchId = 3;

function renderBranches() {
    const list = document.getElementById('branch-list');
    if (!list) return;

    list.innerHTML = branches.map((b, idx) => `
        <div class="branch-row">
            <span class="branch-tag">R${idx + 1}</span>
            <input type="number" value="${b.val}" step="any" min="0" oninput="updateBranch(${b.id}, 'val', this.value)">
            <select class="unit-select" onchange="updateBranch(${b.id}, 'unit', this.value)">
                <option value="1" ${b.unit === 1 ? 'selected' : ''}>Ohm</option>
                <option value="1000" ${b.unit === 1000 ? 'selected' : ''}>kOhm</option>
                <option value="1000000" ${b.unit === 1000000 ? 'selected' : ''}>MOhm</option>
            </select>
            <button class="btn-remove" title="Rimuovi ramo" onclick="removeBranch(${b.id})" ${branches.length <= 2 ? 'disabled' : ''}>✕</button>
        </div>
    `).join('');

    calcParallel();
}

function addBranch() {
    branches.push({ id: nextBranchId++, val: 10, unit: 1000 });
    renderBranches();
}

function removeBranch(id) {
    if (branches.length <= 2) return;
    branches = branches.filter(b => b.id !== id);
    renderBranches();
}

function updateBranch(id, field, rawValue) {
    const branch = branches.find(b => b.id === id);
    if (!branch) return;
    branch[field] = parseFloat(rawValue) || 0;
    calcParallel();
}

function getCurrentReq() {
    let totalG = 0;
    let validCount = 0;
    for (const b of branches) {
        const r = b.val * b.unit;
        if (r > 0) {
            totalG += 1 / r;
            validCount++;
        }
    }
    return {
        req: totalG > 0 ? 1 / totalG : 0,
        totalG,
        validCount
    };
}

function calcParallel() {
    const { req, totalG, validCount } = getCurrentReq();
    const mainEl = document.getElementById('par-req-main');
    const subEl = document.getElementById('par-req-sub');
    const condEl = document.getElementById('par-cond');
    const countEl = document.getElementById('par-branches-count');
    const badgeEl = document.getElementById('schema-req-badge');

    if (!mainEl) return;

    mainEl.textContent = formatOhms(req);
    subEl.textContent = `${req.toFixed(2)} Ohm | ${(req / 1e6).toFixed(6)} MOhm`;

    if (totalG >= 1) {
        condEl.textContent = `${totalG.toFixed(3)} S`;
    } else if (totalG >= 1e-3) {
        condEl.textContent = `${(totalG * 1e3).toFixed(3)} mS`;
    } else {
        condEl.textContent = `${(totalG * 1e6).toFixed(2)} µS`;
    }

    countEl.textContent = `${validCount} rami attivi`;
    if (badgeEl) badgeEl.textContent = `Req = ${formatOhms(req)}`;

    drawParallelSchematic();
    calcTarget();
}

function calcTarget() {
    const targetVal = parseFloat(document.getElementById('target-val')?.value) || 0;
    const targetUnit = parseFloat(document.getElementById('target-unit')?.value) || 1;
    const outEl = document.getElementById('solver-output');
    if (!outEl) return;

    const rTarget = targetVal * targetUnit;
    const { req } = getCurrentReq();

    if (rTarget <= 0 || req <= 0) {
        outEl.innerHTML = `<span class="solver-result error">Inserisci un target valido &gt; 0</span>`;
        return;
    }

    if (Math.abs(rTarget - req) / rTarget < 1e-4) {
        outEl.innerHTML = `<span class="solver-result">Target già raggiunto (${formatOhms(req)})</span>`;
        return;
    }

    if (rTarget >= req) {
        outEl.innerHTML = `<span class="solver-result error">Target (${formatOhms(rTarget)}) &ge; Req attuale: serve serie, non parallelo</span>`;
        return;
    }

    const rNeeded = (req * rTarget) / (req - rTarget);
    outEl.innerHTML = `
        <span class="solver-result">Aggiungi in parallelo: <strong>${formatOhms(rNeeded)}</strong></span>
        <button class="btn btn-primary" style="padding: 5px 10px; font-size: 0.78rem;" onclick="applyTargetResistor(${rNeeded})">Applica Ramo</button>
    `;
}

function applyTargetResistor(ohms) {
    let unit = 1;
    let val = ohms;
    if (ohms >= 1e6) {
        unit = 1000000;
        val = ohms / 1e6;
    } else if (ohms >= 1e3) {
        unit = 1000;
        val = ohms / 1e3;
    }
    branches.push({ id: nextBranchId++, val: parseFloat(val.toFixed(3)), unit });
    renderBranches();
}

function drawParallelSchematic() {
    const svg = document.getElementById('parallel-svg');
    if (!svg) return;

    const count = branches.length;
    const spacing = 105;
    const width = Math.max(360, 120 + count * spacing);
    svg.setAttribute('width', width);
    svg.setAttribute('viewBox', `0 0 ${width} 150`);

    const startX = 95;
    const endX = startX + (count - 1) * spacing;

    let inner = `
        <line x1="25" y1="24" x2="${endX}" y2="24" stroke="#38bdf8" stroke-width="2"/>
        <line x1="25" y1="126" x2="${endX}" y2="126" stroke="#94a3b8" stroke-width="2"/>
        <circle cx="25" cy="24" r="4" fill="#38bdf8"/>
        <circle cx="25" cy="126" r="4" fill="#94a3b8"/>
        <text x="18" y="28" fill="#f8fafc" font-family="monospace" font-size="11" font-weight="bold" text-anchor="end">A</text>
        <text x="18" y="130" fill="#94a3b8" font-family="monospace" font-size="11" font-weight="bold" text-anchor="end">B</text>
    `;

    branches.forEach((b, idx) => {
        const x = startX + idx * spacing;
        const rOhms = b.val * b.unit;
        inner += `
            <line x1="${x}" y1="24" x2="${x}" y2="50" stroke="#94a3b8" stroke-width="2"/>
            <rect x="${x - 10}" y="50" width="20" height="50" rx="2" fill="#0e131f" stroke="#38bdf8" stroke-width="2"/>
            <line x1="${x}" y1="100" x2="${x}" y2="126" stroke="#94a3b8" stroke-width="2"/>
            <text x="${x + 15}" y="70" fill="#38bdf8" font-family="monospace" font-size="11" font-weight="bold">R${idx + 1}</text>
            <text x="${x + 15}" y="86" fill="#94a3b8" font-family="monospace" font-size="10">${formatOhms(rOhms)}</text>
        `;
    });

    svg.innerHTML = inner;
}

/* --------------------------------------------------------------------------
   2. PARTITORE RESISTIVO & ANALISI WORST-CASE TOLLERANZE
   -------------------------------------------------------------------------- */
function applyDividerTolPreset() {
    const presetVal = document.getElementById('div-tol-preset').value;
    if (presetVal === 'CUSTOM') return;
    document.getElementById('div-t1').value = presetVal;
    document.getElementById('div-t2').value = presetVal;
    calcDivider();
}

function onSingleTolChange() {
    const t1 = document.getElementById('div-t1').value;
    const t2 = document.getElementById('div-t2').value;
    const presetEl = document.getElementById('div-tol-preset');
    if (presetEl) {
        presetEl.value = (t1 === t2) ? t1 : 'CUSTOM';
    }
    calcDivider();
}

function calcDivider() {
    const vin = parseFloat(document.getElementById('div-vin').value) || 0;
    const r1Raw = parseFloat(document.getElementById('div-r1').value) || 0;
    const u1 = parseFloat(document.getElementById('div-u1').value) || 1;
    const r2Raw = parseFloat(document.getElementById('div-r2').value) || 0;
    const u2 = parseFloat(document.getElementById('div-u2').value) || 1;

    const tol1Pct = parseFloat(document.getElementById('div-t1')?.value) || 0;
    const tol2Pct = parseFloat(document.getElementById('div-t2')?.value) || 0;
    const t1 = tol1Pct / 100;
    const t2 = tol2Pct / 100;

    const r1 = r1Raw * u1;
    const r2 = r2Raw * u2;
    const rTot = r1 + r2;

    const voutEl = document.getElementById('div-vout');
    const attEl = document.getElementById('div-attenuation');
    const ratioEl = document.getElementById('div-ratio');
    const currEl = document.getElementById('div-current');
    const badgeEl = document.getElementById('schema-vout-badge');

    const tolBoxEl = document.getElementById('div-tol-box');
    const winEl = document.getElementById('div-vout-window');
    const spreadEl = document.getElementById('div-vout-spread');
    const r1RangeLbl = document.getElementById('div-r1-range-lbl');
    const r2RangeLbl = document.getElementById('div-r2-range-lbl');

    if (rTot <= 0 || r1 < 0 || r2 < 0) {
        voutEl.textContent = '0.000 V';
        attEl.textContent = 'Attenuazione: ---';
        ratioEl.textContent = '0.0000 (0.00%)';
        currEl.textContent = 'Corrente I: 0.000 mA | Ptot: 0.00 mW';
        if (winEl) winEl.textContent = '0.000 V — 0.000 V';
        if (spreadEl) spreadEl.textContent = '---';
        return;
    }

    const ratio = r2 / rTot;
    const vout = vin * ratio;
    const currentAmps = vin / rTot;
    const pTotWatts = vin * currentAmps;

    // Worst-Case Analysis
    const r1Min = r1 * (1 - t1);
    const r1Max = r1 * (1 + t1);
    const r2Min = r2 * (1 - t2);
    const r2Max = r2 * (1 + t2);

    const denomMin = r1Max + r2Min;
    const denomMax = r1Min + r2Max;

    const voutMin = denomMin > 0 ? vin * (r2Min / denomMin) : 0;
    const voutMax = denomMax > 0 ? vin * (r2Max / denomMax) : 0;

    const lowV = Math.min(voutMin, voutMax);
    const highV = Math.max(voutMin, voutMax);
    const deltaV = highV - lowV;
    const maxDevPct = vout !== 0
        ? Math.max(Math.abs(highV - vout), Math.abs(vout - lowV)) / Math.abs(vout) * 100
        : 0;

    voutEl.textContent = `${vout.toFixed(3)} V`;
    const db = ratio > 0 ? (20 * Math.log10(ratio)).toFixed(2) + ' dB' : '-Inf dB';
    attEl.textContent = `Attenuazione: ${db}`;
    ratioEl.textContent = `${ratio.toFixed(4)} (${(ratio * 100).toFixed(2)}%)`;

    const iStr = Math.abs(currentAmps) >= 1
        ? `${currentAmps.toFixed(3)} A`
        : `${(currentAmps * 1000).toFixed(3)} mA`;
    const pStr = pTotWatts >= 1
        ? `${pTotWatts.toFixed(3)} W`
        : `${(pTotWatts * 1000).toFixed(2)} mW`;
    currEl.textContent = `Corrente I: ${iStr} | Ptot: ${pStr}`;

    const isIdeal = (tol1Pct === 0 && tol2Pct === 0);
    if (winEl && spreadEl && tolBoxEl) {
        if (isIdeal) {
            tolBoxEl.className = 'telemetry-box';
            winEl.className = 'telemetry-value neutral';
            winEl.textContent = `${vout.toFixed(3)} V (Ideale)`;
            spreadEl.textContent = 'Tolleranza 0%: nessuna dispersione (ΔV = 0.0 mV)';
        } else {
            tolBoxEl.className = 'telemetry-box warning';
            winEl.className = 'telemetry-value amber';
            winEl.textContent = `${lowV.toFixed(3)} V — ${highV.toFixed(3)} V`;
            const deltaStr = deltaV >= 1
                ? `${deltaV.toFixed(3)} V`
                : `${(deltaV * 1000).toFixed(1)} mV`;
            spreadEl.textContent = `Finestra ΔV: ${deltaStr} | Scostamento max: ±${maxDevPct.toFixed(2)}%`;
        }
    }

    if (r1RangeLbl) {
        r1RangeLbl.textContent = tol1Pct === 0
            ? 'Ideale'
            : `[${formatOhms(r1Min)} .. ${formatOhms(r1Max)}]`;
    }
    if (r2RangeLbl) {
        r2RangeLbl.textContent = tol2Pct === 0
            ? 'Ideale'
            : `[${formatOhms(r2Min)} .. ${formatOhms(r2Max)}]`;
    }

    if (badgeEl) {
        badgeEl.textContent = isIdeal
            ? `Vout = ${vout.toFixed(3)} V`
            : `Vout = ${vout.toFixed(3)} V [${lowV.toFixed(3)} .. ${highV.toFixed(3)} V]`;
    }

    const svgVin = document.getElementById('svg-vin-txt');
    const svgR1Title = document.getElementById('svg-r1-title');
    const svgR1 = document.getElementById('svg-r1-txt');
    const svgR2Title = document.getElementById('svg-r2-title');
    const svgR2 = document.getElementById('svg-r2-txt');
    const svgVout = document.getElementById('svg-vout-txt');
    const svgVoutWin = document.getElementById('svg-vout-win-txt');

    if (svgVin) svgVin.textContent = `Vin: ${vin}V`;
    if (svgR1Title) svgR1Title.textContent = tol1Pct > 0 ? `R1 (±${tol1Pct}%)` : 'R1';
    if (svgR1) svgR1.textContent = formatOhms(r1);
    if (svgR2Title) svgR2Title.textContent = tol2Pct > 0 ? `R2 (±${tol2Pct}%)` : 'R2';
    if (svgR2) svgR2.textContent = formatOhms(r2);
    if (svgVout) svgVout.textContent = `Vout: ${vout.toFixed(3)} V`;
    if (svgVoutWin) {
        svgVoutWin.textContent = isIdeal
            ? 'Finestra: Ideale (±0%)'
            : `Min ${lowV.toFixed(3)}V | Max ${highV.toFixed(3)}V`;
        svgVoutWin.setAttribute('fill', isIdeal ? '#94a3b8' : '#f59e0b');
    }
}

/* --------------------------------------------------------------------------
   3. CODICE RESISTENZE (THT 4/5 BANDE & SMD)
   -------------------------------------------------------------------------- */
const COLOR_CODES = [
    { name: 'Nero', digit: 0, mult: 1, tol: null, hex: '#1e293b' },
    { name: 'Marrone', digit: 1, mult: 10, tol: 1, hex: '#78350f' },
    { name: 'Rosso', digit: 2, mult: 100, tol: 2, hex: '#dc2626' },
    { name: 'Arancio', digit: 3, mult: 1000, tol: null, hex: '#f97316' },
    { name: 'Giallo', digit: 4, mult: 10000, tol: null, hex: '#eab308' },
    { name: 'Verde', digit: 5, mult: 100000, tol: 0.5, hex: '#16a34a' },
    { name: 'Blu', digit: 6, mult: 1000000, tol: 0.25, hex: '#2563eb' },
    { name: 'Viola', digit: 7, mult: 10000000, tol: 0.1, hex: '#9333ea' },
    { name: 'Grigio', digit: 8, mult: 100000000, tol: 0.05, hex: '#64748b' },
    { name: 'Bianco', digit: 9, mult: 1000000000, tol: null, hex: '#f8fafc' },
    { name: 'Oro', digit: null, mult: 0.1, tol: 5, hex: '#d97706' },
    { name: 'Argento', digit: null, mult: 0.01, tol: 10, hex: '#cbd5e1' }
];

let bandCount = 4;
let selectedBands = [3, 0, 3, 10]; // Default 30 kOhm 5% (Arancio, Nero, Arancio, Oro)

function setBandCount(count) {
    bandCount = count;
    document.getElementById('btn-4band').classList.toggle('active', count === 4);
    document.getElementById('btn-5band').classList.toggle('active', count === 5);

    if (count === 4) {
        selectedBands = [3, 0, 3, 10];
    } else {
        selectedBands = [3, 0, 0, 2, 1];
    }
    renderBandSelectors();
    calcColorCode();
}

function renderBandSelectors() {
    const container = document.getElementById('cc-selectors');
    if (!container) return;

    const labels = bandCount === 4
        ? ['1ª Cifra', '2ª Cifra', 'Moltiplicatore', 'Tolleranza']
        : ['1ª Cifra', '2ª Cifra', '3ª Cifra', 'Moltiplicatore', 'Tolleranza'];

    container.innerHTML = labels.map((lbl, idx) => {
        const isDigit = (bandCount === 4 && idx < 2) || (bandCount === 5 && idx < 3);
        const isTol = idx === bandCount - 1;

        const options = COLOR_CODES.map((c, cIdx) => {
            if (isDigit && c.digit === null) return '';
            if (isTol && c.tol === null) return '';
            const extra = isDigit ? `(${c.digit})` : (isTol ? `(±${c.tol}%)` : `(×${c.mult})`);
            return `<option value="${cIdx}" ${selectedBands[idx] === cIdx ? 'selected' : ''}>${c.name} ${extra}</option>`;
        }).join('');

        return `
            <div class="input-card">
                <label>
                    <span>${lbl}</span>
                    <span class="color-dot" style="background:${COLOR_CODES[selectedBands[idx]].hex};"></span>
                </label>
                <select onchange="onBandChange(${idx}, this.value)">${options}</select>
            </div>
        `;
    }).join('');
}

function onBandChange(bandIdx, colorIdx) {
    selectedBands[bandIdx] = parseInt(colorIdx, 10);
    renderBandSelectors();
    calcColorCode();
}

function calcColorCode() {
    let digits = 0;
    let mult = 1;
    let tol = 5;

    if (bandCount === 4) {
        digits = COLOR_CODES[selectedBands[0]].digit * 10 + COLOR_CODES[selectedBands[1]].digit;
        mult = COLOR_CODES[selectedBands[2]].mult;
        tol = COLOR_CODES[selectedBands[3]].tol;
    } else {
        digits = COLOR_CODES[selectedBands[0]].digit * 100 +
                 COLOR_CODES[selectedBands[1]].digit * 10 +
                 COLOR_CODES[selectedBands[2]].digit;
        mult = COLOR_CODES[selectedBands[3]].mult;
        tol = COLOR_CODES[selectedBands[4]].tol;
    }

    const ohms = digits * mult;
    const minOhms = ohms * (1 - tol / 100);
    const maxOhms = ohms * (1 + tol / 100);

    document.getElementById('cc-nominal').textContent = formatOhms(ohms);
    document.getElementById('cc-exact').textContent = `${formatNumber(ohms, 4)} Ohm`;
    document.getElementById('cc-tolerance').textContent = `±${tol}%`;
    document.getElementById('cc-range').textContent = `Min: ${formatOhms(minOhms)} | Max: ${formatOhms(maxOhms)}`;
    document.getElementById('cc-badge').textContent = `${formatOhms(ohms)} ±${tol}%`;

    drawAxialResistor();
}

/* --------------------------------------------------------------------------
   COMPONENTE ASSIALE A BANDE (condiviso resistenze / induttori)
   Le bande sono <rect class="cc-band" data-band="N"> persistenti: i cambi di
   colore aggiornano solo style.fill (proprietà animabile con transition).
   Una banda con colore null diventa trasparente (si vede il corpo).
   -------------------------------------------------------------------------- */
function setAxialBandColors(svg, colors) {
    if (!svg) return;
    svg.querySelectorAll('.cc-band').forEach(rect => {
        const idx = parseInt(rect.dataset.band, 10);
        const hex = colors[idx] || null;
        rect.style.fill = hex || 'transparent';
        rect.classList.toggle('cc-band-empty', !hex);
    });
}

// Corpo e bande del resistore: ricreati solo quando cambia il numero di bande (4 <-> 5)
function buildAxialResistor(svg) {
    const xPositions = bandCount === 4 ? [155, 190, 225, 295] : [145, 175, 205, 235, 300];
    const bandsSvg = xPositions.map((x, idx) =>
        `<rect class="cc-band" data-band="${idx}" x="${x}" y="34" width="14" height="52"/>`
    ).join('');

    svg.innerHTML = `
        <line class="cc-lead" x1="20" y1="60" x2="115" y2="60"/>
        <line class="cc-lead" x1="345" y1="60" x2="440" y2="60"/>
        <rect x="115" y="34" width="230" height="52" rx="14" fill="#d6b88d" stroke="#856840" stroke-width="2"/>
        ${bandsSvg}
    `;
    svg.dataset.bandCount = String(bandCount);
}

function drawAxialResistor() {
    const svg = document.getElementById('resistor-axial-svg');
    if (!svg) return;

    if (svg.dataset.bandCount !== String(bandCount)) buildAxialResistor(svg);
    setAxialBandColors(svg, selectedBands.map(cIdx => COLOR_CODES[cIdx].hex));
}

// DECODIFICA SMD
const EIA96_TABLE = [
    100,102,105,107,110,113,115,118,121,124,127,130,133,137,140,143,147,150,154,158,162,165,169,174,
    178,182,187,191,196,200,205,210,215,221,226,232,237,243,249,255,261,267,274,280,287,294,301,309,
    316,324,332,340,348,357,365,374,383,392,402,412,422,432,442,453,464,475,487,499,511,523,536,549,
    562,576,590,604,619,634,649,665,681,698,715,732,750,768,787,806,825,845,866,887,909,931,953,976
];

const EIA96_MULT = {
    Z: 0.001, Y: 0.01, R: 0.01, X: 0.1, S: 0.1,
    A: 1, B: 10, H: 10, C: 100, D: 1000, E: 10000, F: 100000
};

function setSMD(code) {
    document.getElementById('smd-input').value = code;
    decodeSMD();
}

function decodeSMD() {
    const input = document.getElementById('smd-input');
    if (!input) return;
    const raw = input.value.trim().toUpperCase();

    const valEl = document.getElementById('smd-value');
    const exactEl = document.getElementById('smd-exact');
    const stdEl = document.getElementById('smd-standard');
    const formEl = document.getElementById('smd-formula');
    const badgeEl = document.getElementById('smd-badge');

    drawSmdResistor(raw || '---');

    if (!raw) {
        valEl.textContent = '---';
        exactEl.textContent = 'Inserisci codice stampato';
        stdEl.textContent = 'In attesa';
        formEl.textContent = '---';
        return;
    }

    if (/^0+$/.test(raw)) {
        valEl.textContent = '0.00 Ohm (Jumper)';
        exactEl.textContent = 'Ponticello 0 Ohm';
        stdEl.textContent = 'Zero-Ohm Link';
        formEl.textContent = 'Continuità diretta';
        badgeEl.textContent = '0 Ohm Jumper';
        return;
    }

    // EIA-96 (resistori 1%): 2 cifre 01-96 = indice nella serie E96, lettera = moltiplicatore.
    // R = (valore E96) × moltiplicatore lettera, es. 68C -> 499 × 100 = 49.9 kOhm.
    // Va controllato PRIMA della notazione R: "NNR" (NN = 01-96) è un EIA-96 valido
    // con R = ×0.01 (es. 68R -> 4.99 Ohm), non "NN Ohm".
    if (/^(0[1-9]|[1-8][0-9]|9[0-6])[A-Z]$/.test(raw)) {
        const idx = parseInt(raw.slice(0, 2), 10) - 1;
        const letter = raw[2];
        if (EIA96_MULT[letter] !== undefined) {
            const base = EIA96_TABLE[idx];
            const ohms = base * EIA96_MULT[letter];
            valEl.textContent = formatOhms(ohms);
            exactEl.textContent = `${formatNumber(ohms, 4)} Ohm`;
            stdEl.textContent = 'EIA-96 (1%)';
            let formula = `Codice ${raw.slice(0, 2)} (${base}) × ${EIA96_MULT[letter]}`;
            if (letter === 'R') {
                // Ambiguità: su alcune distinte "NNR" indica NN Ohm in notazione R
                const altOhms = parseInt(raw.slice(0, 2), 10);
                formula += ` · letto come EIA-96; in notazione R sarebbe ${formatNumber(altOhms)} Ohm`;
            }
            formEl.textContent = formula;
            badgeEl.textContent = `${formatOhms(ohms)} (1%)`;
            return;
        }
    }

    // Notazione R: la R sostituisce la virgola decimale (4R7 = 4.7 Ohm, R22 = 0.22 Ohm).
    // Include anche "00R" e "97R"-"99R", che non sono codici EIA-96 validi.
    if (/^[0-9]*R[0-9]+$/.test(raw) || /^[0-9]+R[0-9]*$/.test(raw)) {
        const ohms = parseFloat(raw.replace('R', '.'));
        valEl.textContent = formatOhms(ohms);
        exactEl.textContent = `${ohms} Ohm`;
        stdEl.textContent = 'Notazione Decimale R';
        formEl.textContent = `R indica la virgola decimale`;
        badgeEl.textContent = formatOhms(ohms);
        return;
    }

    if (/^[0-9]{3}$/.test(raw)) {
        const sig = parseInt(raw.slice(0, 2), 10);
        const exp = parseInt(raw[2], 10);
        const ohms = sig * Math.pow(10, exp);
        valEl.textContent = formatOhms(ohms);
        exactEl.textContent = `${formatNumber(ohms)} Ohm`;
        stdEl.textContent = '3 Cifre (5%)';
        formEl.textContent = `${sig} × 10^${exp} Ohm`;
        badgeEl.textContent = formatOhms(ohms);
        return;
    }

    if (/^[0-9]{4}$/.test(raw)) {
        const sig = parseInt(raw.slice(0, 3), 10);
        const exp = parseInt(raw[3], 10);
        const ohms = sig * Math.pow(10, exp);
        valEl.textContent = formatOhms(ohms);
        exactEl.textContent = `${formatNumber(ohms)} Ohm`;
        stdEl.textContent = '4 Cifre (1%)';
        formEl.textContent = `${sig} × 10^${exp} Ohm`;
        badgeEl.textContent = formatOhms(ohms);
        return;
    }

    valEl.textContent = 'Codice non riconosciuto';
    exactEl.textContent = 'Verifica la marcatura';
    stdEl.textContent = 'Formato sconosciuto';
    formEl.textContent = 'Esempi validi: 103, 4702, 4R7, 01C';
}

function drawSmdResistor(label) {
    const svg = document.getElementById('resistor-smd-svg');
    if (!svg) return;

    svg.innerHTML = `
        <rect x="85" y="30" width="35" height="70" rx="4" fill="#cbd5e1"/>
        <rect x="260" y="30" width="35" height="70" rx="4" fill="#cbd5e1"/>
        <rect x="115" y="30" width="150" height="70" fill="#111827" stroke="#334155" stroke-width="2"/>
        <text x="190" y="74" fill="#f8fafc" font-family="monospace" font-size="26" font-weight="bold" text-anchor="middle" letter-spacing="2">${label}</text>
    `;
}

/* --------------------------------------------------------------------------
   4. FILTRI PASSIVI (RC, RL, LC, RLC) + BODE + OSCILLOSCOPIO
   -------------------------------------------------------------------------- */
let rlcTopology = 'RC';
let rlcFilterType = 'LP';
let simWaveType = 'sine';

function setRlcTopology(top) {
    rlcTopology = top;
    ['rc', 'rl', 'lc', 'rlc'].forEach(t => {
        document.getElementById(`rlc-top-${t}`).classList.toggle('active', t.toUpperCase() === top);
    });

    document.getElementById('rlc-card-r').style.display = (top === 'LC') ? 'none' : 'flex';
    document.getElementById('rlc-card-l').style.display = (top === 'RL' || top === 'LC' || top === 'RLC') ? 'flex' : 'none';
    document.getElementById('rlc-card-c').style.display = (top === 'RC' || top === 'LC' || top === 'RLC') ? 'flex' : 'none';

    const bpBtn = document.getElementById('rlc-btn-bp');
    if (top === 'RLC') {
        bpBtn.style.display = 'inline-block';
    } else {
        bpBtn.style.display = 'none';
        if (rlcFilterType === 'BP') rlcFilterType = 'LP';
    }

    setRlcFilterType(rlcFilterType);
}

function setRlcFilterType(ftype) {
    rlcFilterType = ftype;
    ['lp', 'hp', 'bp'].forEach(f => {
        document.getElementById(`rlc-btn-${f}`).classList.toggle('active', f.toUpperCase() === ftype);
    });
    calcRLC();
}

function setSimWave(w) {
    simWaveType = w;
    ['sine', 'square', 'triangle'].forEach(t => {
        document.getElementById(`sim-wave-${t}`).classList.toggle('active', t === w);
    });
    calcRLC();
}

function syncSimFreqToCutoff() {
    const fc = getCutoffFreq();
    if (fc <= 0) return;
    if (fc >= 1e6) {
        document.getElementById('sim-freq').value = (fc / 1e6).toFixed(3);
        document.getElementById('sim-ufreq').value = '1000000';
    } else if (fc >= 1e3) {
        document.getElementById('sim-freq').value = (fc / 1e3).toFixed(3);
        document.getElementById('sim-ufreq').value = '1000';
    } else {
        document.getElementById('sim-freq').value = fc.toFixed(2);
        document.getElementById('sim-ufreq').value = '1';
    }
    calcRLC();
}

function getCutoffFreq() {
    const r = (parseFloat(document.getElementById('rlc-r')?.value) || 0) * (parseFloat(document.getElementById('rlc-ur')?.value) || 1);
    const l = (parseFloat(document.getElementById('rlc-l')?.value) || 0) * (parseFloat(document.getElementById('rlc-ul')?.value) || 1);
    const c = (parseFloat(document.getElementById('rlc-c')?.value) || 0) * (parseFloat(document.getElementById('rlc-uc')?.value) || 1);

    if (rlcTopology === 'RC' && r > 0 && c > 0) return 1 / (2 * Math.PI * r * c);
    if (rlcTopology === 'RL' && r > 0 && l > 0) return r / (2 * Math.PI * l);
    if ((rlcTopology === 'LC' || rlcTopology === 'RLC') && l > 0 && c > 0) return 1 / (2 * Math.PI * Math.sqrt(l * c));
    return 0;
}

function evalTransferH(f, fc, r, l, c) {
    if (fc <= 0 || f <= 0) return { mag: 1, phase: 0 };
    const w = 2 * Math.PI * f;

    if (rlcTopology === 'RC') {
        const wc = 1 / (r * c);
        if (rlcFilterType === 'LP') {
            return { mag: 1 / Math.sqrt(1 + Math.pow(w / wc, 2)), phase: -Math.atan(w / wc) };
        } else {
            return { mag: (w / wc) / Math.sqrt(1 + Math.pow(w / wc, 2)), phase: Math.PI / 2 - Math.atan(w / wc) };
        }
    }

    if (rlcTopology === 'RL') {
        const wc = r / l;
        if (rlcFilterType === 'LP') {
            return { mag: 1 / Math.sqrt(1 + Math.pow(w / wc, 2)), phase: -Math.atan(w / wc) };
        } else {
            return { mag: (w / wc) / Math.sqrt(1 + Math.pow(w / wc, 2)), phase: Math.PI / 2 - Math.atan(w / wc) };
        }
    }

    const w0 = 1 / Math.sqrt(l * c);
    const z0 = Math.sqrt(l / c);
    const q = (rlcTopology === 'LC' || r <= 0) ? 10 : (z0 / r);
    const u = w / w0;
    const realDen = 1 - u * u;
    const imagDen = u / q;
    const denMag = Math.sqrt(realDen * realDen + imagDen * imagDen);
    const denPhase = Math.atan2(imagDen, realDen);

    if (rlcFilterType === 'LP') {
        return { mag: 1 / denMag, phase: -denPhase };
    } else if (rlcFilterType === 'HP') {
        return { mag: (u * u) / denMag, phase: Math.PI - denPhase };
    } else {
        return { mag: (u / q) / denMag, phase: Math.PI / 2 - denPhase };
    }
}

function calcRLC() {
    const r = (parseFloat(document.getElementById('rlc-r')?.value) || 0) * (parseFloat(document.getElementById('rlc-ur')?.value) || 1);
    const l = (parseFloat(document.getElementById('rlc-l')?.value) || 0) * (parseFloat(document.getElementById('rlc-ul')?.value) || 1);
    const c = (parseFloat(document.getElementById('rlc-c')?.value) || 0) * (parseFloat(document.getElementById('rlc-uc')?.value) || 1);

    const fc = getCutoffFreq();
    const f0El = document.getElementById('rlc-f0-val');
    const w0El = document.getElementById('rlc-w0-sub');
    const midEl = document.getElementById('rlc-q-val');
    const dampEl = document.getElementById('rlc-damping-sub');
    const bwEl = document.getElementById('rlc-bw-val');
    const z0El = document.getElementById('rlc-z0-sub');

    if (!f0El || fc <= 0) return;

    const wc = 2 * Math.PI * fc;
    const period = 1 / fc;
    f0El.textContent = formatHz(fc);
    w0El.textContent = `wc = ${wc.toFixed(1)} rad/s | T = ${(period * 1e6).toFixed(1)} µs`;

    const typeName = rlcFilterType === 'LP' ? 'Passa Basso' : (rlcFilterType === 'HP' ? 'Passa Alto' : 'Passa Banda');
    const orderTxt = (rlcTopology === 'RC' || rlcTopology === 'RL') ? '1° Ordine' : '2° Ordine';
    document.getElementById('rlc-schema-title').textContent = `Topologia ${rlcTopology} ${typeName} (${orderTxt})`;
    document.getElementById('rlc-bode-badge').textContent = `fc = ${formatHz(fc)}`;

    if (rlcTopology === 'RC') {
        const tau = r * c;
        document.getElementById('rlc-f0-label').textContent = 'Frequenza di Taglio (-3 dB)';
        document.getElementById('rlc-mid-label').textContent = 'Costante di Tempo (tau = R·C)';
        midEl.textContent = `tau = ${(tau * 1e6).toFixed(2)} µs`;
        dampEl.textContent = 'Carica 63.2% in 1 tau | 99.3% in 5 tau';
        bwEl.textContent = `Xc = R = ${formatOhms(r)}`;
        z0El.textContent = 'Attenuazione: -20 dB/decade (-6 dB/ottava)';
        document.getElementById('rlc-schema-badge').textContent = '-20 dB/dec';
    } else if (rlcTopology === 'RL') {
        const tau = l / r;
        document.getElementById('rlc-f0-label').textContent = 'Frequenza di Taglio (-3 dB)';
        document.getElementById('rlc-mid-label').textContent = 'Costante di Tempo (tau = L/R)';
        midEl.textContent = `tau = ${(tau * 1e6).toFixed(2)} µs`;
        dampEl.textContent = 'Transitorio 63.2% in 1 tau | 99.3% in 5 tau';
        bwEl.textContent = `XL = R = ${formatOhms(r)}`;
        z0El.textContent = 'Attenuazione: -20 dB/decade (-6 dB/ottava)';
        document.getElementById('rlc-schema-badge').textContent = '-20 dB/dec';
    } else {
        const z0 = Math.sqrt(l / c);
        const q = (rlcTopology === 'LC' || r <= 0) ? Infinity : (z0 / r);
        document.getElementById('rlc-f0-label').textContent = 'Frequenza di Risonanza (f0)';
        document.getElementById('rlc-mid-label').textContent = 'Fattore di Merito (Q) & Smorzamento';
        midEl.textContent = isFinite(q) ? `Q = ${q.toFixed(2)} (zeta = ${(1 / (2 * q)).toFixed(3)})` : 'Q = Inf (Senza perdite)';
        dampEl.textContent = !isFinite(q) ? 'Risonanza ideale non smorzata' : (q > 0.707 ? 'Sottosmorzato (picco di risonanza)' : 'Sovrasmorzato');
        const bw = isFinite(q) ? (fc / q) : 0;
        bwEl.textContent = isFinite(q) ? `BW = ${formatHz(bw)} | Z0 = ${formatOhms(z0)}` : `Z0 = ${formatOhms(z0)}`;
        z0El.textContent = 'Attenuazione fuori banda: -40 dB/decade';
        document.getElementById('rlc-schema-badge').textContent = '-40 dB/dec';
    }

    drawFilterTopologySvg(r, l, c);
    drawBodeSvg(fc, r, l, c);
    drawScopeSvg(fc, r, l, c);
}

function drawFilterTopologySvg(r, l, c) {
    const svg = document.getElementById('rlc-circuit-svg');
    if (!svg) return;

    let seriesLabel = formatOhms(r);
    let shuntLabel = formatFarads(c);

    if (rlcTopology === 'RC' && rlcFilterType === 'HP') {
        seriesLabel = formatFarads(c);
        shuntLabel = formatOhms(r);
    } else if (rlcTopology === 'RL') {
        seriesLabel = rlcFilterType === 'LP' ? formatHenries(l) : formatOhms(r);
        shuntLabel = rlcFilterType === 'LP' ? formatOhms(r) : formatHenries(l);
    } else if (rlcTopology === 'LC' || rlcTopology === 'RLC') {
        seriesLabel = rlcFilterType === 'LP' ? formatHenries(l) : formatFarads(c);
        shuntLabel = rlcFilterType === 'LP' ? formatFarads(c) : formatHenries(l);
    }

    svg.innerHTML = `
        <circle cx="40" cy="60" r="4" fill="#38bdf8"/>
        <text x="40" y="45" fill="#f8fafc" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle">Vin</text>
        <line x1="40" y1="60" x2="95" y2="60" stroke="#94a3b8" stroke-width="2"/>

        <rect x="95" y="48" width="76" height="24" rx="3" fill="#0e131f" stroke="#38bdf8" stroke-width="2"/>
        <text x="133" y="40" fill="#38bdf8" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle">${seriesLabel}</text>

        <line x1="171" y1="60" x2="320" y2="60" stroke="#10b981" stroke-width="2"/>
        <circle cx="235" cy="60" r="3.5" fill="#10b981"/>
        <circle cx="320" cy="60" r="4" fill="#10b981"/>
        <text x="320" y="45" fill="#10b981" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle">Vout</text>

        <line x1="235" y1="60" x2="235" y2="85" stroke="#94a3b8" stroke-width="2"/>
        <rect x="218" y="85" width="34" height="52" rx="3" fill="#0e131f" stroke="#38bdf8" stroke-width="2"/>
        <text x="262" y="115" fill="#38bdf8" font-family="monospace" font-size="11" font-weight="bold">${shuntLabel}</text>
        <line x1="235" y1="137" x2="235" y2="162" stroke="#94a3b8" stroke-width="2"/>

        <line x1="220" y1="162" x2="250" y2="162" stroke="#94a3b8" stroke-width="2"/>
        <line x1="225" y1="167" x2="245" y2="167" stroke="#94a3b8" stroke-width="1.5"/>
        <line x1="230" y1="172" x2="240" y2="172" stroke="#94a3b8" stroke-width="1"/>
    `;
}

function drawBodeSvg(fc, r, l, c) {
    const svg = document.getElementById('rlc-bode-svg');
    if (!svg) return;

    const w = 440, h = 195;
    const padL = 46, padR = 20, padT = 20, padB = 30;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    let pts = '';
    const steps = 80;
    for (let i = 0; i <= steps; i++) {
        const expOffset = -2 + (4 * i) / steps; // da 0.01*fc a 100*fc
        const f = fc * Math.pow(10, expOffset);
        const { mag } = evalTransferH(f, fc, r, l, c);
        const db = Math.max(-45, Math.min(15, 20 * Math.log10(Math.max(1e-5, mag))));
        const x = padL + (i / steps) * plotW;
        const y = padT + ((15 - db) / 60) * plotH;
        pts += `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)} `;
    }

    const fcX = padL + plotW / 2;
    const db0Y = padT + (15 / 60) * plotH;
    const db3Y = padT + (18 / 60) * plotH;

    svg.innerHTML = `
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${h - padB}" stroke="#475569" stroke-width="1.5"/>
        <line x1="${padL}" y1="${db0Y}" x2="${w - padR}" y2="${db0Y}" stroke="#334155" stroke-dasharray="3 3"/>
        <line x1="${padL}" y1="${db3Y}" x2="${w - padR}" y2="${db3Y}" stroke="#f59e0b" stroke-dasharray="2 3" opacity="0.6"/>
        <line x1="${fcX}" y1="${padT}" x2="${fcX}" y2="${h - padB}" stroke="#38bdf8" stroke-dasharray="3 3" opacity="0.7"/>

        <text x="${padL - 6}" y="${db0Y + 4}" fill="#94a3b8" font-family="monospace" font-size="10" text-anchor="end">0dB</text>
        <text x="${padL - 6}" y="${db3Y + 4}" fill="#f59e0b" font-family="monospace" font-size="9" text-anchor="end">-3dB</text>
        <text x="${fcX}" y="${h - 10}" fill="#38bdf8" font-family="monospace" font-size="10" font-weight="bold" text-anchor="middle">fc</text>

        <path d="${pts}" fill="none" stroke="#10b981" stroke-width="2.5"/>
    `;
}

function drawScopeSvg(fc, r, l, c) {
    const svg = document.getElementById('rlc-scope-svg');
    if (!svg) return;

    const fsig = (parseFloat(document.getElementById('sim-freq')?.value) || 1) * (parseFloat(document.getElementById('sim-ufreq')?.value) || 1);
    const vp = parseFloat(document.getElementById('sim-vp')?.value) || 5;

    const ratioBadge = document.getElementById('sim-ratio-badge');
    if (ratioBadge && fc > 0) ratioBadge.textContent = `f_sig / fc = ${(fsig / fc).toFixed(2)}`;

    const periodUs = fsig > 0 ? (1e6 / fsig) : 0;
    document.getElementById('sim-in-stats').textContent = `${vp.toFixed(3)} Vp | ${(vp / Math.SQRT2).toFixed(3)} Vrms`;
    document.getElementById('sim-period-sub').textContent = `Periodo T = ${periodUs.toFixed(1)} µs | 3 cicli visualizzati`;

    const w = 840, h = 230;
    const midY = h / 2;
    const ampPx = 85;
    const samples = 240;
    const cycles = 3;

    let pathIn = '';
    let pathOut = '';
    let maxOut = 0;

    for (let i = 0; i <= samples; i++) {
        const phase = (i / samples) * cycles * 2 * Math.PI;
        const x = 30 + (i / samples) * (w - 60);

        let vinVal = 0;
        let voutVal = 0;

        if (simWaveType === 'sine') {
            vinVal = vp * Math.sin(phase);
            const { mag, phase: dPhi } = evalTransferH(fsig, fc, r, l, c);
            voutVal = vp * mag * Math.sin(phase + dPhi);
        } else {
            // Sintesi di Fourier (prime 9 armoniche dispari) per onda quadra/triangolare
            for (let k = 1; k <= 17; k += 2) {
                const harmAmp = simWaveType === 'square'
                    ? (4 / (Math.PI * k))
                    : (8 / (Math.PI * Math.PI * k * k)) * (((k - 1) / 2) % 2 === 0 ? 1 : -1);
                vinVal += vp * harmAmp * Math.sin(k * phase);
                const { mag, phase: dPhi } = evalTransferH(k * fsig, fc, r, l, c);
                voutVal += vp * harmAmp * mag * Math.sin(k * phase + dPhi);
            }
        }

        if (Math.abs(voutVal) > maxOut) maxOut = Math.abs(voutVal);

        const yIn = midY - (vinVal / Math.max(0.01, vp)) * ampPx;
        const yOut = midY - (voutVal / Math.max(0.01, vp)) * ampPx;

        pathIn += `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yIn.toFixed(1)} `;
        pathOut += `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yOut.toFixed(1)} `;
    }

    const attRatio = vp > 0 ? (maxOut / vp) : 0;
    const attDb = attRatio > 0 ? (20 * Math.log10(attRatio)).toFixed(2) : '-Inf';
    document.getElementById('sim-out-stats').textContent = `${maxOut.toFixed(3)} Vp | ${(maxOut / Math.SQRT2).toFixed(3)} Vrms`;
    document.getElementById('sim-atten-sub').textContent = `Rapporto Vout/Vin = ${attRatio.toFixed(3)} (${attDb} dB)`;

    svg.innerHTML = `
        <line x1="30" y1="${midY}" x2="${w - 30}" y2="${midY}" stroke="#475569" stroke-width="1.2"/>
        <line x1="30" y1="${midY - ampPx}" x2="${w - 30}" y2="${midY - ampPx}" stroke="#334155" stroke-dasharray="3 3"/>
        <line x1="30" y1="${midY + ampPx}" x2="${w - 30}" y2="${midY + ampPx}" stroke="#334155" stroke-dasharray="3 3"/>
        <path d="${pathIn}" fill="none" stroke="#38bdf8" stroke-width="1.8" opacity="0.85"/>
        <path d="${pathOut}" fill="none" stroke="#10b981" stroke-width="2.6"/>
    `;
}

// INIZIALIZZAZIONE MODULI PASSIVI
renderBranches();
calcDivider();
renderBandSelectors();
calcColorCode();
decodeSMD();
calcRLC();