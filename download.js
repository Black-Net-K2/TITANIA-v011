// --- APARTADO 1: FUNCIONES UTILITARIAS INDEPENDIENTES ---

// Función puramente matemática para evitar depender de librerías externas de etiquetas
function getScoreLabel(score = 0) {
  if (score >= 85) return 'Excelente';
  if (score >= 70) return 'Aceptable';
  if (score >= 50) return 'Deuda Moderada';
  return 'Riesgo Crítico';
}

// Extractor seguro de texto que elimina flechas o caracteres basura de navegación
function cleanTextContent(rawText = '') {
  return rawText.replace(/←.*$/, '').trim();
}

// --- APARTADO 2: MÓDULOS DE EXPORTACIÓN MODULARES ---

// Ahora recibe el nombre del repositorio y el texto que debe imprimir de forma explícita
export function downloadPDF(repoName = 'repositorio', contentText = '') {
  const windowRef = window.open('', '_blank');
  if (!windowRef) { 
    alert('Permite las ventanas emergentes para poder descargar el reporte en PDF.'); 
    return; 
  }

  const now = new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });
  const cleanBody = cleanTextContent(contentText).replace(/\n/g, '<br>');

  windowRef.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Titania — ${repoName}</title>
    <style>
      body{font-family:'Courier New',monospace;max-width:800px;margin:0 auto;padding:32px;font-size:12px;color:#111;line-height:1.6}
      h1{font-size:32px;font-weight:900}
      hr{border:none;border-top:2px solid #111;margin:20px 0}
      @media print{body{padding:16px}}
    </style>
  </head><body><h1>TITANIA</h1><p style="font-size:10px;color:#666;letter-spacing:.3em;text-transform:uppercase">Reporte de Análisis · ${repoName} · ${now}</p><hr>
    ${cleanBody}
    <hr><p style="font-size:10px;color:#999">Generado por TITANIA v0.5 · ${now}</p>
  </body></html>`);
  
  windowRef.document.close();
  setTimeout(() => windowRef.print(), 800);
}

// Recibe los datos crudos y se encarga únicamente de armar y gatillar el archivo de texto
export function downloadTXT(repoName = 'repositorio', contentText = '') {
  const now = new Date().toLocaleString('es-MX');
  
  const textTemplate = `TITANIA — Reporte de Análisis\n${'='.repeat(50)}\nRepositorio: ${repoName}\nFecha: ${now}\n${'='.repeat(50)}\n\n${contentText}\n\n${'='.repeat(50)}\nGenerado por TITANIA v0.5`;
  
  const blob = new Blob([textTemplate], { type: 'text/plain;charset=utf-8' });
  const anchorElement = document.createElement('a');
  
  anchorElement.href = URL.createObjectURL(blob);
  anchorElement.download = `titania-${repoName.replace(/\//g, '_')}.txt`;
  anchorElement.click();
  
  URL.revokeObjectURL(anchorElement.href);
}

// Ya no lee variables globales, ahora le inyectas la lista de resultados directamente
export function downloadMultiTXT(resultsList = []) {
  const now = new Date().toLocaleString('es-MX');
  const successes = resultsList
    .filter(r => r && r.status === 'ok' && r.data)
    .sort((a, b) => (b.data.score || 0) - (a.data.score || 0));

  let textReport = `TITANIA — Análisis Comparativo Simultáneo\n${'='.repeat(50)}\nFecha: ${now}\nTotal analizados: ${resultsList.length}\n${'='.repeat(50)}\n\n`;
  
  textReport += `RANKING POR SALUD DEL SISTEMA\n${'-'.repeat(40)}\n`;
  
  successes.forEach((r, i) => {
    const score = r.data.score || 0;
    const highDebt = (r.data.debtItems || []).filter(d => d.level === 'high').length;
    const medDebt = (r.data.debtItems || []).filter(d => d.level === 'med').length;
    const mainLanguages = Object.keys(r.data.languages || {}).slice(0, 3).join(', ');

    textReport += `\n${i + 1}. ${r.repoName}\n`;
    textReport += `   Score: ${score}/100 — ${getScoreLabel(score)}\n`;
    textReport += `   Tests: ${r.data.testRatio ?? 0}% · CI/CD: ${r.data.hasCI ? 'Sí' : 'No'} · Archivos: ${r.data.totalFiles ?? 0}\n`;
    textReport += `   Lenguajes: ${mainLanguages || 'No detectados'}\n`;
    textReport += `   Deuda: ${highDebt} alta, ${medDebt} media\n`;
  });

  const errors = resultsList.filter(r => r && r.status === 'error');
  if (errors.length > 0) {
    textReport += `\nERRORES\n${'-'.repeat(40)}\n`;
    errors.forEach(r => {
      textReport += `✗ ${r.repoName || 'Desconocido'}: ${r.error || 'Error indeterminado'}\n`;
    });
  }

  textReport += `\n${'='.repeat(50)}\nGenerado por TITANIA v0.5`;

  const blob = new Blob([textReport], { type: 'text/plain;charset=utf-8' });
  const anchorElement = document.createElement('a');
  
  anchorElement.href = URL.createObjectURL(blob);
  anchorElement.download = 'titania-comparativa.txt';
  anchorElement.click();
  
  URL.revokeObjectURL(anchorElement.href);
}
