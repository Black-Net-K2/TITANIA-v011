import { STORAGE_KEY } from '../constants.js';

// 1. Carga segura desde el almacenamiento del navegador
export function loadMemory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch (_) {
    console.error("Error al leer el almacenamiento local. Devolviendo arreglo vacío.");
    return [];
  }
}

// 2. Guarda un nuevo análisis de forma puramente lógica (Sin tocar el HTML)
export function saveToMemory(data = {}) {
  if (!data.repoName) return false;

  const mem = loadMemory();
  
  // Eliminamos cualquier registro previo del mismo repositorio para evitar duplicados
  const idx = mem.findIndex(m => m && m.repoName === data.repoName);
  if (idx !== -1) mem.splice(idx, 1);
  
  // Agregamos el nuevo análisis al principio del historial (Orden cronológico inverso)
  mem.unshift({ 
    ...data, 
    date: new Date().toISOString() 
  });
  
  // Política de retención: Máximo 500 registros para proteger el espacio del navegador
  if (mem.length > 500) mem.pop();
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mem));
    return true; // Indicamos al controlador que el guardado fue exitoso
  } catch (e) {
    console.error("No se pudo escribir en localStorage (¿Almacenamiento lleno?).", e);
    return false;
  }
}

// 3. Limpieza de datos (Eliminamos el confirm de aquí para mantenerlo puro)
export function clearMemory() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (_) {
    return false;
  }
}
