// --- RENDERIZADOR MODULAR DE IMPACTO DE NEGOCIO ---

// Función secundaria encargada de construir una sola fila de impacto de forma limpia
function renderImpactRow(impactItem = {}) {
  const { 
    category = 'General', 
    time = 'No determinado', 
    money = 'No determinado' 
  } = impactItem;

  return `
    <div class="impact-row">
      <!-- Encabezado de la Categoría en Alerta -->
      <div class="impact-category-title">${category}</div>
      
      <!-- Cuadrícula Bilateral de Impactos (Tiempo vs Dinero) -->
      <div class="impact-grid-container">
        
        <!-- Bloque de Pérdida de Tiempo -->
        <div class="impact-metric-box">
          <div class="impact-box-label">Tiempo</div>
          <div class="impact-box-value">${time}</div>
        </div>
        
        <!-- Bloque de Costo Real Financiero -->
        <div class="impact-metric-box">
          <div class="impact-box-label">Costo real</div>
          <div class="impact-box-value">${money}</div>
        </div>

      </div>
    </div>
  `;
}

// Función principal exportada encargada de armar el cascarón de la tarjeta
export function renderBusinessImpactHTML(impactsList = []) {
  // Control defensivo: si no hay deudas de nivel alto o impactos, no pintamos nada en el DOM
  if (!impactsList || impactsList.length === 0) return '';

  // Mapeamos de forma limpia cada ítem utilizando nuestra función secundaria y los unimos
  const rowsTemplate = impactsList.map(imp => renderImpactRow(imp)).join('');

  return `
    <div class="card business-impact-card">
      
      <!-- Encabezado Semántico del Componente -->
      <div class="card-header border-amber">
        <span class="header-label text-amber">⬥ Deuda → Impacto de Negocio</span>
        <span class="header-badge bg-amber">${impactsList.length}</span>
      </div>
      
      <!-- Cuerpo con las filas inyectadas -->
      <div class="card-body">
        ${rowsTemplate}
      </div>

    </div>`;
}
