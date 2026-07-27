import { repoCount, MAX_REPOS } from '../constants.js';
import { start } from '../flow/start.js';

function setCount(delta) {
  repoCount.value = Math.max(1, Math.min(MAX_REPOS, repoCount.value + delta));
  applyCount();
}

function setCountTo(n) {
  repoCount.value = Math.max(1, Math.min(MAX_REPOS, n));
  applyCount();
}

function applyCount() {
  document.getElementById('cnt-display').textContent = repoCount.value;
  
  document.querySelectorAll('.cnt-preset').forEach(btn => {
    btn.classList.remove('active');
    if (parseInt(btn.textContent) === repoCount.value) btn.classList.add('active');
  });

  renderRepoInputs();

  const lbl = repoCount.value === 1 ? '1 Repositorio' : `${repoCount.value} Repositorios Simultáneamente`;
  document.getElementById('gbtn').textContent = `Analizar ${lbl} →`;
  document.getElementById('repos-label').textContent =
    repoCount.value === 1 ? 'Repositorio GitHub' : `${repoCount.value} Repositorios GitHub`;
}

function renderRepoInputs() {
  const c = document.getElementById('repo-inputs');
  c.innerHTML = '';
  for (let i = 0; i < repoCount.value; i++) {
    const row = document.createElement('div');
    row.className = 'repo-input-row' + (i === 0 ? ' primary' : '');
    row.innerHTML = `
      <div class="repo-idx">${i + 1}</div>
      <input class="finp" type="url" id="repo-url-${i}"
        placeholder="https://github.com/usuario/repo"
        autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false"
        style="margin-bottom:0"/>`;
    if (i > 0) row.style.marginTop = '8px';
    c.appendChild(row);

    const inp = row.querySelector('input');
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') start(); });
  }
}

// ←←←←← ESTO ES LO MÁS IMPORTANTE ←←←←←
window.setCount = setCount;
window.setCountTo = setCountTo;
window.applyCount = applyCount;
window.renderRepoInputs = renderRepoInputs;

console.log("✅ Funciones expuestas correctamente a window");