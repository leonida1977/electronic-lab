// URL DATASHEET PER SIGLA COMPONENTE
function getDatasheetUrl(partNumber) {
    return `https://www.alldatasheet.com/view.jsp?Searchword=${encodeURIComponent(partNumber)}`;
}

// NAVIGAZIONE HOME <-> MODULI
function goHome() {
    document.getElementById('home-screen').classList.add('active');
    document.getElementById('btn-back-home').classList.remove('visible');
    document.querySelectorAll('.module-card').forEach(c => c.classList.remove('active'));
}

function openModule(modName) {
    document.getElementById('home-screen').classList.remove('active');
    document.getElementById('btn-back-home').classList.add('visible');

    document.querySelectorAll('.module-card').forEach(c => c.classList.remove('active'));

    const targetModule = document.getElementById('module-' + modName);
    if (targetModule) {
        targetModule.classList.add('active');
    }

    if (modName === 'led' && typeof initLedModule === 'function') {
        initLedModule();
    }
}

// SOTTO-NAVIGAZIONE CODICE RESISTENZE (THT vs SMD)
function switchResSubMode(sub) {
    document.getElementById('subbtn-color').classList.toggle('active', sub === 'color');
    document.getElementById('subbtn-smd').classList.toggle('active', sub === 'smd');
    document.getElementById('subview-color').classList.toggle('active', sub === 'color');
    document.getElementById('subview-smd').classList.toggle('active', sub === 'smd');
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

function formatHenries(val) {
    if (!isFinite(val) || val <= 0) return "0 H";
    if (val >= 1) return val.toFixed(2) + " H";
    if (val >= 1e-3) return (val * 1e3).toFixed(2) + " mH";
    if (val >= 1e-6) return (val * 1e6).toFixed(2) + " uH";
    return (val * 1e9).toFixed(2) + " nH";
}

function formatFarads(val) {
    if (!isFinite(val) || val <= 0) return "0 F";
    if (val >= 1e-3) return (val * 1e3).toFixed(2) + " mF";
    if (val >= 1e-6) return (val * 1e6).toFixed(2) + " uF";
    if (val >= 1e-9) return (val * 1e9).toFixed(2) + " nF";
    return (val * 1e12).toFixed(2) + " pF";
}