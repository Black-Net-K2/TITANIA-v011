import { loadMemory } from '../memory/storage.js';
import { getMemoryInsights } from '../memory/insights.js';
import { renderScoreChart, renderLangChart } from '../renderers/charts.js';
import { renderResults } from '../renderers/result.js';

export function updateMemBadge() {
  const n = loadMemory().length;
  document.getElementById('mem-btn').textContent = n + ' análisis';
}

export function renderMemPanel() {
  const mem = loadMemory();
  const ins = getMemoryInsights(mem);
  const avgScore = ins ? ins.avgScore : 0;

  document.getElementById('mp-stats').innerHTML = `
    <div class="mp-stat"><span class="mp-sn">${mem.length}</span><span class="mp-sl">Analizados</span></div>
    <div class="mp-stat"><span class="mp-sn" style="color:${avgScore>=65?'var(--grn)':avgScore>=45?'var(--amb)':'var(--red)'}">${avgScore||'—'}</span><span class="mp-sl">Score Promedio</span></div>
    <div class="mp-stat"><span class="mp-sn">${ins?ins.noCI:0}</span><span class="mp-sl">Sin CI/CD</span></div>`;

  const chartSection = document.getElementById('score-chart-section');
  if (mem.length >= 2) {
    chartSection.style.display = 'block';
    document.getElementById('score-chart-svg').innerHTML = renderScoreChart(mem);
    const trendBadge = document.getElementById('trend-badge');
    const trend = ins?.trend || 'flat';
    trendBadge.className = 'chart-trend ' + (trend === 'up' ? 'trend-up' : trend === 'down' ? 'trend-down' : 'trend-flat');
    trendBadge.textContent = trend === 'up' ? '↑ Mejorando' : trend === 'down' ? '↓ Declinando' : '→ Estable';
  } else {
    chartSection.style.display = 'none';
  }

  const langSection = document.getElementById('lang-chart-section');
  if (ins && ins.langs && Object.keys(ins.langs).length > 0) {
    langSection.style.display = 'block';
    document.getElementById('lang-chart-body').innerHTML = renderLangChart(ins);
  } else {
    langSection.style.display = 'none';
  }

  const insEl = document.getElementById('mp-insight');
  if (ins && mem.length >= 2) {
    insEl.style.display = 'block';
    insEl.innerHTML = `
      <span class="mp-insight-title">Lo que Titania ha aprendido</span>
      ${ins.noTests > 0 ? `<b style="color:var(--txh)">${ins.noTests} de ${ins.total}</b> proyectos no tienen tests automatizados.<br>` : ''}
      ${ins.noCI > 0 ? `<b style="color:var(--txh)">${ins.noCI}</b> de ${ins.total}</b> proyectos carecen de pipeline CI/CD.<br>` : ''}
      ${ins.topLang ? `Lenguaje más común en tu historial: <b style="color:var(--gold)">${ins.topLang[0]}</b> (${ins.topLang[1]} proyectos).<br>` : ''}
      Score promedio de salud: <b style="color:var(--txh)">${ins.avgScore}/100</b>.`;
  } else {
    insEl.style.display = 'none';
  }

  const listEl = document.getElementById('mem-list');
  if (mem.length === 0) {
    listEl.innerHTML = '<div class="mp-empty">Aún no hay análisis guardados.<br>Analiza un repositorio para empezar a construir la memoria de Titania.</div>';
    return;
  }
  listEl.innerHTML = mem.map((m, i) => {
    const sc  = m.score || 0;
    const col = sc >= 65 ? 'var(--grn)' : sc >= 45 ? 'var(--amb)' : 'var(--red)';
    const date = new Date(m.date).toLocaleDateString('es-MX',{day:'2-digit',month:'short',year:'numeric'});
    return `<div class="mem-item" onclick="replayResult(${i})">
      <div class="mem-score" style="color:${col}">${sc}</div>
      <div class="mem-info">
        <div class="mem-repo">${m.repoName}</div>
        <div class="mem-date">${date} · ${m.totalFiles} archivos · ${m.languagesCount} lenguajes</div>
      </div>
      <div class="mem-arrow">›</div>
    </div>`;
  }).join('');
}

export function replayResult(idx) {
  const mem = loadMemory();
  if (!mem[idx]) return;
  show('res');
  renderResults(mem[idx], mem[idx].repoName, true);
}