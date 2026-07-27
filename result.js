// Importamos únicamente los componentes visuales ya modularizados
import { renderBenchmarkHTML }      from './benchmark.js';
import { renderHotspotsHTML }       from './hotspots.js';
import { renderBusinessImpactHTML } from './business.js';
import { convertMarkdownToHtml }    from './gemini-card.js';
import { computeAllAnalyticMetrics } from '../memory/analytics.js';

// --- APARTADO 1: SUB-COMPONENTES VISUALES ATÓMICOS (Templates Limpios) ---

function renderClassificationCard(cls = {}) {
  const typeClasses = { ml: 'type-ml', educational: 'type-edu', library: 'type-lib', prototype: 'type-proto', microservice: 'type-ms', production: 'type-prod' };
  const currentClass = typeClasses[cls.type] || 'type-default';

  let specialMetricsTemplate = `<div class="sr"><span class="sk">Evaluación</span><span class="sv">Criterios ajustados a ${cls.label?.toLowerCase() || 'producción'}</span></div>`;

  if (cls.type === 'ml') {
    specialMetricsTemplate = `
      <div class="sr"><span class="sk">Notebooks</span><span class="sv">${cls.notebookCount || 0} detectados</span></div>
      <div class="sr"><span class="sk">Data DVC</span><span class="sv ${cls.hasDVC ? 'text-green' : 'text-red'}">${cls.hasDVC ? '✓ Configurado' : '✗ No configurado — riesgo de irreproducibilidad'}</span></div>
      <div class="sr"><span class="sk">Experiments</span><span class="sv ${cls.hasMLFlow ? 'text-green' : 'text-amber'}">${cls.hasMLFlow ? '✓ MLflow/W&B detectado' : '✗ Sin tracking de experimentos'}</span></div>
      <div class="sr"><span class="sk">Scripts</span><span class="sv ${cls.hasMLScripts ? 'text-green' : 'text-red'}">${cls.hasMLScripts ? '✓ Scripts Python presentes' : '✗ Solo notebooks — no desplegable'}</span></div>`;
  } else if (cls.type === 'educational') {
    specialMetricsTemplate = `
      <div class="sr"><span class="sk">Notebooks</span><span class="sv">${cls.notebookCount || 0} notebooks de aprendizaje</span></div>
      <div class="sr"><span class="sk">Nota</span><span class="sv text-blue">Evaluado con criterios pedagógicos, no de producción</span></div>`;
  } else if (cls.type === 'resource') {
    specialMetricsTemplate = `
      <div class="sr"><span class="sk">Tipo</span><span class="sv">Repositorio de documentación o recursos curados</span></div>
      <div class="sr"><span class="sk">Nota</span><span class="sv text-gold">Evaluado por calidad de contenido, no por métricas de código</span></div>`;
  }

  return `
    <div class="card classification-card ${currentClass}">
      <div class="card-header border-dynamic">
        <span class="header-label dynamic-color">${cls.icon || '◆'} ${cls.contextLabel || 'Diagnóstico'}</span>
        <span class="header-sublabel-right">${cls.label || 'Desconocido'}</span>
      </div>
      <div class="card-body">
        ${specialMetricsTemplate}
      </div>
    </div>`;
}

function renderMaintainabilityCard(mnt = {}) {
  const metrics = [
    { label: 'Testabilidad', val: mnt.testabilidad || 0, desc: 'Capacidad de validar cambios sin romper el sistema' },
    { label: 'Complejidad estructural', val: mnt.complejidad || 0, desc: 'Claridad de la arquitectura y separación de módulos' },
    { label: 'Acoplamiento', val: mnt.acoplamiento || 0, desc: 'Independencia entre componentes del sistema' }
  ];

  const barsTemplate = metrics.map(m => {
    const statusClass = m.val >= 65 ? 'status-green' : m.val >= 40 ? 'status-amber' : 'status-red';
    return `
      <div class="maintainability-metric-row">
        <div class="metric-header">
          <span class="metric-label-text">${m.label}</span>
          <span class="metric-value-number ${statusClass}">${m.val}</span>
        </div>
        <div class="progress-bar-container">
          <div class="progress-bar-fill ${statusClass}" style="width: ${m.val}%"></div>
        </div>
        <div class="metric-description-text">${m.desc}</div>
      </div>`;
  }).join('');

  const riskClass = mnt.riesgo > 65 ? 'risk-high' : mnt.riesgo > 40 ? 'risk-med' : 'risk-low';
  const riskFeedback = mnt.riesgo > 65 
    ? 'Cada modificación es una apuesta. Se requiere inversión urgente en tests y documentación.' 
    : mnt.riesgo > 40 
      ? 'Cambios moderadamente riesgosos. Tests parciales dan algo de seguridad.' 
      : 'Riesgo controlado. El sistema tiene mecanismos de validación.';

  return `
    <div class="card maintainability-card">
      <div class="card-header"><span class="header-label">Mantenibilidad del Sistema</span></div>
      <div class="card-body">
        ${barsTemplate}
        <div class="risk-summary-box ${riskClass}">
          <div class="risk-box-title">Riesgo de cambio: ${mnt.riesgo || 0}%</div>
          <div class="risk-box-desc">${riskFeedback}</div>
        </div>
      </div>
    </div>`;
}

