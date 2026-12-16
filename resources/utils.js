/* ==========================================================================
   CORE UTILITIES: NAVIGAZIONE, FORMATTAZIONE, SERIE E-STANDARD & PERSISTENZA
   ========================================================================== */

const E_SERIES_TABLES = {
    E12: [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2],
    E24: [1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1],
    E96: [
        1.00, 1.02, 1.05, 1.07, 1.10, 1.13, 1.15, 1.18, 1.21, 1.24, 1.27, 1.30,
        1.33, 1.37, 1.40, 1.43, 1.47, 1.50, 1.54, 1.58, 1.62, 1.65, 1.69, 1.74,
        1.78, 1.82, 1.87, 1.91, 1.96, 2.00, 2.05, 2.10, 2.15, 2.21, 2.26, 2.32,
        2.37, 2.43, 2.49, 2.55, 2.61, 2.67, 2.74, 2.80, 2.87, 2.94, 3.01, 3.09,
        3.16, 3.24, 3.32, 3.40, 3.48, 3.57, 3.65, 3.74, 3.83, 3.92, 4.02, 4.12,
        4.22, 4.32, 4.42, 4.53, 4.64, 4.75, 4.87, 4.99, 5.11, 5.23, 5.36, 5.49,
        5.62, 5.76, 5.90, 6.04, 6.19, 6.34, 6.49, 6.65, 6.81, 6.98, 7.15, 7.32,
        7.50, 7.68, 7.87, 8.06, 8.25, 8.45, 8.66, 8.87, 9.09, 9.31, 9.53, 9.76
    ]
};

function findNearestESeries(val, seriesName = 'E24') {
    if (!isFinite(val) || val <= 0) return null;
    const table = E_SERIES_TABLES[seriesName] || E_SERIES_TABLES.E24;
    const exp = Math.floor(Math.log10(val));
    let best = null;
    let bestDiff = Infinity;

    for (let e = exp - 1; e <= exp + 1; e++) {
        const mult = Math.pow(10, e);
        for (const base of table) {
            const candidate = base * mult;
            const diff = Math.abs(candidate - val);
            if (diff < bestDiff) {
                bestDiff = diff;
                best = candidate;
            }
        }
    }
    return best;
}

// URL DATASHEET PER SIGLA COMPONENTE
function getDatasheetUrl(partNumber) {
    return `https://www.alldatasheet.com/view.jsp?Searchword=${encodeURIComponent(partNumber)}`;
}

