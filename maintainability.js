// --- APARTADO 1: SUB-MÓDULOS DE CÁLCULO ATÓMICOS ---

function calculateComplexity(maxDepth, rootFiles, bigFilesCount, dupCandidates) {
  let complejidad = 80;
  if (maxDepth > 6)        complejidad -= 15;
  if (rootFiles > 15)      complejidad -= 15;
  if (bigFilesCount > 3)   complejidad -= 20;
  if (dupCandidates > 5)   complejidad -= 15;
  
  return Math.max(10, Math.min(95, complejidad));
}

function calculateTestability(hasTests, testRatio, hasCI) {
  let testabilidad = 30;
  if (hasTests)       testabilidad += 25;
  if (testRatio > 20) testabilidad += 20;
  if (testRatio > 40) testabilidad += 15;
  if (hasCI)          testabilidad += 10;
  
  return Math.max(5, Math.min(95, testabilidad));
}

function calculateRisk(type, hasReadme, hasTests, hasCI, bigFilesCount, hasDocFolder, hasDVC) {
  let riesgo = 50;
  if (type === 'resource' || type === 'educational') {
    riesgo = hasReadme ? 20 : 50;
  } else {
    if (!hasTests)           riesgo += 20;
    if (!hasCI)              riesgo += 15;
    if (bigFilesCount > 0)   riesgo += 15;
    if (!hasDocFolder && !hasReadme) riesgo += 10;
    if (type === 'ml' && !hasDVC)    riesgo += 15;
  }
  return Math.max(10, Math.min(95, riesgo));
}

function calculateCoupling(dupCandidates, maxDepth) {
  let acoplamiento = 50;
  if (dupCandidates < 2) acoplamiento += 20;
  if (maxDepth < 5)      acoplamiento += 15;
  if (dupCandidates > 5) acoplamiento -= 20;
  
  return Math.max(10, Math.min(90, acoplamiento));
}

// --- APARTADO 2: FUNCIÓN PRINCIPAL ORQUESTADORA ---
export function computeMaintainability(files = [], paths = [], classification = {}, baseData = {}) {
  // 1. Extraemos las variables de forma segura con valores de respaldo
  const { 
    hasTests = false, testRatio = 0, bigFiles = 0, dupCandidates = 0,
    maxDepth = 0, rootFiles = 0, hasCI = false, hasDocFolder = false,
    hasReadme = false, hasDVC = false 
  } = baseData;
  
  const type = classification.type || 'default';
  
  // Tratamos de obtener el número de archivos grandes de forma segura (sea número o arreglo)
  const bigFilesCount = Array.isArray(bigFiles) ? bigFiles.length : (Number(bigFiles) || 0);

  // 2. Delegamos los cálculos a las sub-funciones precisas
  const complejidad  = calculateComplexity(maxDepth, rootFiles, bigFilesCount, dupCandidates);
  const testabilidad = calculateTestability(hasTests, testRatio, hasCI);
  const riesgo       = calculateRisk(type, hasReadme, hasTests, hasCI, bigFilesCount, hasDocFolder, hasDVC);
  const acoplamiento = calculateCoupling(dupCandidates, maxDepth);

  // 3. Retorno del reporte limpio
  return { complejidad, testabilidad, riesgo, acoplamiento };
}
