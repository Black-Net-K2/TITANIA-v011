// --- RENDERIZADOR MODULAR DE HOTSPOTS (ZONAS CALIENTES) ---

// Función utilitaria para normalizar las etiquetas semánticas de riesgo
function getHotspotRiskLabel(risk = 'low') {
  const labels = { high: '⬥ RIESGO ALTO', med: '⬥ RIESGO MEDIO', low: '⬥ RIESGO BAJO' };
  return labels[risk] || labels.low;
}

// Función secundaria encargada de construir una sola alerta de hotspot de forma limpia
function renderHotspotItem(item = {}) {
  const { 
    risk = 'low', 
    type = 'file', 
    size = '0 KB', 
    name = 'Archivo', 
    impact = 'Sin impacto detallado' 
  } = item;

  const riskClass = `risk-${risk}`;
  const typeLabel = type === 'dir' ? 'DIR' : 'ARCHIVO';

  return `
    <div class="hotspot-item-box ${riskClass}">
      <!-- Encabezado de la Alerta: Riesgo y Tipo -->
      <div class="hotspot-item-header">
        <span class="hotspot-risk-badge ${riskClass}">${getHotspotRiskLabel(risk)} · ${typeLabel}</span>
        <span class="hotspot-size-text">${size}</span>
      </div>
      <!-- Detalles del Archivo e Impacto Estructural -->
      <div class="hotspot-item-name">${name}</div>
      <div class="hotspot-item-impact">${impact}</div>
    </div>
  `;
}

// Función principal exportada encargada de armar la tarjeta contenedora
export function renderHotspotsHTML(hotspotsData = {}) {
  // Control defensivo: si no hay ítems críticos detectados, no alteramos la pantalla
  if (!hotspotsData || !hotspotsData.items || hotspotsData.items.length === 0) return '';

  const { items = [], concentration = 0 } = hotspotsData;

  // Evaluamos el mensaje de concentración de forma puramente lógica (Sin inyectar HTML sucio)
  const isMonolithRisk = concentration >= 70;
  const concentrationMessage = isMonolithRisk
    ? `El ${concentration}% de los archivos está concentrado en solo 3 directorios principales — riesgo inminente de monolito.`
    : `${concentration}% de los archivos se concentra en los 3 directorios principales del repositorio.`;

  // Mapeamos recursivamente cada hotspot crítico detectado
  const itemsTemplate = items.map(item => renderHotspotItem(item)).join('');

  return `
    <div class="card hotspots-card">
      
      <!-- Encabezado Estructural Semántico -->
      <div class="card-header border-red-light">
        <span class="header-label text-red">⬥ Zonas Calientes — Concentración de Riesgo</span>
        <span class="header-badge bg-red">${items.length}</span>
      </div>
      
      <!-- Cuerpo del Panel de Riesgos -->
      <div class="card-body">
        <!-- Banner de Alerta de Concentración -->
        <div class="hotspot-concentration-banner ${isMonolithRisk ? 'banner-alert-danger' : 'banner-alert-normal'}">
          ${concentrationMessage}
        </div>
        
        <!-- Listado de Archivos y Carpetas Críticas -->
        <div class="hotspots-list-wrapper">
          ${itemsTemplate}
        </div>
      </div>

    </div>`;
}