// NAVIGAZIONE HOME <-> MODULI
function goHome() {
    document.getElementById('home-screen').classList.add('active');
    document.querySelectorAll('.module-card').forEach(c => c.classList.remove('active'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openModule(modName) {
    document.getElementById('home-screen').classList.remove('active');
    document.querySelectorAll('.module-card').forEach(c => c.classList.remove('active'));

    const targetModule = document.getElementById('module-' + modName);
    if (targetModule) {
        targetModule.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (modName === 'led' && typeof initLedModule === 'function') initLedModule();
    if (modName === 'ne555' && typeof calcNE555 === 'function') calcNE555();
    if (modName === 'reg' && typeof calcRegulator === 'function') calcRegulator();
    if (modName === 'ohm' && typeof calcOhmSuite === 'function') calcOhmSuite();
    if (modName === 'capind' && typeof calcCapInd === 'function') calcCapInd();
    if (modName === 'capind' && typeof calcInductors === 'function') calcInductors();
    if (modName === 'pcb' && typeof calcPCB === 'function') calcPCB();
}

// TASTO ESC PER TORNARE ALLA HOME
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const activeTag = document.activeElement ? document.activeElement.tagName : '';
        if (activeTag === 'INPUT' || activeTag === 'SELECT' || activeTag === 'TEXTAREA') {
            document.activeElement.blur();
            return;
        }
        const home = document.getElementById('home-screen');
        if (home && !home.classList.contains('active')) {
            goHome();
        }
    }
});

// PERSISTENZA AUTOMATICA STATO INPUT (localStorage)
const STORAGE_KEY = 'electronic_lab_state_v2';

function saveWorkspaceState() {
    try {
        const state = {};
        document.querySelectorAll('input[id], select[id]').forEach(el => {
            if (el.id.includes('search')) return;
            state[el.id] = el.value;
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) { /* Ignora se localStorage è bloccato */ }
}

function restoreWorkspaceState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const state = JSON.parse(raw);
        Object.keys(state).forEach(id => {
            const el = document.getElementById(id);
            if (el && state[id] !== undefined) {
                el.value = state[id];
            }
        });
    } catch (_) { /* Ignora errori parsing */ }
}

document.addEventListener('input', (e) => {
    if (e.target && e.target.id) saveWorkspaceState();
});
document.addEventListener('change', (e) => {
    if (e.target && e.target.id) saveWorkspaceState();
});

// SOTTO-NAVIGAZIONE CODICE RESISTENZE (THT vs SMD)
function switchResSubMode(sub) {
    document.getElementById('subbtn-color').classList.toggle('active', sub === 'color');
    document.getElementById('subbtn-smd').classList.toggle('active', sub === 'smd');
    document.getElementById('subview-color').classList.toggle('active', sub === 'color');
    document.getElementById('subview-smd').classList.toggle('active', sub === 'smd');
}

// SOTTO-NAVIGAZIONE CONDENSATORI vs INDUTTORI (modulo capind)
function switchCapIndSubMode(sub) {
    document.getElementById('subbtn-cap')?.classList.toggle('active', sub === 'cap');
    document.getElementById('subbtn-ind')?.classList.toggle('active', sub === 'ind');
    document.getElementById('subview-cap')?.classList.toggle('active', sub === 'cap');
    document.getElementById('subview-ind')?.classList.toggle('active', sub === 'ind');
    if (sub === 'ind' && typeof calcInductors === 'function') calcInductors();
}

// FORMATTAZIONE VALORI
function formatOhms(val) {
    if (!isFinite(val) || val < 0) return "0.00 Ohm";
    if (val === 0) return "0.00 Ohm (Jumper)";
    if (val >= 1e9) return (val / 1e9).toFixed(3) + " GOhm";
    if (val >= 1e6) return (val / 1e6).toFixed(3) + " MOhm";
    if (val >= 1e3) return (val / 1e3).toFixed(3) + " kOhm";
    if (val < 1) return (val * 1000).toFixed(2) + " mOhm";
    return val.toFixed(2) + " Ohm";
}

function formatHz(val) {
    if (!isFinite(val) || val <= 0) return "0.00 Hz";
    if (val >= 1e9) return (val / 1e9).toFixed(3) + " GHz";
    if (val >= 1e6) return (val / 1e6).toFixed(3) + " MHz";
    if (val >= 1e3) return (val / 1e3).toFixed(3) + " kHz";
    if (val < 1) return (val * 1000).toFixed(2) + " mHz";
    return val.toFixed(2) + " Hz";
}

function formatTimeSec(sec) {
    if (!isFinite(sec) || sec <= 0) return "0.00 s";
    if (sec >= 1) return sec.toFixed(3) + " s";
    if (sec >= 1e-3) return (sec * 1e3).toFixed(3) + " ms";
    if (sec >= 1e-6) return (sec * 1e6).toFixed(2) + " µs";
    return (sec * 1e9).toFixed(2) + " ns";
}

function formatHenries(val) {
    if (!isFinite(val) || val <= 0) return "0 H";
    if (val >= 1) return val.toFixed(2) + " H";
    if (val >= 1e-3) return (val * 1e3).toFixed(2) + " mH";
    if (val >= 1e-6) return (val * 1e6).toFixed(2) + " µH";
    return (val * 1e9).toFixed(2) + " nH";
}

function formatFarads(val) {
    if (!isFinite(val) || val <= 0) return "0 F";
    if (val >= 1e-3) return (val * 1e3).toFixed(2) + " mF";
    if (val >= 1e-6) return (val * 1e6).toFixed(2) + " µF";
    if (val >= 1e-9) return (val * 1e9).toFixed(2) + " nF";
    return (val * 1e12).toFixed(2) + " pF";
}

/* --------------------------------------------------------------------------
   NUMERO "GREZZO" UNIFORME (SENZA UNITÀ)
   Punto come separatore decimale, nessun separatore delle migliaia,
   al massimo maxDecimals decimali, nessuno zero finale inutile.
   Esempi: 100000 -> "100000", 4.7 -> "4.7", (0.12345, 4) -> "0.1235".
   Default 3 decimali = stesso arrotondamento di toLocaleString() senza opzioni.
   Input non numerico, NaN o Infinity -> "---".
   -------------------------------------------------------------------------- */
function formatNumber(val, maxDecimals = 3) {
    if (typeof val !== 'number' || !isFinite(val)) return '---';
    let dec = Math.round(Number(maxDecimals));
    if (!isFinite(dec) || dec < 0) dec = 0;
    if (dec > 20) dec = 20;
    // 'en-US' + useGrouping:false -> punto decimale, niente migliaia,
    // stesso arrotondamento (ICU) usato finora da toLocaleString('it-IT')
    const s = val.toLocaleString('en-US', {
        useGrouping: false,
        minimumFractionDigits: 0,
        maximumFractionDigits: dec
    });
    // Evita "-0" quando un valore negativo piccolissimo arrotonda a zero
    return s === '-0' ? '0' : s;
}