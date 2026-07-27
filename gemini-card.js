import { analizarConGemini } from '../api/gemini.js';
import { buildGeminiContext } from '../analysis/gemini-context.js';

// --- APARTADO 1: PARSER MODULAR DE TEXTO (Helper Desacoplado) ---
export function convertMarkdownToHtml(markdownText = '') {
  if (!markdownText) return '';

  return markdownText
    // Reemplazo de Encabezados (## Título) a clases semánticas CSS
    .replace(/^## (.+)$/gm, '<div class="ai-report-heading">$1</div>')
    // Reemplazo de Negritas (**texto**)
    .replace(/\*\*(.+?)\*\*/g, '<b class="text-highlight">$1</b>')
    // Reemplazo de listas con viñetas (- elemento)
    .replace(/^- (.+)$/gm, '<div class="ai-report-bullet"><span class="bullet-icon">◆</span><span>$1</span></div>')
    // Reemplazo de listas numeradas (1. elemento)
    .replace(/^(\d+)\. (.+)$/gm, '<div class="ai-report-numbered"><span class="number-index">$1</span><span>$2</span></div>')
    // Conservación de saltos de línea estructurados
    .replace(/\n/g, '<br>');
}

// --- APARTADO 2: COMPONENTES VISUALES EN CADENA (Templates) ---

function renderSkeletonLoader() {
  return `
    <div class="card-header border-purple-light">
      <span class="header-label text-purple">◉ Análisis Independiente · Gemini AI</span>
    </div>
    <div class="card-body ai-loading-body">
      <div class="ai-spinner"></div>
      <div class="ai-loading-title">Analizando con IA...</div>
      <div class="ai-loading-subtitle">Gemini está revisando el repositorio de forma independiente</div>
    </div>
  `;
}

function renderAIResultBody(repoName, htmlContent) {
  return `
    <div class="card-header border-purple-light">
      <span class="header-label text-purple">◉ Análisis Independiente · Gemini AI</span>
      <span class="header-sublabel-right">${repoName}</span>
    </div>
    <div class="card-body ai-content-body">${htmlContent}</div>
  `;
}

function renderAIErrorBody(errorMessage) {
  return `
    <div class="card-header border-purple-light">
      <span class="header-label text-purple">◉ Análisis Independiente · Gemini AI</span>
    </div>
    <div class="card-body">
      <div class="ai-error-banner">⚠ ${errorMessage}</div>
    </div>
  `;
}

// --- APARTADO 3: CONTROLADOR CENTRAL ASÍNCRONO ---
export async function runGeminiAnalysis(repositoryData = {}, repoName = '') {
  const triggerButton = document.getElementById('gemini-btn');
  
  // 1. Mutación de estado del botón de disparo de forma limpia (Clases CSS)
  if (triggerButton) {
    triggerButton.disabled = true;
    triggerButton.classList.add('btn-loading-state');
    triggerButton.textContent = '◉ Consultando Gemini...';
  }

  // 2. Control Seguro del Ciclo de Vida del Contenedor de la IA (Evita duplicados)
  let placeholderCard = document.getElementById('gemini-card');
  if (!placeholderCard) {
    placeholderCard = document.createElement('div');
    placeholderCard.id = 'gemini-card';
    placeholderCard.className = 'card ai-card-wrapper';
    
    // Inyección limpia del esqueleto al contenedor usando nuestro elemento ancla
    const containerAnchor = document.getElementById('res');
    if (containerAnchor) containerAnchor.appendChild(placeholderCard);
  }

  // Activamos la vista de esqueleto animado de forma inmediata
  placeholderCard.innerHTML = renderSkeletonLoader();

  try {
    // 3. Extracción de Contexto y Petición de Red Asíncrona (Lógica)
    const contextPrompt = buildGeminiContext(repositoryData, repoName);
    const geminiRawResponse = await analizarConGemini(contextPrompt);
    
    // 4. Transformación de los datos crudos a HTML Semántico
    const parsedHtmlContent = convertMarkdownToHtml(geminiRawResponse);

    // Inyectamos el cuerpo de resultados final en la interfaz
    placeholderCard.innerHTML = renderAIResultBody(repoName, parsedHtmlContent);

  } catch (error) {
    // Manejo defensivo en la interfaz ante fallas de red
    placeholderCard.innerHTML = renderAIErrorBody(error.message || 'Error inesperado al conectar con Gemini.');
    console.error("Falla en la tubería de análisis de IA:", error);
  } finally {
    // 5. Restauración del estado original del botón
    if (triggerButton) {
      triggerButton.disabled = false;
      triggerButton.classList.remove('btn-loading-state');
      triggerButton.textContent = '◉ Re-analizar con Gemini';
    }
  }
}
