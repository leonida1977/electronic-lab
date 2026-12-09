/* ==========================================================================
   MODULO LED: CALCOLO RESISTENZA SERIE, SIMULAZIONE LUMINOSITÀ & DATABASE
   ========================================================================== */

const LED_DB = [
    {
        part: 'WP7113ID',
        mfg: 'Kingbright',
        color: 'Rosso (627 nm)',
        hex: '#ef4444',
        pkg: 'T-1 3/4 (5mm)',
        vf: 2.0,
        if_typ: 20,
        if_max: 30,
        iv: '30 mcd',
        ds: 'https://www.kingbrightusa.com/images/catalog/SPEC/WP7113ID.pdf',
        notes: 'LED standard diffuso rosso da 5mm per indicazione di stato'
    },
    {
        part: 'WP7113GD',
        mfg: 'Kingbright',
        color: 'Verde (565 nm)',
        hex: '#22c55e',
        pkg: 'T-1 3/4 (5mm)',
        vf: 2.2,
        if_typ: 20,
        if_max: 25,
        iv: '25 mcd',
        ds: 'https://www.kingbrightusa.com/images/catalog/SPEC/WP7113GD.pdf',
        notes: 'LED standard diffuso verde da 5mm'
    },
    {
        part: 'WP7113YD',
        mfg: 'Kingbright',
        color: 'Giallo (590 nm)',
        hex: '#eab308',
        pkg: 'T-1 3/4 (5mm)',
        vf: 2.1,
        if_typ: 20,
        if_max: 30,
        iv: '20 mcd',
        ds: 'https://www.kingbrightusa.com/images/catalog/SPEC/WP7113YD.pdf',
        notes: 'LED standard diffuso giallo da 5mm'
    },
    {
        part: 'WP7113QBC/D',
        mfg: 'Kingbright',
        color: 'Blu (465 nm)',
        hex: '#3b82f6',
        pkg: 'T-1 3/4 (5mm)',
        vf: 3.3,
        if_typ: 20,
        if_max: 30,
        iv: '1000 mcd',
        ds: 'https://www.kingbrightusa.com/images/catalog/SPEC/WP7113QBC-D.pdf',
        notes: 'LED InGaN blu alta luminosità 5mm water-clear'
    },
    {
        part: 'WP7113PWC/A',
        mfg: 'Kingbright',
        color: 'Bianco Freddo',
        hex: '#f8fafc',
        pkg: 'T-1 3/4 (5mm)',
        vf: 3.2,
        if_typ: 20,
        if_max: 30,
        iv: '2800 mcd',
        ds: 'https://www.kingbrightusa.com/images/catalog/SPEC/WP7113PWC-A.pdf',
        notes: 'LED bianco ad alta intensità luminosa 5mm'
    },
    {
        part: 'TLHR4400',
        mfg: 'Vishay',
        color: 'Rosso (635 nm)',
        hex: '#ef4444',
        pkg: 'T-1 (3mm)',
        vf: 2.0,
        if_typ: 10,
        if_max: 20,
        iv: '10 mcd',
        ds: 'https://www.vishay.com/docs/83006/tlhr440.pdf',
        notes: 'LED compatto 3mm diffuso per pannelli frontali'
    },
    {
        part: 'TLHG4400',
        mfg: 'Vishay',
        color: 'Verde (562 nm)',
        hex: '#22c55e',
        pkg: 'T-1 (3mm)',
        vf: 2.4,
        if_typ: 10,
        if_max: 20,
        iv: '12 mcd',
        ds: 'https://www.vishay.com/docs/83006/tlhr440.pdf',
        notes: 'LED compatto 3mm verde diffuso'
    },
    {
        part: 'TLHY4400',
        mfg: 'Vishay',
        color: 'Giallo (585 nm)',
        hex: '#eab308',
        pkg: 'T-1 (3mm)',
        vf: 2.4,
        if_typ: 10,
        if_max: 20,
        iv: '10 mcd',
        ds: 'https://www.vishay.com/docs/83006/tlhr440.pdf',
        notes: 'LED compatto 3mm giallo diffuso'
    },
    {
        part: '150060RS75000',
        mfg: 'Wurth Elektronik',
        color: 'Rosso (625 nm)',
        hex: '#ef4444',
        pkg: 'SMD 0603',
        vf: 2.0,
        if_typ: 20,
        if_max: 30,
        iv: '120 mcd',
        ds: 'https://www.we-online.com/components/products/datasheet/150060RS75000.pdf',
        notes: 'WL-SMCW SMD 0603 rosso mono-colore per PCB'
    },
    {
        part: '150060VS75000',
        mfg: 'Wurth Elektronik',
        color: 'Verde (570 nm)',
        hex: '#22c55e',
        pkg: 'SMD 0603',
        vf: 2.0,
        if_typ: 20,
        if_max: 30,
        iv: '45 mcd',
        ds: 'https://www.we-online.com/components/products/datasheet/150060VS75000.pdf',
        notes: 'WL-SMCW SMD 0603 verde standard'
    },
    {
        part: '150060BS75000',
        mfg: 'Wurth Elektronik',
        color: 'Blu (470 nm)',
        hex: '#3b82f6',
        pkg: 'SMD 0603',
        vf: 3.2,
        if_typ: 20,
        if_max: 30,
        iv: '150 mcd',
        ds: 'https://www.we-online.com/components/products/datasheet/150060BS75000.pdf',
        notes: 'WL-SMCW SMD 0603 blu InGaN'
    },
    {
        part: '150080GS75000',
        mfg: 'Wurth Elektronik',
        color: 'Verde Puro (525 nm)',
        hex: '#10b981',
        pkg: 'SMD 0805',
        vf: 3.2,
        if_typ: 20,
        if_max: 30,
        iv: '450 mcd',
        ds: 'https://www.we-online.com/components/products/datasheet/150080GS75000.pdf',
        notes: 'WL-SMCW SMD 0805 verde puro alta efficienza'
    },
    {
        part: 'LTST-C190KRKT',
        mfg: 'Lite-On',
        color: 'Rosso (631 nm)',
        hex: '#ef4444',
        pkg: 'SMD 0603',
        vf: 2.0,
        if_typ: 20,
        if_max: 30,
        iv: '80 mcd',
        ds: 'https://optoelectronics.liteon.com/upload/download/DS-22-99-0238/LTST-C190KRKT.pdf',
        notes: 'Chip LED SMD 0603 ultrasottile AlInGaP rosso'
    },
    {
        part: 'LTST-C190KGKT',
        mfg: 'Lite-On',
        color: 'Verde (571 nm)',
        hex: '#22c55e',
        pkg: 'SMD 0603',
        vf: 2.0,
        if_typ: 20,
        if_max: 30,
        iv: '50 mcd',
        ds: 'https://optoelectronics.liteon.com/upload/download/DS-22-99-0242/LTST-C190KGKT.pdf',
        notes: 'Chip LED SMD 0603 verde AlInGaP'
    },
    {
        part: 'LTST-C191TBKT',
        mfg: 'Lite-On',
        color: 'Blu (468 nm)',
        hex: '#3b82f6',
        pkg: 'SMD 0603',
        vf: 3.3,
        if_typ: 20,
        if_max: 20,
        iv: '110 mcd',
        ds: 'https://optoelectronics.liteon.com/upload/download/DS22-2000-232/LTST-C191TBKT.pdf',
        notes: 'Chip LED SMD 0603 blu InGaN'
    },
    {
        part: 'LG R971-KN-1',
        mfg: 'OSRAM',
        color: 'Verde (570 nm)',
        hex: '#22c55e',
        pkg: 'SMD 0805 (SMARTLED)',
        vf: 2.0,
        if_typ: 20,
        if_max: 25,
        iv: '25 mcd',
        ds: 'https://look.ams-osram.com/m/3e6a322d6c459853/original/LG-R971.pdf',
        notes: 'SMARTLED 0805 verde industriale'
    },
    {
        part: 'LS R976-NR-1',
        mfg: 'OSRAM',
        color: 'Super Rosso (633 nm)',
        hex: '#ef4444',
        pkg: 'SMD 0805 (SMARTLED)',
        vf: 1.9,
        if_typ: 20,
        if_max: 30,
        iv: '90 mcd',
        ds: 'https://look.ams-osram.com/m/1850819863578283/original/LS-R976.pdf',
        notes: 'SMARTLED 0805 super rosso AlInGaP'
    },
    {
        part: 'HLMP-EG08-YZ000',
        mfg: 'Broadcom',
        color: 'Rosso (626 nm)',
        hex: '#ef4444',
        pkg: 'T-1 3/4 (5mm)',
        vf: 1.9,
        if_typ: 20,
        if_max: 50,
        iv: '11500 mcd',
        ds: 'https://docs.broadcom.com/doc/AV02-1519EN',
        notes: 'LED 5mm ad altissima intensità per segnaletica esterna'
    },
    {
        part: 'C503B-BAN-CY0C0461',
        mfg: 'Cree LED',
        color: 'Blu (470 nm)',
        hex: '#3b82f6',
        pkg: 'T-1 3/4 (5mm)',
        vf: 3.2,
        if_typ: 20,
        if_max: 30,
        iv: '4180 mcd',
        ds: 'https://downloads.cree-led.com/files/ds/x/C503B-BAS-BAN-BCS-BCN-RBS-RBN-RCS-RCN.pdf',
        notes: 'LED 5mm ovale/tondo alta luminosità per display'
    },
    {
        part: 'TSAL6200',
        mfg: 'Vishay',
        color: 'Infrarosso IR (940 nm)',
        hex: '#a855f7',
        pkg: 'T-1 3/4 (5mm)',
        vf: 1.35,
        if_typ: 100,
        if_max: 100,
        iv: '72 mW/sr',
        ds: 'https://www.vishay.com/docs/81010/tsal6200.pdf',
        notes: 'Emettitore IR ad alta potenza per telecomandi e barriere ottiche'
    }
];

