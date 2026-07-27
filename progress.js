export function initMultiLoadUI(repos) {
  document.getElementById('multi-load-area').style.display = 'block';
  document.getElementById('multi-prog-fill').style.width = '0%';
  document.getElementById('lstep').textContent = `Analizando ${repos.length} repositorios en paralelo...`;
  document.getElementById('live-learn').style.display = 'none';
  const grid = document.getElementById('msr-grid');
  grid.innerHTML = repos.map((name, i) => `
    <div class="msr-card" id="msr-${i}">
      <div class="msr-idx">${i+1}</div>
      <div class="msr-info">
        <div class="msr-name">${name}</div>
        <div class="msr-status analyzing" id="msr-status-${i}">Analizando...</div>
      </div>
      <div class="msr-score" id="msr-score-${i}" style="color:var(--txd)">—</div>
    </div>`).join('');
}

export function updateRepoStatus(idx, status, score, error) {
  const card = document.getElementById(`msr-${idx}`);
  const st   = document.getElementById(`msr-status-${idx}`);
  const sc   = document.getElementById(`msr-score-${idx}`);
  if (!card) return;
  card.className = `msr-card ${status}`;
  if (status === 'done') {
    st.className = 'msr-status done'; st.textContent = 'Completado';
    sc.textContent = score; sc.style.color = posColor(score);
  } else if (status === 'error') {
    st.className = 'msr-status error'; st.textContent = error || 'Error';
    sc.textContent = '✗'; sc.style.color = 'var(--red)';
  }
}

export function updateMultiProgress(done, total) {
  document.getElementById('multi-prog-fill').style.width = `${Math.round(done / total * 100)}%`;
}