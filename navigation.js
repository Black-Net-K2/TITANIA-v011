export function viewFullResult(repoName = '') {
  // 1. Protección contra parámetros vacíos
  if (!repoName) return;

  // 2. Capa de Datos: Cargamos el estado guardado de forma limpia
  const memoryList = typeof loadMemory === 'function' ? loadMemory() : [];
  
  // 3. Búsqueda del registro específico
  const targetEntry = memoryList.find(item => item && item.repoName === repoName);
  
  // 4. Control de Flujo Defensivo: Si el registro existe, se dibuja en pantalla
  if (targetEntry) {
    if (typeof renderResults === 'function') {
      renderResults(targetEntry, repoName, true);
    }
  } else {
    // Plan de contingencia si el usuario solicita algo que ya no existe
    console.warn(`No se encontraron datos guardados para el repositorio: ${repoName}`);
    alert('No se pudieron recuperar los detalles de este análisis.');
  }
}
