// ==================== TITANIA - main.js ====================

import { repoCount } from './constants.js';
import { start } from './flow/start.js';
import { setCount, setCountTo, applyCount, renderRepoInputs } from './counter.js';

// === Inicializar todo ===
document.addEventListener('DOMContentLoaded', () => {
    console.log("🚀 TITANIA v0.6 cargada correctamente");

    // Exponer funciones (por si acaso)
    window.start = start;
    window.setCount = setCount;
    window.setCountTo = setCountTo;

    // Inicializar los inputs
    renderRepoInputs();

    // === Asignar todos los botones correctamente ===
    setupEventListeners();
});

function setupEventListeners() {

    // Botones de + y -
    document.querySelectorAll('.cnt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const delta = parseInt(btn.textContent) || (btn.textContent === '−' ? -1 : 1);
            setCount(delta);
        });
    });

    // Botones presets (1, 3, 5, 10, 15)
    document.querySelectorAll('.cnt-preset').forEach(btn => {
        btn.addEventListener('click', () => {
            const value = parseInt(btn.textContent);
            if (!isNaN(value)) setCountTo(value);
        });
    });

    // Botón principal Analizar
    const gbtn = document.getElementById('gbtn');
    if (gbtn) gbtn.addEventListener('click', start);

    // Otros botones
    const backBtn = document.getElementById('back-btn');
    if (backBtn) backBtn.addEventListener('click', goHome || (() => console.log("goHome no definido")));

    const memBtn = document.getElementById('mem-btn');
    if (memBtn) memBtn.addEventListener('click', toggleMem || (() => console.log("toggleMem no definido")));
}

// Hacer algunas funciones globales por compatibilidad
window.start = start;&& 
window.setCount = setCount;
window.setCountTo = setCountTo;