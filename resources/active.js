/* ==========================================================================
   MODULI ATTIVI: DATABASE & INSPECTOR BJT, MOSFET, CIRCUITI LOGICI
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. DATABASE & RICERCA BJT
   -------------------------------------------------------------------------- */
const BJT_DB = [
    { part: 'BC547B', pol: 'NPN', pkg: 'TO-92', vceo: 45, ic: 0.1, ptot: 0.5, hfe: '200-450', hfeMin: 200, ft: '300 MHz', pinout: '1:C 2:B 3:E', pins: ['C', 'B', 'E'], app: 'Amplificatore basso rumore, uso generale' },
    { part: 'BC557B', pol: 'PNP', pkg: 'TO-92', vceo: 45, ic: 0.1, ptot: 0.5, hfe: '200-450', hfeMin: 200, ft: '150 MHz', pinout: '1:C 2:B 3:E', pins: ['C', 'B', 'E'], app: 'Complementare PNP del BC547' },
    { part: '2N2222A', pol: 'NPN', pkg: 'TO-92', vceo: 40, ic: 0.8, ptot: 0.625, hfe: '100-300', hfeMin: 100, ft: '300 MHz', pinout: '1:E 2:B 3:C', pins: ['E', 'B', 'C'], app: 'Commutazione carichi medi, relè, LED' },
    { part: '2N2907A', pol: 'PNP', pkg: 'TO-92', vceo: 60, ic: 0.6, ptot: 0.625, hfe: '100-300', hfeMin: 100, ft: '200 MHz', pinout: '1:E 2:B 3:C', pins: ['E', 'B', 'C'], app: 'Complementare PNP del 2N2222A' },
    { part: '2N3904', pol: 'NPN', pkg: 'TO-92', vceo: 40, ic: 0.2, ptot: 0.625, hfe: '100-300', hfeMin: 100, ft: '300 MHz', pinout: '1:E 2:B 3:C', pins: ['E', 'B', 'C'], app: 'Commutazione veloce e piccoli segnali' },
    { part: '2N3906', pol: 'PNP', pkg: 'TO-92', vceo: 40, ic: 0.2, ptot: 0.625, hfe: '100-300', hfeMin: 100, ft: '250 MHz', pinout: '1:E 2:B 3:C', pins: ['E', 'B', 'C'], app: 'Complementare PNP del 2N3904' },
    { part: 'BC847B', pol: 'NPN', pkg: 'SOT-23', vceo: 45, ic: 0.1, ptot: 0.25, hfe: '200-450', hfeMin: 200, ft: '100 MHz', pinout: '1:B 2:E 3:C', pins: ['B', 'E', 'C'], app: 'Versione SMD SOT-23 del BC547B' },
    { part: 'BC857B', pol: 'PNP', pkg: 'SOT-23', vceo: 45, ic: 0.1, ptot: 0.25, hfe: '220-475', hfeMin: 220, ft: '100 MHz', pinout: '1:B 2:E 3:C', pins: ['B', 'E', 'C'], app: 'Versione SMD SOT-23 del BC557B' },
    { part: 'MMBT2222A', pol: 'NPN', pkg: 'SOT-23', vceo: 40, ic: 0.6, ptot: 0.35, hfe: '100-300', hfeMin: 100, ft: '300 MHz', pinout: '1:B 2:E 3:C', pins: ['B', 'E', 'C'], app: 'Driver SMD per relè e buffer logici' },
    { part: 'BCX56-16', pol: 'NPN', pkg: 'SOT-89', vceo: 80, ic: 1.0, ptot: 1.3, hfe: '100-250', hfeMin: 100, ft: '130 MHz', pinout: '1:B 2:C 3:E', pins: ['B', 'C', 'E'], app: 'Media potenza SMD, regolatori serie' },
    { part: 'BD139', pol: 'NPN', pkg: 'TO-126', vceo: 80, ic: 1.5, ptot: 12.5, hfe: '40-250', hfeMin: 40, ft: '190 MHz', pinout: '1:E 2:C 3:B', pins: ['E', 'C', 'B'], app: 'Driver stadi audio, pilotaggio motori/relè' },
    { part: 'BD140', pol: 'PNP', pkg: 'TO-126', vceo: 80, ic: 1.5, ptot: 12.5, hfe: '40-250', hfeMin: 40, ft: '160 MHz', pinout: '1:E 2:C 3:B', pins: ['E', 'C', 'B'], app: 'Complementare PNP del BD139' },
    { part: 'TIP120', pol: 'NPN', pkg: 'TO-220', vceo: 60, ic: 5.0, ptot: 65, hfe: '1000+', hfeMin: 1000, ft: '4 MHz', pinout: '1:B 2:C 3:E', pins: ['B', 'C', 'E'], app: 'Darlington di potenza per solenoidi e lampade' },
    { part: 'TIP41C', pol: 'NPN', pkg: 'TO-220', vceo: 100, ic: 6.0, ptot: 65, hfe: '15-75', hfeMin: 15, ft: '3 MHz', pinout: '1:B 2:C 3:E', pins: ['B', 'C', 'E'], app: 'Stadi finali audio e alimentatori lineari' },
    { part: '2N3055', pol: 'NPN', pkg: 'TO-3', vceo: 60, ic: 15.0, ptot: 115, hfe: '20-70', hfeMin: 20, ft: '2.5 MHz', pinout: '1:B 2:E Case:C', pins: ['B', 'E', 'C'], app: 'Alimentatori lineari ad alta corrente' }
];

