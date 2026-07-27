import { loadMemory } from './storage.js';

// Funciones utilitarias para proteger las matemáticas
const safeNumber = (val) => Number(val) || 0;

const calculatePercentile = (array = [], value = 0) => {
  if (array.length === 0) return 0;
  const countLower = array.filter(x => safeNumber(x) < value).length;
  return Math.round((countLower / array.length) * 100);
};

// MOTOR UNIFICADO DE ANALÍTICA Y COMPARATIVAS
export function computeAllAnalyticMetrics(currentData = {}, currentRepoName = '') {
  // 1. Capa de Datos: Una sola lectura limpia a la memoria local
  const rawMemory = typeof loadMemory === 'function' ? loadMemory() : [];
  const historicalData = rawMemory.filter(item => item && item.repoName !== currentRepoName);
  
  // Si no hay historial suficiente, devolvemos un reporte vacío pero seguro
  if (historicalData.length === 0) return null;

  // 2. Extracción y Normalización Segura de Datos (Evita NaN)
  const scores = historicalData.map(m => safeNumber(m.score));
  const tests  = historicalData.map(m => safeNumber(m.testRatio));
  const files  = historicalData.map(m => safeNumber(m.totalFiles));
  const debts  = historicalData.map(m => (m.debtItems || []).filter(d => d.level === 'high').length);

  // 3. Cálculos de Promedios Globales (Sustituye a compareWithMemory)
  const totalCompared = historicalData.length;
  const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / totalCompared);
  const avgTests = Math.round(tests.reduce((a, b) => a + b, 0) / totalCompared);
  const avgFiles = Math.round(files.reduce((a, b) => a + b, 0) / totalCompared);

  // 4. Detección de Proyectos Similares por Lenguaje
  const currentLanguages = Object.keys(currentData.languages || {});
  const similar = historicalData.filter(m => 
    Object.keys(m.languages || {}).some(lang => currentLanguages.includes(lang))
  ).length;

  // 5. Segmentación por Nicho Arquitectónico (Sustituye a computeBenchmarks)
  const sameTypeGroup = historicalData.filter(m => m.classification?.type === currentData.classification?.type);
  const typeScorePct = sameTypeGroup.length >= 2
    ? calculatePercentile(sameTypeGroup.map(m => safeNumber(m.score)), safeNumber(currentData.score))
    : null;

  const currentHighDebts = (currentData.debtItems || []).filter(d => d.level === 'high').length;

  // 6. Retorno Único del Reporte de Analítica
  return {
    // Promedios e información general
    avgScore,
    avgTests,
    avgFiles,
    totalCompared,
    similar,
    
    // Percentiles de rendimiento
    scorePct:  calculatePercentile(scores, safeNumber(currentData.score)),
    testPct:   calculatePercentile(tests,  safeNumber(currentData.testRatio)),
    debtPct:   100 - calculatePercentile(debts, currentHighDebts),
    typeScorePct,
    sameTypeCount: sameTypeGroup.length,
    bestScore: scores.length > 0 ? Math.max(...scores) : 0
  };
}
