// --- RENDERIZADOR COMPARATIVO DE MÚLTIPLES RESULTADOS ---

// Función secundaria: Obtiene la clase de medalla según el índice del ranking
function getRankPositionClass(index = 0) {
  const medals = ['medal-gold', 'medal-silver', 'medal-bronze'];
  return medals[index] || 'medal-normal';
}

// Componente Compacto: Construye la tarjeta de detalle interna de un repositorio
export function buildMiniResult(report = {}, repoName = '') {
  if (!report) return '';

  const { score = 0, testRatio = 0, languages = {}, debtItems = [], hasTests = false, hasReadme = false, hasCI = false, hasLicense = false } = report;

  // 1. Renderizado de la lista de lenguajes dominantes
  const languagesTemplate = Object.entries(languages)
    .slice(0, 5)
    .map(([langName, percentage]) => `
      <div class="mini-lang-row">
        <div class="mini-lang-meta"><span class="lang-name">${langName}</span><span class="lang-pct">${percentage}%</span></div>
        <div class="mini-bar-bg"><div class="mini-bar-fill" style="width: ${percentage}%"></div></div>
      </div>
    `).join('');

  // 2. Renderizado del checklist estructural
  const checkConfig = [
    [hasTests, 'Tests'], [hasReadme, 'README'], [hasCI, 'CI/CD'], [hasLicense, 'Licencia']
  ];
  const checksTemplate = checkConfig
    .map(([isApproved, label]) => `
      <div class="mini-check-box">
        <span>${label}</span>
        <span class="${isApproved ? 'check-ok' : 'check-no'}">${isApproved ? '✓' : '✗'}</span>
      </div>
    `).join('');

  // 3. Filtro y mapeo de deudas críticas de nivel alto
  const highDebtsTemplate = debtItems
    .filter(d => d && d.level === 'high')
    .map(d => `
      <div class="mini-debt-alert">
        <span class="debt-badge-red">⬥ Alta prioridad</span>
        <div class="debt-alert-text">${d.text || ''}</div>
      </div>
    `).join('');

  // Determinación de clases de color dinámicas según el puntaje de pruebas
  const testColorClass = testRatio >= 30 ? 'text-green' : testRatio >= 10 ? 'text-amber' : 'text-red';

  // 4. Retorno del cascarón HTML semántico limpio (Sin onclick inline)
  return `
    <div class="mini-score-grid">
      <div class="mini-score-item">
        <span class="score-number-big">${score}</span><span class="score-label-sub">Score</span>
        <div class="mini-bar-bg"><div class="mini-bar-fill score-bar" style="width: ${score}%"></div></div>
      </div>
      <div class="mini-score-item">
        <span class="score-number-big ${testColorClass}">${testRatio}%</span><span class="score-label-sub">Tests</span>
      </div>
    </div>
    
    <div class="mini-section">
      <div class="mini-section-title">Lenguajes</div>
      ${languagesTemplate}
    </div>
    
    <div class="mini-section">${checksTemplate}</div>
    
    ${highDebtsTemplate ? `<div class="mini-section"><div class="mini-section-title text-red">Deuda Alta</div>${highDebtsTemplate}</div>` : ''}
    
    <!-- El botón se queda sin onclick, el controlador se encargará de escucharlo -->
    <button class="btn-view-full-report" data-repo="${repoName}">Ver análisis completo →</button>
  `;
}

// Función Principal: Construye el listado general del Ranking
export function renderMultiResults(resultsList = []) {
  if (!Array.isArray(resultsList)) return;

  const successes = resultsList.filter(r => r && r.status === 'ok');
  const errors    = resultsList.filter(r => r && r.status === 'error');
  const sortedSuccesses = [...successes].sort((a, b) => (b.data?.score || 0) - (a.data?.score || 0));

  // Actualización de textos generales en el HTML fijo
  document.getElementById('multi-rname').textContent = `${resultsList.length} Repositorios Analizados`;
  document.getElementById('multi-rmeta').textContent = `${successes.length} exitosos · ${errors.length} errores · Análisis simultáneo completado`;

  const rankGridContainer = document.getElementById('rank-grid');
  if (!rankGridContainer) return;
  rankGridContainer.innerHTML = '';

  // 1. Renderizado de Proyectos Exitosos
  sortedSuccesses.forEach((repoItem, index) => {
    const itemWrapper = document.createElement('div');
    itemWrapper.className = 'rank-item-wrapper';

    const mainLanguage = Object.keys(repoItem.data.languages || {})[0] || '—';

    // Construcción de la tarjeta principal
    itemWrapper.innerHTML = `
      <div class="rank-item-row" data-index="${index}">
        <div class="rank-position-box ${getRankPositionClass(index)}">${index + 1}</div>
        <div class="rank-info-box">
          <div class="rank-repo-name">${repoItem.repoName}</div>
          <div class="rank-repo-details">
            ${repoItem.data.totalFiles || 0} archivos · ${mainLanguage} · 
            ${repoItem.data.hasTests ? '✓ Tests' : '✗ Sin tests'} · 
            ${repoItem.data.hasCI ? '✓ CI/CD' : '✗ Sin CI'}
          </div>
        </div>
        <div class="rank-score-box">${repoItem.data.score || 0}</div>
        <div class="rank-arrow-indicator">›</div>
      </div>
      <!-- Panel Desplegable Oculto (Detail Panel) -->
      <div class="rank-detail-panel" id="detail-panel-${index}">
        <div class="rank-detail-inner" id="detail-inner-${index}"></div>
      </div>`;

    // CONEXIÓN MODULAR DE EVENTOS (Adiós onclick inline)
    const rowElement = itemWrapper.querySelector('.rank-item-row');
    rowElement.addEventListener('click', () => {
      // Si existe una función global o importada llamada toggleDetail, la ejecutamos
      if (typeof toggleDetail === 'function') {
        toggleDetail(index, repoItem.data, repoItem.repoName);
      }
    });

    rankGridContainer.appendChild(itemWrapper);
  });

  // 2. Renderizado de Proyectos con Error
  errors.forEach(repoError => {
    const errorWrapper = document.createElement('div');
    errorWrapper.className = 'rank-item-wrapper error';
    errorWrapper.innerHTML = `
      <div class="rank-item-row error-state">
        <div class="rank-position-box error-icon">✗</div>
        <div class="rank-info-box">
          <div class="rank-repo-name">${repoError.repoName || 'Repositorio'}</div>
          <div class="rank-repo-details text-red">${repoError.error || 'Falla en el análisis'}</div>
        </div>
      </div>`;
    
    rankGridContainer.appendChild(errorWrapper);
  });

  // Mostramos el panel de resultados múltiples llamando a tu router visual central
  if (typeof show === 'function') {
    show('multi-res');
  }
}
