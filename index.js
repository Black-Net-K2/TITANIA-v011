import { LANG_MAP, CODE_EXT, TEST_PAT, CI_PAT, CFG_FILES } from '../constants.js';
import { classifyRepo }          from './classifier.js';
import { computeScore }          from './score.js';
import { computeDebt }           from './debt.js';
import { computeRecs }           from './recommendations.js';
import { computeChecks }         from './checks.js';
import { computeMaintainability } from './maintainability.js';

// --- APARTADO 1: EXTRACTOR DE ESTADÍSTICAS REPOSITORIO (Helper) ---
function extractTreeMetrics(files = [], paths = []) {
  // 1. Conteo y cálculo de lenguajes dominantes
  const extCount = {};
  for (const f of files) {
    if (!f.path) continue;
    const ext = (f.path.split('.').pop() || '').toLowerCase();
    const lang = LANG_MAP[ext];
    if (lang) extCount[lang] = (extCount[lang] || 0) + 1;
  }
  const totalLang = Object.values(extCount).reduce((a, b) => a + b, 0) || 1;
  const languages = Object.fromEntries(
    Object.entries(extCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([l, c]) => [l, Math.round((c * 100) / totalLang)])
  );

  // 2. Clasificación de archivos base
  const codeFiles = files.filter(f => f.path && CODE_EXT.has((f.path.split('.').pop() || '').toLowerCase()));
  const testFiles = files.filter(f => f.path && TEST_PAT.some(p => f.path.toLowerCase().includes(p)));
  const testRatio = codeFiles.length > 0 ? Math.round((testFiles.length * 100) / codeFiles.length) : 0;

  // 3. Extracción de Archivos más Pesados (Top Files)
  const topFiles = files
    .filter(f => (f.size || 0) > 0)
    .sort((a, b) => (b.size || 0) - (a.size || 0))
    .slice(0, 8)
    .map(f => {
      const isNested = f.path.includes('/');
      return {
        name: isNested 
          ? `${f.path.split('/').pop()} · /${f.path.split('/').slice(0, -1).join('/')}` 
          : f.path,
        size: Math.round(((f.size || 0) / 1024) * 10) / 10
      };
    });

  // 4. Mapeo de directorios raíz
  const rootDirsMap = {};
  for (const f of files) {
    if (!f.path) continue;
    const segments = f.path.split('/');
    if (segments.length > 1) rootDirsMap[segments[0]] = (rootDirsMap[segments[0]] || 0) + 1;
  }
  const topDirs = Object.entries(rootDirsMap).sort((a, b) => b[1] - a[1]).slice(0, 8);

  // 5. Análisis de patrones duplicados y profundidad
  const nameCount = {};
  for (const f of files) {
    if (!f.path) continue;
    const name = f.path.split('/').pop().toLowerCase();
    const ext = name.split('.').pop() || '';
    if (CODE_EXT.has(ext)) nameCount[name] = (nameCount[name] || 0) + 1;
  }
  const dupCandidates = Object.values(nameCount).filter(c => c > 2).length;
  
  const maxDepth = files.length > 0 ? Math.max(...files.map(f => (f.path || '').split('/').length - 1), 0) : 0;
  const totalSize = Math.round(files.reduce((acc, f) => acc + (f.size || 0), 0) / 1024);
  const bigFiles = files.filter(f => (f.size || 0) > 100000).length;
  const rootFiles = files.filter(f => f.path && !f.path.includes('/')).length;

  return {
    languages, codeFiles, testFiles, testRatio, topFiles, topDirs,
    dupCandidates, maxDepth, totalSize, bigFiles, rootFiles
  };
}

// --- APARTADO 2: FUNCIÓN PRINCIPAL (El Coordinador) ---
export function analyzeTree(items = [], meta = {}) {
  // Aseguramos separación limpia de elementos de la API
  const files = items.filter(i => i && i.type === 'blob');
  const dirs  = items.filter(i => i && i.type === 'tree');
  const paths = items.filter(i => i && i.path).map(i => i.path.toLowerCase());

  // Ejecutamos la extracción de métricas crudas
  const metrics = extractTreeMetrics(files, paths);

  // Evaluaciones booleanas estructurales
  const hasTests = paths.some(p => TEST_PAT.some(t => p.includes(t)));
  const hasReadme = paths.some(p => p === 'readme' || p === 'readme.md' || p === 'readme.txt');
  const hasCI = paths.some(p => CI_PAT.some(c => p.includes(c)));
  const hasConfig = paths.some(p => CFG_FILES.some(c => p === c || p.endsWith('/' + c)));
  const hasDocFolder = paths.some(p => p.startsWith('docs/') || p === 'docs');
  const hasDocker = paths.some(p => p.includes('dockerfile') || p.includes('docker-compose'));
  const hasLicense = paths.some(p => p.includes('license'));

  // Construcción del paquete de datos unificado para los motores
  const baseData = {
    hasTests, hasReadme, hasCI, hasConfig, hasDocFolder, hasDocker, hasLicense,
    testRatio: metrics.testRatio,
    bigFiles: metrics.bigFiles,
    rootFiles: metrics.rootFiles,
    maxDepth: metrics.maxDepth,
    dupCandidates: metrics.dupCandidates,
    codeFiles: metrics.codeFiles.length,
    hasDVC: paths.some(p => p.includes('.dvc') || p === 'dvc.yaml'),
    hasMLFlow: paths.some(p => p.includes('mlflow') || p === 'mlruns')
  };

  // Inyección de dependencias modularizada (Ejecución de Orquesta)
  const classification  = classifyRepo(files, paths, metrics.languages);
  const score           = computeScore(classification, baseData, paths);
  const debtItems       = computeDebt(files, paths, classification, baseData);
  const recs            = computeRecs(files, paths, classification, baseData, debtItems);
  const checks          = computeChecks(classification, baseData, paths);
  const maintainability = computeMaintainability(files, paths, classification, baseData);

  // Retorno unificado del reporte estructurado
  return {
    totalFiles: files.length, 
    codeFiles: metrics.codeFiles.length, 
    directories: dirs.length,
    languagesCount: Object.keys(metrics.languages).length, 
    languages: metrics.languages, 
    topFiles: metrics.topFiles, 
    topDirs: metrics.topDirs,
    hasTests, hasReadme, hasCI, hasConfig, hasDocFolder, hasDocker, hasLicense,
    rootFiles: metrics.rootFiles, 
    bigFiles: metrics.bigFiles, 
    testRatio: metrics.testRatio, 
    maxDepth: metrics.maxDepth, 
    dupCandidates: metrics.dupCandidates,
    score, debtItems, recs, checks, maintainability,
    classification,
    tipo: classification.label,
    meta, 
    testFiles: metrics.testFiles.length, 
    totalSize: metrics.totalSize,
  };
}
