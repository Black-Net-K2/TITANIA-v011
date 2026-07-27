// Importamos los motores asíncronos y las funciones de exportación de tus submódulos
import { start, startSingle, startMulti } from './pipeline.js';
import { loadMemory, clearMemory }        from './storage.js';
import { downloadMultiTXT }               from './reportService.js';
import { show }                           from './ui/screens.js';

// Estado de control de inputs locales
let currentRepoCount = 1;

// --- FUNCIÓN DE MANIPULACIÓN DEL DOM: RENDERIZADO DE ENTRADAS DINÁMICAS ---
function renderRepoInputs() {
  const container = document.getElementById('repo-inputs');
  const actionButton = document.getElementById('gbtn');
  if (!container || !actionButton) return;

  container.innerHTML = '';
  
  for (let i = 0; i < currentRepoCount; i++) {
    const row = document.createElement('div');
    row.className = `repo-input-row ${i === 0 ? 'primary' : ''}`;
    row.innerHTML = `
      <div class="repo-idx">${i + 1}</div>
      <input type="text" id="repo-url-${i}" class="finp" placeholder="https://github.com" />
    `;
    container.appendChild(row);
  }

  // Modificamos dinámicamente el texto del botón de envío principal
  actionButton.textContent = currentRepoCount === 1 
    ? "Analizar 1 Repositorio →" 
    : `Analizar ${currentRepoCount} Repositorios en paralelo →`;
}

// --- CONTROLLER: MANEJO DEL CONTADOR DE REPOSITORIOS ---
function updateRepoCount(delta) {
  const display = document.getElementById('cnt-display');
  const newCount = currentRepoCount + delta;
  
  if (newCount >= 1 && newCount <= 15) {
    currentRepoCount = newCount;
    if (display) display.textContent = currentRepoCount;
    renderRepoInputs();
    highlightActivePreset(currentRepoCount);
  }
}

function setExactRepoCount(value) {
  const display = document.getElementById('cnt-display');
  if (value >= 1 && value <= 15) {
    currentRepoCount = value;
    if (display) display.textContent = currentRepoCount;
    renderRepoInputs();
    highlightActivePreset(currentRepoCount);
  }
}

function highlightActivePreset(value) {
  const presets = document.querySelectorAll('.cnt-preset');
  presets.forEach(btn => {
    const presetVal = parseInt(btn.getAttribute('data-value'), 10);
    if (presetVal === value) btn.classList.add('active');
    else btn.classList.remove('active');
  });
}

// --- ROUTER: CONTROL DE VISTAS DE PANTALLA ---
function goHome() {
  const backBtn = document.getElementById('back-btn');
  if (backBtn) backBtn.style.display = 'none';
  show('home');
}

function toggleMemView() {
  const memPanel = document.getElementById('mem-panel');
  const isCurrentlyOpen = memPanel && memPanel.classList.contains('on');
  
  if (isCurrentlyOpen) {
    goHome();
  } else {
    const backBtn = document.getElementById('back-btn');
    if (backBtn) backBtn.style.display = 'flex';
    show('mem-panel');
  }
}

// --- INITIALIZER: CONEXIÓN ABSOLUTA DE EVENTOS (DOM Ready) ---
document.addEventListener('DOMContentLoaded', () => {
  console.log("🚀 Titania v0.6: Capa de Presentación Inicializada de forma Modular.");

  // 1. Inicializamos las cajas de entrada por defecto
  renderRepoInputs();

  // 2. Conectamos los botones de control de cantidad (+ / -)
  document.getElementById('btn-count-minus')?.addEventListener('click', () => updateRepoCount(-1));
  document.getElementById('btn-count-plus')?.addEventListener('click', () => updateRepoCount(1));

  // 3. Conectamos los accesos rápidos (Presets) mediante delegación de datos
  document.getElementById('presets-container')?.addEventListener('click', (event) => {
    const presetButton = event.target.closest('.cnt-preset');
    if (presetButton) {
      const targetValue = parseInt(presetButton.getAttribute('data-value'), 10);
      setExactRepoCount(targetValue);
    }
  });

  // 4. Conectamos el botón principal de disparo del análisis
  document.getElementById('gbtn')?.addEventListener('click', () => {
    // Le pasamos el conteo exacto de inputs actuales como parámetro seguro
    start(currentRepoCount); 
  });

  // 5. Conectamos el ecosistema de la Memoria Local e Historial
  document.getElementById('mem-btn')?.addEventListener('click', toggleMemView);
  document.getElementById('btn-close-mem')?.addEventListener('click', goHome);
  document.getElementById('back-btn')?.addEventListener('click', goHome);

  document.getElementById('btn-clear-mem')?.addEventListener('click', () => {
    if (confirm('¿Borrar toda la memoria de Titania? Esta acción no se puede deshacer.')) {
      clearMemory();
      document.getElementById('mem-btn').textContent = "0 análisis";
      goHome();
    }
  });

  // 6. Conectamos los exportadores del panel de resultados múltiples
  document.getElementById('btn-export-multi')?.addEventListener('click', () => {
    // Pasamos de forma segura la variable que contiene los resultados del lote
    if (window._multiResults) {
      downloadMultiTXT(window._multiResults);
    } else {
      alert("No hay resultados disponibles para exportar.");
    }
  });

  document.getElementById('btn-new-analysis')?.addEventListener('click', goHome);
});
