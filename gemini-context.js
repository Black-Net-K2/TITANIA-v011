export function buildGeminiContext(data = {}, repoName = 'Desconocido') {
  // 1. Extraemos y protegemos los datos con valores por defecto (Evita crasheos)
  const cls = data.classification || {};
  const mnt = data.maintainability || {};
  
  const debt = (data.debtItems || [])
    .map(d => `[${(d.level || 'MED').toUpperCase()}] ${d.category || ''}: ${d.text || ''}`)
    .join('\n');
    
  const langs = Object.entries(data.languages || {})
    .map(([l, p]) => `${l} ${p}%`)
    .join(', ');
    
  const checks = (data.checks || [])
    .map(([ok, lbl]) => `${ok ? '✓' : '✗'} ${lbl}`)
    .join('\n');

  // 2. Construcción limpia del string utilizando Template Literals
  return `REPOSITORIO: ${repoName}
TIPO: ${cls.label || 'Desconocido'}
SCORE DE SALUD: ${data.score ?? 0}/100

ARCHIVOS: ${data.totalFiles ?? 0} total · ${data.codeFiles ?? 0} de código · ${data.testFiles ?? 0} de tests
TAMAÑO: ${data.totalSize ?? 0} KB
LENGUAJES: ${langs || 'No especificados'}
PROFUNDIDAD: ${data.maxDepth ?? 0} niveles
ARCHIVOS >100KB: ${data.bigFiles ?? 0}
DUPLICADOS: ${data.dupCandidates ?? 0} patrones repetidos

MANTENIBILIDAD:
- Testabilidad: ${mnt.testabilidad ?? 0}/100
- Complejidad estructural: ${mnt.complejidad ?? 0}/100
- Acoplamiento: ${mnt.acoplamiento ?? 0}/100
- Riesgo de cambio: ${mnt.riesgo ?? 0}%

VERIFICACIONES:
${checks || 'Ninguna verificación realizada'}

DEUDA TÉCNICA DETECTADA:
${debt || 'Sin deuda detectada'}

ARCHIVOS MÁS PESADOS:
${(data.topFiles || []).slice(0, 5).map(f => `${f.path || f.name || 'Archivo'} — ${f.size ?? 0} KB`).join('\n') || 'Ninguno'}

DIRECTORIOS PRINCIPALES:
${(data.topDirs || []).slice(0, 5).map(([d, c]) => `/${d}: ${c ?? 0} archivos`).join('\n') || 'Ninguno'}`;
}