let selectedBjt = BJT_DB[0];

function filterBJT() {
    const q = (document.getElementById('bjt-search')?.value || '').trim().toLowerCase();
    const pol = document.getElementById('bjt-polarity')?.value || 'ALL';
    const pkg = document.getElementById('bjt-package')?.value || 'ALL';
    const minVceo = parseFloat(document.getElementById('bjt-vceo')?.value) || 0;
    const minIc = parseFloat(document.getElementById('bjt-ic')?.value) || 0;
    const minHfe = parseFloat(document.getElementById('bjt-hfe')?.value) || 0;

    const filtered = BJT_DB.filter(item => {
        if (pol !== 'ALL' && item.pol !== pol) return false;
        if (pkg !== 'ALL' && !item.pkg.includes(pkg)) return false;
        if (item.vceo < minVceo) return false;
        if (item.ic < minIc) return false;
        if (item.hfeMin < minHfe) return false;
        if (q && !item.part.toLowerCase().includes(q) && !item.app.toLowerCase().includes(q)) return false;
        return true;
    });

    const badge = document.getElementById('bjt-count-badge');
    if (badge) badge.textContent = `${filtered.length} dispositivi trovati`;

    const tbody = document.getElementById('bjt-tbody');
    if (!tbody) return;

    tbody.innerHTML = filtered.map(b => `
        <tr class="${selectedBjt.part === b.part ? 'selected-row' : ''}" onclick="selectBJT('${b.part}')">
            <td><strong>${b.part}</strong></td>
            <td><span class="type-badge ${b.pol === 'NPN' ? 'badge-blue' : 'badge-amber'}">${b.pol}</span></td>
            <td>${b.pkg}</td>
            <td>${b.vceo} V</td>
            <td>${b.ic} A</td>
            <td>${b.ptot} W</td>
            <td>${b.hfe}</td>
            <td>${b.ft}</td>
            <td>${b.pinout}</td>
            <td><a class="ds-link-chip" href="${getDatasheetUrl(b.part)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">PDF</a></td>
            <td class="app-col">${b.app}</td>
        </tr>
    `).join('');
}