function renderComparisonWidgetHTML(analyticsData) {
  // Reparamos el final del código que la IA cortó por completo.
  // Ahora consume limpiamente los datos unificados calculados por tu motor de analítica
  if (!analyticsData || analyticsData.isFirstAnalysis) return '';

  const { avgScore = 0, avgTests = 0, avgFiles = 0, totalCompared = 0, similarLangsCount = 0 } = analyticsData;

  return `
    <div class="card comparison-history-card">
      <div class="card-header"><span class="header-label">📊 Comparativa de Rendimiento Histórico</span></div>
      <div class="card-body">
        <div class="comparison-grid">
          <div class="comparison-stat-box">
            <div class="comp-stat-title">Promedio de Scores</div>
            <div class="comp-stat-value">${avgScore}/100</div>
          </div>
          <div class="comparison-stat-box">
            <div class="comp-stat-title">Promedio Cobertura</div>
            <div class="comp-stat-value">${avgTests}%</div>
          </div>
          <div class="comparison-stat-box">
            <div class="comp-stat-title">Tamaño Historial</div>
            <div class="comp-stat-value">${avgFiles} archivos</div>
          </div>
        </div>
        <div class="comparison-footer-text">
          Comparado contra <b>${totalCompared} repositorios</b> guardados locales · <b>${similarLangsCount}</b> comparten tecnologías similares.
        </div>
      </div>
    </div>`;
}

// --- APARTADO 2: CONTROLADOR GENERAL DE INYECCIÓN DE LA INTERFAZ ---
export function renderResults(reportData = {}, repoName = 'repositorio', isNavigatingFromMemory = false) {
  // 1. Extracción defensiva de datos y valores por defecto
  const cls  = reportData.classification || { type: 'production', label: 'Aplicación de Producción', icon: '◼', contextLabel: 'Modo: Diagnóstico' };
  const mnt  = reportData.maintainability || { complejidad: 50, testabilidad: 30, riesgo: 60, acoplamiento: 50 };
  const checksList = reportData.checks || [];
  const topFilesList = reportData.topFiles || [];
  const topDirsList  = reportData.topDirs || [];
  const debtItemsList = reportData.debtItems || [];
  const recommendationsList = reportData.recs || [];

  // Ejecutamos el motor de analítica cruzada de forma eficiente
  const calculatedAnalytics = computeAllAnalyticMetrics(reportData, repoName);

  // 2. Renderizado de micro-componentes de la barra lateral (Checks e Idiomas)
  const checksTemplate = checksList.map(([isApproved, label]) => `
    <div class="mini-check-box">
      <span>${label}</span>
      <span class="${isApproved ? 'check-ok' : 'check-no'}">${isApproved ? '✓ SÍ' : '✗ NO'}</span>
    </div>`).join('');

  const languagesTemplate = Object.entries(reportData.languages || {}).map(([lang, pct]) => `
    <div class="mini-lang-row">
      <div class="mini-lang-meta"><span class="lang-name">${lang}</span><span class="lang-pct">${pct}%</span></div>
      <div class="mini-bar-bg"><div class="mini-bar-fill" style="width: ${pct}%"></div></div>
    </div>`).join('') || '<div class="empty-state-text">Sin archivos de código detectados.</div>';

  // 3. Renderizado de Resumen de Inventario y Estructura
  const summaryTemplate = [
    ['Clasificación', cls.label],
    ['Tests', reportData.hasTests ? `Sí — ${reportData.testFiles || 0} archivos (${reportData.testRatio || 0}% del código)` : 'No detectados'],
    ['CI/CD', reportData.hasCI ? 'Pipeline configurado' : 'Sin integración continua'],
    ['Docs', reportData.hasReadme ? (reportData.hasDocFolder ? 'README + /docs' : 'Solo README') : 'Sin documentación'],
    ['Profundidad', `${reportData.maxDepth || 0} niveles máximo`],
    ['Archivos críticos', reportData.bigFiles > 0 ? `${reportData.bigFiles} archivos >100KB` : 'Ninguno detectado']
  ].map(([key, val]) => `<div class="sr"><span class="sk">${key}</span><span class="sv">${val}</span></div>`).join('');

  const filesListTemplate = topFilesList.map(f => `<div class="fi"><span class="fn">${f.name}</span><span class="fs">${f.size} KB</span></div>`).join('') || '<div class="empty-state-text">Sin datos de archivos.</div>';
  const dirsListTemplate  = topDirsList.map(([dir, count]) => `<div class="di"><span class="diic">▸</span><span class="din">/${dir}</span><span class="dic">${count} archivos</span></div>`).join('') || '<div class="empty-state-text">Estructura de directorios plana.</div>';

  // 4. Renderizado del listado jerárquico de Deudas y Alertas
  const debtListTemplate = debtItemsList.map(d => `
    <div class="db-item-alert ${d.level || 'low'}">
      <div class="db-alert-header">
        <span class="db-badge">${d.level === 'high' ? '⬥ Alta prioridad' : d.level === 'med' ? '⬥ Media prioridad' : '⬥ Baja prioridad'}${d.category ? ' · ' + d.category : ''}</span>
        ${d.cost ? `<span class="db-cost-tag">Costo estimado: ${d.cost}</span>` : ''}
      </div>
      <div class="db-alert-body-text">${d.text || ''}</div>
    </div>`).join('');

  // 5. Renderizado del Plan Cronológico de Recomendaciones
  const recsListTemplate = recommendationsList.map((recText, i) => `
    <div class="recommendation-row-item">
      <div class="rec-number.-index">${String(i + 1).padStart(2, '0')}</div>
