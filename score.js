// --- APARTADO 1: DICCIONARIO DE ESTRATEGIAS DE PUNTUACIÓN (Data Layer) ---
const SCORE_STRATEGIES = {
  ml: (c, b) => {
    let delta = 0;
    if (b.hasReadme)           delta += 8;  else delta -= 8;
    if (c.hasDVC)              delta += 12; else delta -= 12;
    if (c.hasMLFlow)           delta += 8;
    if (c.hasMLScripts)        delta += 6;
    if (b.hasTests)            delta += 8;  else delta -= 6;
    if (b.hasConfig)           delta += 6;
    if (!c.hasMLScripts && c.notebookCount > 0) delta -= 8;
    return delta;
  },
  educational: (c, b) => {
    let delta = 0;
    if (b.hasReadme) delta += 15; else delta -= 15;
    if (b.hasConfig) delta += 10; else delta -= 10;
    return delta;
  },
  library: (c, b) => {
    let delta = 0;
    if (b.hasTests)     delta += 10; else delta -= 15;
    if (b.testRatio >= 30) delta += 8;
    if (b.hasCI)        delta += 10; else delta -= 10;
    if (b.hasLicense)   delta += 8;  else delta -= 8;
    if (b.hasDocFolder) delta += 8;
    return delta;
  },
  prototype: (c, b) => {
    let delta = 0;
    if (b.hasReadme) delta += 15; else delta -= 10;
    if (b.hasConfig) delta += 8;
    return delta;
  },
  resource: (c, b, paths) => {
    let delta = 0;
    if (b.hasReadme) delta += 20; else delta -= 20;
    if (b.hasLicense) delta += 10;
    if (paths.some(p => p.includes('contribut'))) delta += 10;
    return delta;
  },
  default: (c, b, paths, bigFilesCount) => {
    let delta = 0;
    if (b.hasTests)     delta += 12; else delta -= 10;
    if (b.hasReadme)    delta += 8;  else delta -= 8;
    if (b.hasCI)        delta += 8;  else delta -= 5;
    if (b.hasConfig)    delta += 5;
    if (b.hasDocFolder) delta += 5;
    if (b.hasLicense)   delta += 4;
    if (b.hasDocker)    delta += 3;
    
    if (b.rootFiles > 20) delta -= 10;
    if (bigFilesCount > 5) delta -= 8;
    if (b.testRatio < 10 && b.codeFiles > 20) delta -= 8;
    if (b.dupCandidates > 5) delta -= 6;
    if (b.maxDepth > 8) delta -= 4;
    return delta;
  }
};

// --- APARTADO 2: EL MOTOR ORQUESTADOR ---
export function computeScore(classification = {}, baseData = {}, paths = []) {
  const type = classification.type || 'default';
  let score = 50;

  // Calculamos el conteo seguro de archivos pesados
  const bigFilesCount = Array.isArray(baseData.bigFiles) 
    ? baseData.bigFiles.length 
    : (Number(baseData.bigFiles) || 0);

  // Seleccionamos la estrategia basándonos en el tipo, o usamos la por defecto
  const strategy = SCORE_STRATEGIES[type] || SCORE_STRATEGIES.default;
  
  // Sumamos el resultado del cálculo dinámico
  score += strategy(classification, baseData, paths, bigFilesCount);

  // Retornamos el valor acotado estrictamente entre 10 y 95
  return Math.max(10, Math.min(95, score));
}
