import { loadMemory } from './storage.js';

// --- APARTADO 1: FUNCIONES MATEMÁTICAS PURAS (Helpers) ---

// Calcula el percentil de forma segura
const calculatePercentile = (array = [], value = 0) => {
  if (array.length === 0) return 0;
  const countLower = array.filter(x => Number(x) < value).length;
  return Math.round((countLower / array.length) * 100);
};

// Calcula el promedio de un arreglo numérico protegiéndose de divisiones por cero
const calculateAverage = (array = []) => {
  if (array.length === 0) return 0;
  const sum = array.reduce((acc, val) => acc + (Number(val) || 0), 0);
  return Math.round(sum / array.length);
};

// --- APARTADO 2: MOTOR DE BENCHMARKING ---
export function computeBenchmarks(currentData = {}, currentRepoName = '') {
  // 1. Carga defensiva del historial de memoria
  const rawMemory = typeof loadMemory === 'function' ? loadMemory() : [];
  
  // Filtramos para no compararnos con el reporte que se está generando exactamente en este segundo
  const historicalData = rawMemory.filter(item => item && item.repoName !== currentRepoName);
  
  // Requisito mínimo de la muestra estadística para que la comparativa tenga sentido real
  if (historicalData.length < 2) return null;

  // 2. Extracción y normalización de métricas históricas
  const historicalScores = historicalData.map(m => m.score ?? 0);
  const historicalTests  = historicalData.map(m => m.testRatio ?? 0);
  const historicalDebts  = historicalData.map(m => (m.debtItems || []).filter(d => d.level === 'high').length);

  // 3. Segmentación por el mismo tipo de arquitectura arquitectónica (Filtro por nicho)
  const currentType = currentData.classification?.type;
  const sameTypeGroup = historicalData.filter(m => m.classification?.type === currentType);
  
  const typeScorePct = sameTypeGroup.length >= 2
    ? calculatePercentile(sameTypeGroup.map(m => m.score ?? 0), currentData.score ?? 0)
    : null;

  // Conteo seguro de la deuda alta del repositorio actual
  const currentHighDebts = (currentData.debtItems || []).filter(d => d.level === 'high').length;

  // 4. Construcción del Reporte Estadístico Final
  return {
    scorePct:      calculatePercentile(historicalScores, currentData.score ?? 0),
    testPct:       calculatePercentile(historicalTests,  currentData.testRatio ?? 0),
    debtPct:       100 - calculatePercentile(historicalDebts, currentHighDebts),
    typeScorePct,
    total:         historicalData.length,
    sameTypeCount: sameTypeGroup.length,
    avgScore:      calculateAverage(historicalScores),
    avgTests:      calculateAverage(historicalTests),
    // Protección contra el -Infinity: si no hay datos, el valor máximo por defecto es 0
    bestScore:     historicalScores.length > 0 ? Math.max(...historicalScores) : 0,
  };
}