const E24_BASE = [1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1];
let selectedLedPart = null;
let ledPowerOn = true;

function toggleLedPower() {
    ledPowerOn = !ledPowerOn;
    calcLED();
}

function findNearestE24(ohms) {
    if (!isFinite(ohms) || ohms <= 0) return null;
    const exp = Math.floor(Math.log10(ohms));
    let bestVal = null;
    let bestDiff = Infinity;

    for (let e = exp - 1; e <= exp + 1; e++) {
        const mult = Math.pow(10, e);
        for (const base of E24_BASE) {
            const candidate = base * mult;
            const diff = Math.abs(candidate - ohms);
            if (diff < bestDiff) {
                bestDiff = diff;
                bestVal = candidate;
            }
        }
    }
    return bestVal;
}

function getRecommendedWattage(pWatts) {
    if (pWatts <= 0.0625) return '1/8 W (0.125 W) o SMD 0603/0805';
    if (pWatts <= 0.125) return '1/4 W (0.25 W) consigliata (margine 2x)';
    if (pWatts <= 0.25) return '1/2 W (0.5 W) consigliata (margine 2x)';
    if (pWatts <= 0.5) return '1 W consigliata (margine 2x)';
    if (pWatts <= 1.0) return '2 W o superiore (potenza elevata)';
    return `${(pWatts * 2).toFixed(1)} W (resistore corazzato / filo)`;
}