function selectBJT(part) {
    const item = BJT_DB.find(b => b.part === part);
    if (!item) return;
    selectedBjt = item;

    document.getElementById('insp-part').textContent = item.part;
    const polEl = document.getElementById('insp-pol');
    polEl.textContent = item.pol;
    polEl.className = `type-badge ${item.pol === 'NPN' ? 'badge-blue' : 'badge-amber'}`;
    document.getElementById('insp-pkg').textContent = item.pkg;
    document.getElementById('insp-desc').textContent = item.app;
    document.getElementById('insp-ds-link').href = getDatasheetUrl(item.part);

    document.getElementById('insp-pills').innerHTML = `
        <span class="spec-pill">VCEO: <strong>${item.vceo} V</strong></span>
        <span class="spec-pill">IC Max: <strong>${item.ic} A</strong></span>
        <span class="spec-pill">Ptot: <strong>${item.ptot} W</strong></span>
        <span class="spec-pill">hFE: <strong>${item.hfe}</strong></span>
        <span class="spec-pill">fT: <strong>${item.ft}</strong></span>
    `;

    const svg = document.getElementById('bjt-pinout-svg');
    if (svg) {
        svg.innerHTML = `
            <rect x="65" y="18" width="110" height="44" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
            <text x="120" y="44" fill="#f8fafc" font-family="monospace" font-size="12" font-weight="bold" text-anchor="middle">${item.part}</text>
            <line x1="85" y1="62" x2="85" y2="96" stroke="#94a3b8" stroke-width="3"/>
            <line x1="120" y1="62" x2="120" y2="96" stroke="#94a3b8" stroke-width="3"/>
            <line x1="155" y1="62" x2="155" y2="96" stroke="#94a3b8" stroke-width="3"/>
            <text x="85" y="114" fill="#38bdf8" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle">1:${item.pins[0]}</text>
            <text x="120" y="114" fill="#10b981" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle">2:${item.pins[1]}</text>
            <text x="155" y="114" fill="#f59e0b" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle">3:${item.pins[2]}</text>
        `;
    }

    filterBJT();
}

function resetBjtFilters() {
    document.getElementById('bjt-search').value = '';
    document.getElementById('bjt-polarity').value = 'ALL';
    document.getElementById('bjt-package').value = 'ALL';
    document.getElementById('bjt-vceo').value = '';
    document.getElementById('bjt-ic').value = '';
    document.getElementById('bjt-hfe').value = '';
    filterBJT();
}

/* --------------------------------------------------------------------------
   2. DATABASE & RICERCA MOSFET
   -------------------------------------------------------------------------- */
const MOSFET_DB = [
    { part: 'IRLZ44N', ch: 'N-CH', pkg: 'TO-220', vds: 55, id: 47, rds: 22, vgsth: '1.0-2.0 V', qg: '48 nC', gate: 'LOGIC', app: 'MOSFET di potenza Logic-Level per pilotaggio diretto da MCU 5V' },
    { part: 'IRL540N', ch: 'N-CH', pkg: 'TO-220', vds: 100, id: 36, rds: 44, vgsth: '1.0-2.0 V', qg: '74 nC', gate: 'LOGIC', app: 'Commutazione carichi induttivi fino a 100V con logica 5V' },
    { part: 'IRF540N', ch: 'N-CH', pkg: 'TO-220', vds: 100, id: 33, rds: 44, vgsth: '2.0-4.0 V', qg: '71 nC', gate: 'STD', app: 'Driver motori DC, convertitori DC-DC con gate driver 10-12V' },
    { part: 'IRF3205', ch: 'N-CH', pkg: 'TO-220', vds: 55, id: 110, rds: 8, vgsth: '2.0-4.0 V', qg: '146 nC', gate: 'STD', app: 'Inverter e controller motori ad altissima corrente' },
    { part: 'IRF9540N', ch: 'P-CH', pkg: 'TO-220', vds: 100, id: 23, rds: 117, vgsth: '-2.0..-4.0 V', qg: '97 nC', gate: 'STD', app: 'Commutazione High-Side, complementare P-Channel di IRF540N' },
    { part: 'BSS138', ch: 'N-CH', pkg: 'SOT-23', vds: 50, id: 0.22, rds: 3500, vgsth: '0.8-1.5 V', qg: '1.7 nC', gate: 'LOGIC', app: 'Level shifter bidirezionale I2C / UART 3.3V <-> 5V' },
    { part: '2N7002', ch: 'N-CH', pkg: 'SOT-23', vds: 60, id: 0.115, rds: 7500, vgsth: '1.0-2.5 V', qg: '1.4 nC', gate: 'LOGIC', app: 'Commutazione piccoli segnali SMD, driver LED/optoisolatori' },
    { part: 'AO3400A', ch: 'N-CH', pkg: 'SOT-23', vds: 30, id: 5.7, rds: 26, vgsth: '0.65-1.45 V', qg: '6.0 nC', gate: 'LOGIC', app: 'Switch di potenza SMD compatibile con GPIO 3.3V' },
    { part: 'AO3401A', ch: 'P-CH', pkg: 'SOT-23', vds: 30, id: 4.0, rds: 50, vgsth: '-0.5..-1.3 V', qg: '8.5 nC', gate: 'LOGIC', app: 'Load switch High-Side SMD per alimentazioni 3.3V / 5V' },
    { part: 'SI2302', ch: 'N-CH', pkg: 'SOT-23', vds: 20, id: 2.8, rds: 57, vgsth: '0.45-1.0 V', qg: '3.4 nC', gate: 'LOGIC', app: 'Pilotaggio da logica 1.8V / 3.3V a bassa resistenza' },
    { part: 'IRF7413', ch: 'N-CH', pkg: 'SO-8', vds: 30, id: 13, rds: 11, vgsth: '1.0-3.0 V', qg: '34 nC', gate: 'LOGIC', app: 'Convertitori Buck sincroni e gestione potenza SMD' },
    { part: 'IRFR5305', ch: 'P-CH', pkg: 'DPAK', vds: 55, id: 31, rds: 65, vgsth: '-2.0..-4.0 V', qg: '63 nC', gate: 'STD', app: 'Protezione inversione di polarità e switch High-Side' },
    { part: 'IRFP260N', ch: 'N-CH', pkg: 'TO-247', vds: 200, id: 50, rds: 40, vgsth: '2.0-4.0 V', qg: '234 nC', gate: 'STD', app: 'Amplificatori Classe D, inverter e alimentatori alta potenza' }
];

