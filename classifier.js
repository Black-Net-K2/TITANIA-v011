import { CODE_EXT, CI_PAT } from '../constants.js';

// --- APARTADO 1: EXTRACTORES DE DATOS (Funciones Utilitarias) ---
function extractBaseMetrics(files, paths, languages) {
  const allPaths = paths.join(' ');
  const langs = Object.keys(languages);
  const notebookFiles = files.filter(f => f.path.endsWith('.ipynb'));
  const pyFiles = files.filter(f => f.path.endsWith('.py'));
  
  const totalCodeF = files.filter(f => CODE_EXT.has((f.path.split('.').pop() || '').toLowerCase())).length;
  const totalMdF = files.filter(f => ['md', 'rst', 'txt'].includes((f.path.split('.').pop() || '').toLowerCase())).length;

  const REAL_CODE = new Set(['py','js','ts','jsx','tsx','java','kt','swift','go','rs','cpp','c','cs','php','rb','dart','vue','svelte','scala','ex','exs','erl','hs','lua','cbl','cob','pl','r']);
  const realCodeF = files.filter(f => {
    const ext = (f.path.split('.').pop() || '').toLowerCase();
    const inGithub = f.path.startsWith('.github/') || f.path.startsWith('.gitlab/');
    return REAL_CODE.has(ext) && !inGithub;
  }).length;

  return { allPaths, langs, notebookFiles, pyFiles, totalCodeF, totalMdF, realCodeF };
}

// --- APARTADO 2: EVALUADORES INDEPENDIENTES (Módulos de Reglas) ---

function evaluateML(files, paths, metrics) {
  const mlDirs = ['data/','models/','notebooks/','experiments/','checkpoints/','datasets/','features/','embeddings/'];
  const mlScripts = ['train.py','inference.py','predict.py','evaluate.py','pipeline.py','model.py','dataset.py','preprocess.py','finetune.py'];
  const mlModelExts = ['.pkl','.h5','.pt','.pth','.onnx','.pb','.bin','.safetensors','.ckpt'];

  const hasMLDirs = mlDirs.some(d => paths.some(p => p.startsWith(d)));
  const hasMLScripts = mlScripts.some(s => paths.some(p => p.endsWith(s) || p.includes('/'+s)));
  const hasModelFiles = files.some(f => mlModelExts.some(e => f.path.endsWith(e)));
  const hasDVC = paths.some(p => p.includes('.dvc') || p==='dvc.yaml' || p==='dvc.yml');
  const hasMLFlow = paths.some(p => p.includes('mlflow') || p.includes('mlruns') || p.includes('wandb'));
  const hasRequirements = paths.some(p => p==='requirements.txt' || p.endsWith('/requirements.txt'));

  let score = 0;
  if (metrics.notebookFiles.length >= 1) score += 4;
  if (metrics.notebookFiles.length >= 5) score += 3;
  if (hasMLDirs) score += 2;
  if (hasMLScripts) score += 2;
  if (hasModelFiles) score += 3;
  if (metrics.langs.includes('Python') && (hasMLDirs || metrics.notebookFiles.length >= 1)) score += 1;

  return { score, hasDVC, hasMLFlow, hasModelFiles, hasMLScripts, hasRequirements };
}

function evaluateEdu(paths, metrics) {
  const eduWords = ['tutorial','course','lesson','exercise','homework','lecture','chapter','workshop','bootcamp','learn','intro','beginner','advanced','practice','challenge','kata','demo'];
  const hasEduWords = eduWords.some(w => metrics.allPaths.includes(w));
  const hasExamplesDir = paths.some(p => p.startsWith('examples/') || p.startsWith('demos/') || p.startsWith('exercises/') || p.startsWith('solutions/'));
  
  const notebookCount = metrics.notebookFiles.length;
  const notebookDominant = notebookCount > 0 && notebookCount >= metrics.pyFiles.length * 0.5;

  let score = 0;
  if (hasEduWords) score += 3;
  if (hasExamplesDir) score += 2;
  if (notebookDominant && notebookCount >= 3) score += 3;
  if (!paths.some(p => CI_PAT.some(c => p.includes(c))) && notebookCount >= 3) score += 1;

  // Filtro de exclusión por tamaño de producción
  const hasGoMain = paths.some(p => p.endsWith('main.go'));
  const hasCoreDir = paths.some(p => p.startsWith('core/'));
  const hasBackendD = paths.some(p => p.startsWith('backend/'));
  if (paths.length > 300 && (hasGoMain || hasCoreDir || hasBackendD)) score = 0;

  return { score, notebookDominant };
}