function filterLED() {
    const searchEl = document.getElementById('led-search');
    const mfgEl = document.getElementById('led-mfg');
    const tbody = document.getElementById('led-tbody');
    const countBadge = document.getElementById('led-count-badge');
    if (!tbody || !searchEl || !mfgEl) return;

    const query = searchEl.value.trim().toLowerCase();
    const mfgFilter = mfgEl.value;

    const filtered = LED_DB.filter(item => {
        const matchMfg = (mfgFilter === 'ALL') || (item.mfg === mfgFilter);
        const matchText = !query ||
            item.part.toLowerCase().includes(query) ||
            item.mfg.toLowerCase().includes(query) ||
            item.color.toLowerCase().includes(query) ||
            item.pkg.toLowerCase().includes(query) ||
            item.notes.toLowerCase().includes(query);
        return matchMfg && matchText;
    });

    if (countBadge) {
        countBadge.textContent = `${filtered.length} LED trovati`;
    }

    if (filtered.length === 0) {
        const rawPart = searchEl.value.trim();
        const searchTerm = mfgFilter !== 'ALL' ? `${mfgFilter} ${rawPart}`.trim() : rawPart;
        const extUrl = typeof getDatasheetUrl === 'function'
            ? getDatasheetUrl(searchTerm || 'LED')
            : `https://www.alldatasheet.com/view.jsp?Searchword=${encodeURIComponent(searchTerm || 'LED')}`;

        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align:center; color:var(--text-secondary); padding:20px;">
                    <div style="margin-bottom:10px;">Nessun riscontro locale per <strong>${rawPart || mfgFilter}</strong>. Puoi inserire manualmente Vf e If nei campi sotto oppure cercare il datasheet online:</div>
                    <a class="ds-inspector-btn" href="${extUrl}" target="_blank" rel="noopener noreferrer">Cerca "${searchTerm || 'LED'}" su AllDatasheet -&gt;</a>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filtered.map(led => {
        const isSel = selectedLedPart && selectedLedPart.part === led.part;
        return `
            <tr class="${isSel ? 'selected-row' : ''}" onclick="selectLED('${led.part}')">
                <td><strong>${led.part}</strong></td>
                <td>${led.mfg}</td>
                <td><span style="display:inline-flex; align-items:center; gap:6px;"><span class="color-dot" style="background:${led.hex};"></span>${led.color}</span></td>
                <td>${led.pkg}</td>
                <td>${led.vf.toFixed(2)} V</td>
                <td>${led.if_typ} mA</td>
                <td><a class="ds-link-chip" href="${led.ds}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">PDF</a></td>
                <td class="app-col">${led.notes}</td>
            </tr>
        `;
    }).join('');
}

function selectLED(partNumber) {
    const led = LED_DB.find(item => item.part === partNumber);
    if (!led) return;

    selectedLedPart = led;
    document.getElementById('led-vf').value = led.vf;
    document.getElementById('led-if').value = led.if_typ;

    const banner = document.getElementById('led-selected-banner');
    if (banner) banner.style.display = 'flex';
    document.getElementById('led-sel-title').textContent = `${led.part} (${led.mfg})`;
    document.getElementById('led-sel-specs').textContent = `${led.color} • ${led.pkg} • Vf = ${led.vf.toFixed(2)} V • If tip. = ${led.if_typ} mA (Max ${led.if_max} mA)`;
    const dsLink = document.getElementById('led-sel-ds');
    if (dsLink) dsLink.href = led.ds;

    filterLED();
    calcLED();
}

function clearSelectedLED() {
    selectedLedPart = null;
    const banner = document.getElementById('led-selected-banner');
    if (banner) banner.style.display = 'none';
    filterLED();
    calcLED();
}

function resetLedFilters() {
    document.getElementById('led-search').value = '';
    document.getElementById('led-mfg').value = 'ALL';
    filterLED();
}

function calcLED() {
    const vsEl = document.getElementById('led-vs');
    const vfEl = document.getElementById('led-vf');
    const ifEl = document.getElementById('led-if');
    const countEl = document.getElementById('led-count');
    if (!vsEl || !vfEl || !ifEl || !countEl) return;

    const vs = parseFloat(vsEl.value) || 0;
    const vf = parseFloat(vfEl.value) || 0;
    const ifMa = parseFloat(ifEl.value) || 0;
    const count = Math.max(1, Math.min(20, parseInt(countEl.value, 10) || 1));

    const rBox = document.getElementById('led-r-box');
    const rExactEl = document.getElementById('led-r-exact');
    const rSubEl = document.getElementById('led-r-sub');
    const e24El = document.getElementById('led-e24-val');
    const e24SubEl = document.getElementById('led-e24-sub');
    const pwrEl = document.getElementById('led-power-val');
    const pwrSubEl = document.getElementById('led-power-sub');
    const badgeEl = document.getElementById('led-schema-badge');

    const totalVf = vf * count;
    const vDrop = vs - totalVf;
    const ifAmps = ifMa / 1000;

    if (ifAmps <= 0 || vs <= 0) {
        rBox.className = 'telemetry-box warning';
        rExactEl.className = 'telemetry-value amber';
        rExactEl.textContent = 'Parametri non validi';
        rSubEl.textContent = 'Inserisci Vs > 0 V e If > 0 mA';
        e24El.textContent = '---';
        e24SubEl.textContent = '---';
        pwrEl.textContent = '0.00 mW';
        pwrSubEl.textContent = '---';
        drawLedSchematic(vs, vf, count, '---', 0, 0);
        return;
    }

    if (vDrop <= 0) {
        rBox.className = 'telemetry-box warning';
        rExactEl.className = 'telemetry-value amber';
        rExactEl.textContent = 'Vs insufficiente!';
        rSubEl.textContent = `Caduta totale LED (${totalVf.toFixed(2)} V) >= Vs (${vs.toFixed(2)} V)`;
        e24El.textContent = 'Riduci N° LED o alza Vs';
        e24SubEl.textContent = `Servono almeno ${(totalVf + 0.5).toFixed(2)} V`;
        pwrEl.textContent = '0.00 mW';
        pwrSubEl.textContent = 'Nessuna conduzione diretta';
        badgeEl.textContent = 'Vs < N × Vf';
        drawLedSchematic(vs, vf, count, 'N/D', 0, 0);
        return;
    }

    const rExact = vDrop / ifAmps;
    const pLeds = totalVf * ifAmps;

    const e24Val = findNearestE24(rExact);
    const iActualMa = (vDrop / e24Val) * 1000;
    const pResE24 = vDrop * (vDrop / e24Val);

    rBox.className = 'telemetry-box highlight';
    rExactEl.className = 'telemetry-value';
    rExactEl.textContent = formatOhms(rExact);
    rSubEl.textContent = `VR = ${vDrop.toFixed(2)} V | Vf tot = ${totalVf.toFixed(2)} V (${count} LED)`;

    e24El.textContent = `${formatOhms(e24Val)} (E24)`;
    e24SubEl.textContent = `Corrente reale con E24: ${iActualMa.toFixed(2)} mA`;

    if (pResE24 >= 1) {
        pwrEl.textContent = `${pResE24.toFixed(3)} W`;
    } else {
        pwrEl.textContent = `${(pResE24 * 1000).toFixed(2)} mW`;
    }
    pwrSubEl.textContent = `Taglia: ${getRecommendedWattage(pResE24)} | P_LED: ${(pLeds * 1000).toFixed(1)} mW`;

    if (ledPowerOn) {
        badgeEl.textContent = `R = ${formatOhms(e24Val)} | If = ${iActualMa.toFixed(1)} mA`;
    } else {
        badgeEl.textContent = `R = ${formatOhms(e24Val)} | CIRCUITO APERTO (0 mA)`;
    }

    drawLedSchematic(vs, vf, count, formatOhms(e24Val), iActualMa, vDrop);
}

function drawLedSchematic(vs, vf, count, rLabel, iActualMa, vDrop) {
    const svg = document.getElementById('led-circuit-svg');
    if (!svg) return;

    const ledColor = selectedLedPart ? selectedLedPart.hex : '#10b981';
    const refCurrentMa = selectedLedPart ? selectedLedPart.if_typ : 20;
    const maxCurrentMa = selectedLedPart ? selectedLedPart.if_max : 30;

    const isLit = ledPowerOn && iActualMa > 0 && vDrop > 0;
    const rawRatio = isLit ? (iActualMa / Math.max(1, refCurrentMa)) : 0;
    const brightness = isLit ? Math.max(0.12, Math.min(1.6, rawRatio)) : 0;
    const isOverdrive = isLit && (iActualMa > maxCurrentMa * 1.05);

    const activeWireColor = isLit ? '#38bdf8' : '#475569';
    const currentFlowColor = isOverdrive ? '#ef4444' : (isLit ? '#10b981' : '#64748b');
    const shownLeds = Math.min(count, 3);

    // Canvas 720x240 con 156px di spazio libero tra Resistenza R (fine a x=240) e primo LED D1 (ingresso a x=396)
    const wireY = 104;
    const resX = 156;
    const resW = 84;
    const resH = 30;
    const ledStartX = 420;
    const ledSpacing = 84;

    const blurStdDev = (2 + brightness * 6.5).toFixed(1);
    const haloRadius = Math.round(14 + brightness * 16);
    const haloOpacity = Math.min(0.62, brightness * 0.36).toFixed(2);
    const coreFillOpacity = isLit ? Math.min(0.95, 0.22 + brightness * 0.55).toFixed(2) : '0.08';
    const rayOpacity = isLit ? Math.min(1, 0.30 + brightness * 0.65).toFixed(2) : '0.22';
    const rayLen = isLit ? Math.round(12 + brightness * 10) : 11;

    let ledsSvg = '';
    for (let i = 0; i < shownLeds; i++) {
        const x = ledStartX + i * ledSpacing;
        const cx = x + 15;

        // Filo ingresso LED
        ledsSvg += `<line x1="${x - 24}" y1="${wireY}" x2="${x}" y2="${wireY}" stroke="${activeWireColor}" stroke-width="2.6"/>`;

        // Bagliore luminoso radiale
        if (isLit) {
            ledsSvg += `
                <circle cx="${cx}" cy="${wireY}" r="${haloRadius}" fill="${ledColor}" opacity="${haloOpacity}" filter="url(#led-glow-filter)"/>
                <circle cx="${cx}" cy="${wireY}" r="${Math.round(haloRadius * 0.55)}" fill="#ffffff" opacity="${Math.min(0.45, brightness * 0.25).toFixed(2)}" filter="url(#led-glow-filter)"/>
            `;
        }

        // Triangolo Anodo -> Catodo
        ledsSvg += `<polygon points="${x},${wireY - 18} ${x},${wireY + 18} ${x + 30},${wireY}" fill="${ledColor}" fill-opacity="${coreFillOpacity}" stroke="${isLit ? ledColor : '#64748b'}" stroke-width="2.6"/>`;

        // Barra Catodo
        ledsSvg += `<line x1="${x + 30}" y1="${wireY - 18}" x2="${x + 30}" y2="${wireY + 18}" stroke="${isLit ? ledColor : '#64748b'}" stroke-width="3"/>`;

        // Raggi di emissione luminosa
        const r1x1 = x + 15, r1y1 = wireY - 24;
        const r1x2 = r1x1 + rayLen, r1y2 = r1y1 - rayLen;
        const r2x1 = x + 26, r2y1 = wireY - 18;
        const r2x2 = r2x1 + rayLen, r2y2 = r2y1 - rayLen;

        ledsSvg += `
            <g opacity="${rayOpacity}">
                <line x1="${r1x1}" y1="${r1y1}" x2="${r1x2}" y2="${r1y2}" stroke="${isLit ? ledColor : '#64748b'}" stroke-width="2" stroke-linecap="round"/>
                <polygon points="${r1x2},${r1y2} ${r1x2 - 7},${r1y2 + 1} ${r1x2 - 1},${r1y2 + 7}" fill="${isLit ? ledColor : '#64748b'}"/>
                <line x1="${r2x1}" y1="${r2y1}" x2="${r2x2}" y2="${r2y2}" stroke="${isLit ? ledColor : '#64748b'}" stroke-width="2" stroke-linecap="round"/>
                <polygon points="${r2x2},${r2y2} ${r2x2 - 7},${r2y2 + 1} ${r2x2 - 1},${r2y2 + 7}" fill="${isLit ? ledColor : '#64748b'}"/>
            </g>
        `;

        // Etichetta diodo D1, D2...
        const lbl = (count > 3 && i === 2) ? `D${count}` : `D${i + 1}`;
        ledsSvg += `<text x="${cx}" y="${wireY + 38}" fill="#cbd5e1" font-family="monospace" font-size="13" font-weight="bold" text-anchor="middle">${lbl}</text>`;

        // Filo uscita LED
        ledsSvg += `<line x1="${x + 30}" y1="${wireY}" x2="${x + 60}" y2="${wireY}" stroke="${activeWireColor}" stroke-width="2.6"/>`;
    }

    const endX = ledStartX + shownLeds * ledSpacing - 24;
    const countNote = count > 3
        ? `<text x="${ledStartX + 98}" y="${wireY + 62}" fill="#38bdf8" font-family="monospace" font-size="12" text-anchor="middle">(Totale: ${count} LED in serie)</text>`
        : '';

    const lumPct = isLit ? Math.round(rawRatio * 100) : 0;
    const statusText = !ledPowerOn
        ? 'STATO: SPENTO — Clicca su SW1 per alimentare il circuito'
        : (vDrop <= 0
            ? 'STATO: SPENTO (Tensione Vs inferiore a Vf)'
            : (isOverdrive
                ? `ATTENZIONE: SOVRACORRENTE (${lumPct}% di If tip.)`
                : `LUMINOSITÀ RELATIVA: ${lumPct}% (${iActualMa.toFixed(1)} mA / ${refCurrentMa} mA)`));

    const wireStartX = resX + resW;
    const wireEndX = ledStartX - 24;
    const midWireX = (wireStartX + wireEndX) / 2;

    svg.innerHTML = `
        <defs>
            <filter id="led-glow-filter" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="${blurStdDev}" result="coloredBlur"/>
                <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                </feMerge>
            </filter>
        </defs>

        <!-- Barra di stato luminosità -->
        <text x="360" y="24" fill="${isOverdrive ? '#ef4444' : (isLit ? ledColor : '#94a3b8')}" font-family="monospace" font-size="12.5" font-weight="bold" text-anchor="middle">${statusText}</text>

        <!-- Nodo Alimentazione +Vs -->
        <circle cx="44" cy="${wireY}" r="5.5" fill="${ledPowerOn ? '#38bdf8' : '#64748b'}"/>
        <text x="44" y="${wireY - 22}" fill="#f8fafc" font-family="monospace" font-size="13.5" font-weight="bold" text-anchor="middle">+Vs (${vs}V)</text>
        <line x1="44" y1="${wireY}" x2="76" y2="${wireY}" stroke="${ledPowerOn ? '#38bdf8' : '#64748b'}" stroke-width="2.6"/>

        <!-- Interruttore Interattivo SW1 -->
        <g style="cursor:pointer;" onclick="toggleLedPower()">
            <rect x="68" y="${wireY - 34}" width="66" height="64" rx="8" fill="rgba(56, 189, 248, 0.06)" stroke="rgba(56, 189, 248, 0.25)" stroke-dasharray="3 3"/>
            <circle cx="78" cy="${wireY}" r="4" fill="#0e131f" stroke="${ledPowerOn ? '#38bdf8' : '#94a3b8'}" stroke-width="2.2"/>
            <circle cx="122" cy="${wireY}" r="4" fill="#0e131f" stroke="${ledPowerOn ? '#38bdf8' : '#94a3b8'}" stroke-width="2.2"/>
            ${ledPowerOn
                ? `<line x1="78" y1="${wireY}" x2="122" y2="${wireY}" stroke="#10b981" stroke-width="3"/>`
                : `<line x1="78" y1="${wireY}" x2="118" y2="${wireY - 20}" stroke="#f59e0b" stroke-width="3"/>`
            }
            <text x="100" y="${wireY + 23}" fill="${ledPowerOn ? '#10b981' : '#f59e0b'}" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle">${ledPowerOn ? 'SW1: ON' : 'SW1: OFF'}</text>
        </g>

        <!-- Tratto da SW1 a Resistenza R -->
        <line x1="122" y1="${wireY}" x2="${resX}" y2="${wireY}" stroke="${activeWireColor}" stroke-width="2.6"/>

        <!-- Resistore Serie R -->
        <rect x="${resX}" y="${wireY - resH / 2}" width="${resW}" height="${resH}" rx="3" fill="#0e131f" stroke="#38bdf8" stroke-width="2.6"/>
        <text x="${resX + resW / 2}" y="${wireY - 26}" fill="#38bdf8" font-family="monospace" font-size="13.5" font-weight="bold" text-anchor="middle">R: ${rLabel}</text>
        <text x="${resX + resW / 2}" y="${wireY + 34}" fill="#94a3b8" font-family="monospace" font-size="12" text-anchor="middle">VR = ${isLit ? vDrop.toFixed(2) + ' V' : '0.00 V'}</text>

        <!-- Ampio tratto libero (156px) tra R e D1 con indicazione corrente If -->
        <line x1="${wireStartX}" y1="${wireY}" x2="${wireEndX}" y2="${wireY}" stroke="${activeWireColor}" stroke-width="2.6"/>
        ${isLit ? `<polygon points="${midWireX + 6},${wireY} ${midWireX - 5},${wireY - 5} ${midWireX - 5},${wireY + 5}" fill="${currentFlowColor}"/>` : ''}
        <text x="${midWireX}" y="${wireY - 16}" fill="${currentFlowColor}" font-family="monospace" font-size="12.5" font-weight="bold" text-anchor="middle">If = ${isLit ? iActualMa.toFixed(1) + ' mA' : '0.0 mA'}</text>

        <!-- Diodi LED in serie -->
        ${ledsSvg}
        ${countNote}

        <!-- Chiusura a Massa GND -->
        <line x1="${endX}" y1="${wireY}" x2="${endX}" y2="${wireY + 78}" stroke="${activeWireColor}" stroke-width="2.6"/>
        <line x1="${endX - 20}" y1="${wireY + 78}" x2="${endX + 20}" y2="${wireY + 78}" stroke="#94a3b8" stroke-width="2.6"/>
        <line x1="${endX - 13}" y1="${wireY + 85}" x2="${endX + 13}" y2="${wireY + 85}" stroke="#94a3b8" stroke-width="2"/>
        <line x1="${endX - 6}" y1="${wireY + 92}" x2="${endX + 6}" y2="${wireY + 92}" stroke="#94a3b8" stroke-width="1.5"/>
        <text x="${endX}" y="${wireY + 110}" fill="#64748b" font-family="monospace" font-size="12.5" font-weight="bold" text-anchor="middle">GND</text>
    `;
}

function initLedModule() {
    filterLED();
    calcLED();
}

// Esegue subito al caricamento dello script
initLedModule();