let selectedMos = MOSFET_DB[0];

function filterMOSFET() {
    const q = (document.getElementById('mos-search')?.value || '').trim().toLowerCase();
    const ch = document.getElementById('mos-channel')?.value || 'ALL';
    const gate = document.getElementById('mos-gate')?.value || 'ALL';
    const pkg = document.getElementById('mos-package')?.value || 'ALL';
    const minVds = parseFloat(document.getElementById('mos-vds')?.value) || 0;
    const minId = parseFloat(document.getElementById('mos-id')?.value) || 0;
    const maxRds = parseFloat(document.getElementById('mos-rds')?.value) || Infinity;

    const filtered = MOSFET_DB.filter(m => {
        if (ch !== 'ALL' && m.ch !== ch) return false;
        if (gate !== 'ALL' && m.gate !== gate) return false;
        if (pkg !== 'ALL' && !m.pkg.includes(pkg)) return false;
        if (m.vds < minVds) return false;
        if (m.id < minId) return false;
        if (m.rds > maxRds) return false;
        if (q && !m.part.toLowerCase().includes(q) && !m.app.toLowerCase().includes(q)) return false;
        return true;
    });

    const badge = document.getElementById('mos-count-badge');
    if (badge) badge.textContent = `${filtered.length} dispositivi trovati`;

    const tbody = document.getElementById('mos-tbody');
    if (!tbody) return;

    tbody.innerHTML = filtered.map(m => `
        <tr class="${selectedMos.part === m.part ? 'selected-row' : ''}" onclick="selectMOSFET('${m.part}')">
            <td><strong>${m.part}</strong></td>
            <td><span class="type-badge ${m.ch === 'N-CH' ? 'badge-blue' : 'badge-amber'}">${m.ch}</span></td>
            <td>${m.pkg}</td>
            <td>${m.vds} V</td>
            <td>${m.id} A</td>
            <td>${m.rds} mOhm</td>
            <td>${m.vgsth}</td>
            <td>${m.qg}</td>
            <td><span class="type-badge ${m.gate === 'LOGIC' ? 'badge-green' : 'badge-purple'}">${m.gate}</span></td>
            <td><a class="ds-link-chip" href="${getDatasheetUrl(m.part)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">PDF</a></td>
            <td class="app-col">${m.app}</td>
        </tr>
    `).join('');
}

