// 1. Centralizamos las reglas de evaluación en un objeto limpio.
// Cada tipo de proyecto tiene una lista de funciones evaluadoras.
const CHECK_STRATEGIES = {
  ml: (c, b, p) => [
    [b.hasReadme, 'README con instrucciones de ejecución'],
    [b.hasConfig, 'Dependencias fijas (requirements/environment)'],
    [c.hasDVC || false, 'Versionado de datos (DVC, LakeFS)'],
    [c.hasMLFlow || false, 'Tracking de experimentos (MLflow, W&B)'],
    [c.hasMLScripts || false, 'Scripts Python separados de notebooks'],
    [b.hasTests, 'Tests de datos y modelo'],
    [p.some(path => path.includes('inference') || path.includes('serve')), 'Pipeline de inferencia'],
    [b.hasCI, 'Pipeline CI/CD'],
  ],
  educational: (c, b, p) => [
    [b.hasReadme, 'README con índice del contenido'],
    [b.hasConfig, 'Archivo de dependencias'],
    [c.notebookCount > 0, 'Notebooks presentes'],
    [p.some(path => path.includes('solution') || path.includes('answer')), 'Soluciones de referencia'],
    [p.some(path => path.includes('exercise') || path.includes('homework')), 'Ejercicios prácticos'],
    [b.hasDocFolder, 'Documentación adicional'],
  ],
  library: (c, b, p) => [
    [b.hasTests, 'Suite de tests'],
    [b.hasReadme, 'README con ejemplos de uso'],
    [b.hasCI, 'Pipeline CI en múltiples versiones'],
    [b.hasLicense, 'Licencia explícita'],
    [b.hasDocFolder || p.some(path => path.includes('sphinx') || path.includes('mkdocs')), 'Documentación de API'],
    [p.some(path => path.toLowerCase().includes('changelog')), 'CHANGELOG versionado'],
    [b.hasConfig, 'Setup de paquete (setup.py/pyproject.toml)'],
  ],
  prototype: (c, b, p) => [
    [b.hasReadme, 'README con descripción del proyecto'],
    [b.hasConfig, 'Archivo de dependencias'],
    [p.some(path => path.includes('example') || path.includes('demo')), 'Ejemplos de uso'],
    [b.hasLicense, 'Licencia de uso'],
    [b.hasTests, 'Tests básicos'],
  ],
  resource: (c, b, p) => [
    [b.hasReadme, 'README principal presente'],
    [p.some(path => path.includes('contribut')), 'Guía de contribución'],
    [b.hasLicense, 'Licencia de uso'],
    [p.some(path => path.includes('code_of_conduct') || path.includes('conduct')), 'Código de conducta'],
    [p.some(path => path.endsWith('.md') && path !== 'readme.md'), 'Documentación adicional'],
  ],
  // Este es el "else" (por defecto)
  default: (c, b, p) => [
    [b.hasTests, 'Tests automatizados'],
    [b.hasReadme, 'Documentación README'],
    [b.hasCI, 'Pipeline CI/CD'],
    [b.hasConfig, 'Gestión de dependencias'],
    [b.hasDocFolder, 'Directorio de documentación'],
    [b.hasDocker, 'Containerización (Docker)'],
    [b.hasLicense, 'Licencia de uso'],
  ]
};

// 2. La función principal ahora es un "orquestador" ultra corto
export function computeChecks(classification, baseData = {}, paths = []) {
  const type = classification?.type;
  
  // Selecciona la estrategia correcta basada en el tipo, o usa la por defecto
  const strategy = CHECK_STRATEGIES[type] || CHECK_STRATEGIES.default;
  
  // Ejecuta la estrategia elegida pasándole los datos limpios
  return strategy(classification, baseData, paths);
}
