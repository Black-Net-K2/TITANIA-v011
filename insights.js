import { loadMemory } from './storage.js';

// Funciones utilitarias internas y seguras
const safeNumber = (val) => Number(val) || 0;

const calculatePercentile = (array = [], value = 0) => {
  if (array.length === 0) return 0;
  const countLower = array.filter(x => safeNumber(x) < value).length;
  return Math.round((countLower / array.length) * 100);
};

// --- MOTOR CENTRAL DE ANALÍTICA, BENCHMARKS E INSIGHTS ---
export function computeAllAnalyticMetrics(currentData = {}, currentRepoName = '') {
  // 1. Capa de Datos: Una única lectura limpia a la memoria local
  const rawMemory = typeof loadMemory === 'function' ? loadMemory() : [];
  const historicalData = rawMemory.filter(item => item && item.repoName !== currentRepoName);
  
  const currentScore = safeNumber(currentData.score);
  const currentHighDebts = (currentData.debtItems || []).filter(d => d.level === 'high').length;
  const currentLanguages = Object.keys(currentData.languages || {});

  // Caso base: Si es el primer repositorio analizado en la historia del software
  if (historicalData.length === 0) {
    return { isFirstAnalysis: true, totalCompared: 0, insights: [] };
  }

  // 2. Extracción y normalización de métricas
  const scores = historicalData.map(m => safeNumber(m.score));
  const tests  = historicalData.map(m => safeNumber(m.testRatio));
  const files  = historicalData.map(m => safeNumber(m.totalFiles));
  const debts  = historicalData.map(m => (m.debtItems || []).filter(d => d.level === 'high').length);

  // 3. Cálculos estadísticos globales
  const totalCompared = historicalData.length;
  const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / totalCompared);
  const avgTests = Math.round(tests.reduce((a, b) => a + b, 0) / totalCompared);
  const avgFiles = Math.round(files.reduce((a, b) => a + b, 0) / totalCompared);

  // Conteo de problemas recurrentes en el historial
  const historicalNoTestsCount = historicalData.filter(m => !m.hasTests).length;
  const historicalNoCICount    = historicalData.filter(m => !m.hasCI).length;

  // 4. Mapeo de lenguajes dominantes en el historial
  const langFrequency = {};
  rawMemory.forEach(m => Object.keys(m.languages || {}).forEach(l => { 
    langFrequency[l] = (langFrequency[l] || 0) + 1; 
  }));
  const topLangEntry = Object.entries(langFrequency).sort((a, b) => b[1] - a[1])[0];

  // 5. Análisis de tendencia cronológica segura (Últimos 3 análisis globales)
  const allScores = rawMemory.map(m => safeNumber(m.score));
  let trend = 'flat';
  if (allScores.length >= 3) {
    const ultimo = allScores[allScores.length - 1];
    const antepenultimo = allScores[allScores.length - 3];
    trend = ultimo > antepenultimo ? 'up' : ultimo < antepenultimo ? 'down' : 'flat';
  }

  // 6. Segmentación por nicho de arquitectura
  const sameTypeGroup = historicalData.filter(m => m.classification?.type === currentData.classification?.type);
  const typeScorePct = sameTypeGroup.length >= 2
    ? calculatePercentile(sameTypeGroup.map(m => safeNumber(m.score)), currentScore)
    : null;

  const similarLangsCount = historicalData.filter(m => 
    Object.keys(m.languages || {}).some(lang => currentLanguages.includes(lang))
  ).length;

  // 7. Comparación con un análisis previo del mismo repositorio (si existe)
  const prevAnalysis = historicalData.find(m => m.repoName === currentRepoName);
  const structuralEvolution = prevAnalysis 
    ? { prevScore: prevAnalysis.score, diff: currentScore - prevAnalysis.score }
    : null;

  // 8. CONSTRUCCIÓN DE INSIGHTS PUROS (Estructuras de datos, no HTML)
  const insights = [];
  const scoreDiff = currentScore - avgScore;

  insights.push({
    type: 'score_comparison',
    status: scoreDiff > 10 ? 'above' : scoreDiff < -10 ? 'below' : 'similar',
    value: currentScore,
    average: avgScore,
    diff: Math.abs(scoreDiff)
  });

  if (!currentData.hasTests && historicalNoTestsCount > 0) {
    insights.push({ type: 'test_leak', patternDetected: true, count: historicalNoTestsCount + 1, total: totalCompared + 1 });
  } else if (currentData.hasTests && historicalNoTestsCount > totalCompared / 2) {
    insights.push({ type: 'test_improvement', patternDetected: false });
  }

  if (similarLangsCount > 0) {
    insights.push({ type: 'language_match', count: similarLangsCount, sampleLangs: currentLanguages.slice(0, 2) });
  }

  if (structuralEvolution) {
    insights.push({ type: 'repo_evolution', ...structuralEvolution });
  }

  // 9. RETORNO DE LA CAPA ANALÍTICA UNIFICADA
  return {
    isFirstAnalysis: false,
    avgScore,
    avgTests,
    avgFiles,
    totalCompared,
    similarLangsCount,
    trend,
    topGlobalLanguage: topLangEntry ? { name: topLangEntry[0], count: topLangEntry[1] } : null,
    scorePct:  calculatePercentile(scores, currentScore),
    testPct:   calculatePercentile(tests,  safeNumber(currentData.testRatio)),
    debtPct:   100 - calculatePercentile(debts, currentHighDebts),
    typeScorePct,
    sameTypeCount: sameTypeGroup.length,
    bestScore: scores.length > 0 ? Math.max(...scores) : 0,
    insights: insights.slice(0, 4) // Limitamos a los 4 más importantes
  };
}