function selectMOSFET(part) {
    const item = MOSFET_DB.find(m => m.part === part);
    if (!item) return;
    selectedMos = item;

    document.getElementById('mos-insp-part').textContent = item.part;
    const chEl = document.getElementById('mos-insp-ch');
    chEl.textContent = item.ch;
    chEl.className = `type-badge ${item.ch === 'N-CH' ? 'badge-blue' : 'badge-amber'}`;
    document.getElementById('mos-insp-pkg').textContent = item.pkg;
    const gateEl = document.getElementById('mos-insp-gate');
    gateEl.textContent = item.gate === 'LOGIC' ? 'LOGIC LEVEL' : 'STANDARD GATE';
    gateEl.className = `type-badge ${item.gate === 'LOGIC' ? 'badge-green' : 'badge-purple'}`;
    document.getElementById('mos-insp-desc').textContent = item.app;
    document.getElementById('mos-insp-ds-link').href = getDatasheetUrl(item.part);

    document.getElementById('mos-insp-pills').innerHTML = `
        <span class="spec-pill">VDS: <strong>${item.vds} V</strong></span>
        <span class="spec-pill">ID Max: <strong>${item.id} A</strong></span>
        <span class="spec-pill">RDS(on): <strong>${item.rds} mOhm</strong></span>
        <span class="spec-pill">VGS(th): <strong>${item.vgsth}</strong></span>
        <span class="spec-pill">Qg: <strong>${item.qg}</strong></span>
    `;

    const svg = document.getElementById('mos-pinout-svg');
    if (svg) {
        svg.innerHTML = `
            <rect x="65" y="18" width="120" height="46" rx="6" fill="#0f172a" stroke="#10b981" stroke-width="2"/>
            <text x="125" y="45" fill="#f8fafc" font-family="monospace" font-size="12" font-weight="bold" text-anchor="middle">${item.part}</text>
            <line x1="88" y1="64" x2="88" y2="98" stroke="#94a3b8" stroke-width="3"/>
            <line x1="125" y1="64" x2="125" y2="98" stroke="#94a3b8" stroke-width="3"/>
            <line x1="162" y1="64" x2="162" y2="98" stroke="#94a3b8" stroke-width="3"/>
            <text x="88" y="116" fill="#38bdf8" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle">1:G</text>
            <text x="125" y="116" fill="#10b981" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle">2:D</text>
            <text x="162" y="116" fill="#f59e0b" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle">3:S</text>
        `;
    }

    filterMOSFET();
}

function resetMosFilters() {
    document.getElementById('mos-search').value = '';
    document.getElementById('mos-channel').value = 'ALL';
    document.getElementById('mos-gate').value = 'ALL';
    document.getElementById('mos-package').value = 'ALL';
    document.getElementById('mos-vds').value = '';
    document.getElementById('mos-id').value = '';
    document.getElementById('mos-rds').value = '';
    filterMOSFET();
}

/* --------------------------------------------------------------------------
   3. DATABASE & RICERCA CIRCUITI LOGICI
   -------------------------------------------------------------------------- */