function evaluateLibrary(files, paths) {
  const hasSetupPy = paths.includes('setup.py');
  const hasPyProject = paths.includes('pyproject.toml');
  const hasInitRoot = paths.includes('__init__.py') || files.some(f => f.path.split('/').length === 2 && f.path.endsWith('__init__.py'));
  const hasChangelog = paths.some(p => p.toLowerCase().includes('changelog'));
  const hasDist = paths.some(p => p.startsWith('dist/') || p.startsWith('build/'));

  let score = 0;
  if (hasSetupPy || hasPyProject) score += 3;
  if (hasInitRoot) score += 2;
  if (hasDist) score += 2;
  if (hasChangelog) score += 1;

  return { score, hasChangelog, hasDist };
}

// --- APARTADO 3: FUNCIÓN PRINCIPAL (El Orquestador) ---
export function classifyRepo(files = [], paths = [], languages = {}) {
  // 1. Extraer métricas base comunes
  const metrics = extractBaseMetrics(files, paths, languages);
  const notebookCount = metrics.notebookFiles.length;

  // 2. Ejecutar evaluadores modulares
  const ml = evaluateML(files, paths, metrics);
  const edu = evaluateEdu(paths, metrics);
  const lib = evaluateLibrary(files, paths);

  // 3. Evaluar señales micro-estructurales
  const hasMicroSignals = paths.some(p => p.includes('docker-compose')) &&
    (paths.some(p => p.includes('nginx')) || paths.some(p => p.includes('gateway')));

  const isSmall = files.length < 30;
  const mdRatio = metrics.totalMdF / Math.max(files.length, 1);
  const isDocRepo = metrics.realCodeF === 0 && mdRatio >= 0.45;
  const hasAwesome = paths.some(p =>
    p.includes('awesome') || p.includes('curated') ||
    p.includes('contributing') || p.includes('pull_request_template')
  );

  // 4. Sistema de toma de decisiones (Lógica de Retorno)
  if (ml.score >= 5) return {
    type: 'ml', label: 'Proyecto ML / Data Science', icon: '◉', contextLabel: 'Modo: Diagnóstico ML',
    notebookCount, mlScore: ml.score, hasDVC: ml.hasDVC, hasMLFlow: ml.hasMLFlow,
    hasModelFiles: ml.hasModelFiles, hasMLScripts: ml.hasMLScripts, hasRequirements: ml.hasRequirements,
    notebookFiles: metrics.notebookFiles.map(f => f.path),
  };

  if (edu.score >= 4 || (edu.notebookDominant && notebookCount >= 5)) return {
    type: 'educational', label: 'Repositorio Educativo / Tutorial', icon: '◎', contextLabel: 'Modo: Evaluación Educativa',
    notebookCount,
  };

  if (lib.score >= 4) return {
    type: 'library', label: 'Librería / Paquete de Software', icon: '◈', contextLabel: 'Modo: Evaluación de Librería',
    hasChangelog: lib.hasChangelog, hasDist: lib.hasDist,
  };

  if (hasMicroSignals) return {
    type: 'microservice', label: 'Arquitectura de Microservicios', icon: '◆', contextLabel: 'Modo: Diagnóstico de Servicios',
  };

  if (isDocRepo || (hasAwesome && metrics.realCodeF === 0)) return {
    type: 'resource', label: 'Recurso / Documentación', icon: '◎', contextLabel: 'Modo: Evaluación de Recursos',
  };

  if (isSmall) return {
    type: 'prototype', label: 'Prototipo / Experimento', icon: '◇', contextLabel: 'Modo: Evaluación Ligera',
  };

  return {
    type: 'production', label: 'Aplicación de Producción', icon: '◼', contextLabel: 'Modo: Diagnóstico de Producción',
  };
}
