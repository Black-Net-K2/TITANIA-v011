// 1. Funciones utilitarias de traducción puramente semánticas
function getBenchmarkColorClass(percentage = 0) {
  if (percentage >= 65) return 'status-green';
  if (percentage >= 40) return 'status-amber';
  return 'status-red';
}

function getBenchmarkLabel(percentage = 0) {
  if (percentage >= 75) return `top ${100 - percentage}%`;
  if (percentage >= 50) return 'mitad superior';
  if (percentage >= 25) return 'mitad inferior';
  return `bottom ${percentage}%`;
}

// 2. Componente de barra de progreso basado en clases CSS
function renderProgressBar(percentage = 0, statusClass = '') {
  // Solo el ancho (width) se queda inline por ser una métrica matemática variable
  return `
    <div class="progress-bar-container">
      <div class="progress-bar-fill ${statusClass}" style="width: ${percentage}%"></div>
    </div>
  `;
}

// 3. Función principal de renderizado de componentes
export function renderBenchmarkHTML(benchmarkData = {}) {
  // Control defensivo: si no hay datos de analítica, devolvemos un string vacío de forma segura
  if (!benchmarkData || Object.keys(benchmarkData).length === 0) return '';

  const {
    scorePct = 0, avgScore = 0, bestScore = 0,
    testPct = 0, avgTests = 0,
    debtPct = 0,
    typeScorePct = null, sameTypeCount = 0, total = 0
  } = benchmarkData;

  // Procesamos los estados y etiquetas dinámicas antes de armar el HTML
  const scoreColor = getBenchmarkColorClass(scorePct);
  const testColor  = getBenchmarkColorClass(testPct);
  const debtColor  = getBenchmarkColorClass(debtPct);

  // Renderizado condicional de la fila por tipo (Vs mismo tipo)
  let typeRowTemplate = '';
  if (typeScorePct !== null && sameTypeCount >= 2) {
    const typeColor = getBenchmarkColorClass(typeScorePct);
    typeRowTemplate = `
      <div class="cmp-row">
        <span class="cmp-key">Vs mismo tipo (${sameTypeCount} repos)</span>
        <span class="cmp-val ${typeColor}">Supera al ${typeScorePct}% · ${getBenchmarkLabel(typeScorePct)}</span>
      </div>
    `;
  }

  // Retornamos el cascarón HTML semántico limpio de inline styles invasivos
  return `
    <div class="card benchmark-card">
      <div class="card-header font-purple">
        <span class="header-label">◈ Benchmarking — ${total} repos en historial</span>
      </div>
      <div class="card-body">
        
        <!-- Bloque 1: Score de Salud -->
        <div class="benchmark-metric-group">
          <div class="metric-meta">
            <span class="metric-name">Score de salud</span>
            <span class="metric-status ${scoreColor}">Supera al ${scorePct}% · ${getBenchmarkLabel(scorePct)}</span>
          </div>
          ${renderProgressBar(scorePct, scoreColor)}
          <span class="metric-subtext">Promedio: ${avgScore} · Mejor: ${bestScore}</span>
        </div>

        <!-- Bloque 2: Cobertura de Tests -->
        <div class="benchmark-metric-group">
          <div class="metric-meta">
            <span class="metric-name">Cobertura tests</span>
            <span class="metric-status ${testColor}">Supera al ${testPct}% · ${getBenchmarkLabel(testPct)}</span>
          </div>
          ${renderProgressBar(testPct, testColor)}
          <span class="metric-subtext">Promedio historial: ${avgTests}%</span>
        </div>

        <!-- Bloque 3: Salud de Deuda -->
        <div class="benchmark-metric-group">
          <div class="metric-meta">
            <span class="metric-name">Salud de deuda</span>
            <span class="metric-status ${debtColor}">Mejor que el ${debtPct}% en deuda alta</span>
          </div>
          ${renderProgressBar(debtPct, debtColor)}
        </div>

        <!-- Fila condicional de nicho arquitectónico -->
        ${typeRowTemplate}

      </div>
    </div>`;
}