const LOGIC_DB = [
    { part: '74HC00', func: 'NAND', cfg: 'Quad 2-Input NAND', fam: '74HC', vcc: '2.0 - 6.0 V', tpd: '8 ns', pkg: 'DIP-14 / SOIC-14', desc: '4 porte NAND a 2 ingressi CMOS ad alta velocità', truth: [['0','0','1'],['0','1','1'],['1','0','1'],['1','1','0']] },
    { part: '74HC02', func: 'NOR', cfg: 'Quad 2-Input NOR', fam: '74HC', vcc: '2.0 - 6.0 V', tpd: '8 ns', pkg: 'DIP-14 / SOIC-14', desc: '4 porte NOR a 2 ingressi CMOS', truth: [['0','0','1'],['0','1','0'],['1','0','0'],['1','1','0']] },
    { part: '74HC04', func: 'NOT', cfg: 'Hex Inverter', fam: '74HC', vcc: '2.0 - 6.0 V', tpd: '7 ns', pkg: 'DIP-14 / SOIC-14', desc: '6 inverter logici indipendenti', truth: [['0','-','1'],['1','-','0']] },
    { part: '74HC08', func: 'AND', cfg: 'Quad 2-Input AND', fam: '74HC', vcc: '2.0 - 6.0 V', tpd: '8 ns', pkg: 'DIP-14 / SOIC-14', desc: '4 porte AND a 2 ingressi CMOS ad alta velocità', truth: [['0','0','0'],['0','1','0'],['1','0','0'],['1','1','1']] },
    { part: '74HC14', func: 'SCHMITT', cfg: 'Hex Schmitt Inverter', fam: '74HC', vcc: '2.0 - 6.0 V', tpd: '12 ns', pkg: 'DIP-14 / SOIC-14', desc: '6 inverter con trigger di Schmitt per antirimbalzo pulsanti e squadratura', truth: [['0','-','1'],['1','-','0']] },
    { part: '74HC32', func: 'OR', cfg: 'Quad 2-Input OR', fam: '74HC', vcc: '2.0 - 6.0 V', tpd: '8 ns', pkg: 'DIP-14 / SOIC-14', desc: '4 porte OR a 2 ingressi CMOS', truth: [['0','0','0'],['0','1','1'],['1','0','1'],['1','1','1']] },
    { part: '74HC86', func: 'XOR', cfg: 'Quad 2-Input XOR', fam: '74HC', vcc: '2.0 - 6.0 V', tpd: '11 ns', pkg: 'DIP-14 / SOIC-14', desc: '4 porte OR esclusivo (comparatore di bit / generatore parità)', truth: [['0','0','0'],['0','1','1'],['1','0','1'],['1','1','0']] },
    { part: '74HCT125', func: 'BUFFER', cfg: 'Quad Buffer 3-State', fam: '74HCT', vcc: '4.5 - 5.5 V', tpd: '10 ns', pkg: 'DIP-14 / SOIC-14', desc: '4 buffer non invertenti 3-State, ideale per level shifting 3.3V -> 5V', truth: [['0','-','0'],['1','-','1']] },
    { part: '74HCT245', func: 'BUFFER', cfg: 'Octal Bus Transceiver', fam: '74HCT', vcc: '4.5 - 5.5 V', tpd: '11 ns', pkg: 'DIP-16 / SOIC-16', desc: 'Ricetrasmettitore bidirezionale 8-bit 3-State (ottimo per LED WS2812B)', truth: [['0','-','0'],['1','-','1']] },
    { part: '74LVC1G17', func: 'SCHMITT', cfg: 'Single Schmitt Buffer', fam: '74LVC', vcc: '1.65 - 5.5 V', tpd: '3.5 ns', pkg: 'SOT-23-5', desc: 'Buffer singolo con ingressi tolleranti a 5V anche alimentato a 3.3V', truth: [['0','-','0'],['1','-','1']] },
    { part: 'CD4011BE', func: 'NAND', cfg: 'Quad 2-Input NAND', fam: 'CD4000', vcc: '3.0 - 15.0 V', tpd: '60 ns', pkg: 'DIP-14 / SOIC-14', desc: '4 porte NAND CMOS serie 4000 per alimentazioni fino a 15V', truth: [['0','0','1'],['0','1','1'],['1','0','1'],['1','1','0']] },
    { part: 'CD4093BE', func: 'SCHMITT', cfg: 'Quad 2-Input NAND Schmitt', fam: 'CD4000', vcc: '3.0 - 15.0 V', tpd: '90 ns', pkg: 'DIP-14 / SOIC-14', desc: '4 porte NAND con trigger di Schmitt per oscillatori RC e timer', truth: [['0','0','1'],['0','1','1'],['1','0','1'],['1','1','0']] }
];

let selectedLogic = LOGIC_DB[3];

function filterLogic() {
    const q = (document.getElementById('logic-search')?.value || '').trim().toLowerCase();
    const func = document.getElementById('logic-func')?.value || 'ALL';
    const fam = document.getElementById('logic-family')?.value || 'ALL';
    const pkg = document.getElementById('logic-pkg')?.value || 'ALL';

    const filtered = LOGIC_DB.filter(item => {
        if (func !== 'ALL' && item.func !== func) return false;
        if (fam !== 'ALL' && item.fam !== fam) return false;
        if (pkg !== 'ALL' && item.pkg !== pkg) return false;
        if (q && !item.part.toLowerCase().includes(q) && !item.desc.toLowerCase().includes(q) && !item.cfg.toLowerCase().includes(q)) return false;
        return true;
    });

    const badge = document.getElementById('logic-count-badge');
    if (badge) badge.textContent = `${filtered.length} integrati trovati`;

    const tbody = document.getElementById('logic-tbody');
    if (!tbody) return;

    tbody.innerHTML = filtered.map(l => `
        <tr class="${selectedLogic.part === l.part ? 'selected-row' : ''}" onclick="selectLogic('${l.part}')">
            <td><strong>${l.part}</strong></td>
            <td><span class="type-badge badge-purple">${l.func}</span></td>
            <td>${l.cfg}</td>
            <td><span class="type-badge badge-blue">${l.fam}</span></td>
            <td>${l.vcc}</td>
            <td>${l.tpd}</td>
            <td>${l.pkg}</td>
            <td><a class="ds-link-chip" href="${getDatasheetUrl(l.part)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">PDF</a></td>
            <td class="app-col">${l.desc}</td>
        </tr>
    `).join('');
}

function selectLogic(part) {
    const item = LOGIC_DB.find(l => l.part === part);
    if (!item) return;
    selectedLogic = item;

    document.getElementById('log-insp-part').textContent = item.part;
    document.getElementById('log-insp-func').textContent = item.func;
    document.getElementById('log-insp-fam').textContent = item.fam;
    document.getElementById('log-insp-pkg').textContent = item.pkg;
    document.getElementById('log-insp-desc').textContent = item.desc;
    document.getElementById('log-insp-ds-link').href = getDatasheetUrl(item.part);

    document.getElementById('log-insp-pills').innerHTML = `
        <span class="spec-pill">Configurazione: <strong>${item.cfg}</strong></span>
        <span class="spec-pill">VCC: <strong>${item.vcc}</strong></span>
        <span class="spec-pill">tpd Tip.: <strong>${item.tpd}</strong></span>
    `;

    const rows = item.truth.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td><strong>${r[2]}</strong></td></tr>`).join('');
    document.getElementById('log-insp-truth').innerHTML = `
        <table class="truth-table-mini">
            <thead><tr><th>A</th><th>B</th><th>Y (Out)</th></tr></thead>
            <tbody>${rows}</tbody>
        </table>
    `;

    const svg = document.getElementById('logic-pinout-svg');
    if (svg) {
        svg.innerHTML = `
            <rect x="75" y="14" width="125" height="136" rx="6" fill="#0f172a" stroke="#a855f7" stroke-width="2"/>
            <path d="M 125 14 A 12 12 0 0 0 150 14" fill="none" stroke="#a855f7" stroke-width="2"/>
            <text x="137" y="86" fill="#f8fafc" font-family="monospace" font-size="13" font-weight="bold" text-anchor="middle">${item.part}</text>
            <text x="68" y="34" fill="#94a3b8" font-family="monospace" font-size="10" text-anchor="end">1:1A</text>
            <text x="68" y="54" fill="#94a3b8" font-family="monospace" font-size="10" text-anchor="end">2:1B</text>
            <text x="68" y="74" fill="#10b981" font-family="monospace" font-size="10" text-anchor="end">3:1Y</text>
            <text x="68" y="138" fill="#f59e0b" font-family="monospace" font-size="10" font-weight="bold" text-anchor="end">7:GND</text>
            <text x="207" y="34" fill="#ef4444" font-family="monospace" font-size="10" font-weight="bold">14:VCC</text>
            <text x="207" y="54" fill="#94a3b8" font-family="monospace" font-size="10">13:4B</text>
            <text x="207" y="74" fill="#94a3b8" font-family="monospace" font-size="10">12:4A</text>
            <text x="207" y="94" fill="#10b981" font-family="monospace" font-size="10">11:4Y</text>
        `;
    }

    filterLogic();
}

function resetLogicFilters() {
    document.getElementById('logic-search').value = '';
    document.getElementById('logic-func').value = 'ALL';
    document.getElementById('logic-family').value = 'ALL';
    document.getElementById('logic-pkg').value = 'ALL';
    filterLogic();
}

// INIZIALIZZAZIONE MODULI ATTIVI
selectBJT('BC547B');
selectMOSFET('IRLZ44N');
selectLogic('74HC08');