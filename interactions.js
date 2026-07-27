export function toggleDetail(idx) {
  const panel = document.getElementById(`detail-${idx}`);
  const inner = document.getElementById(`detail-inner-${idx}`);
  const isOpen = panel.classList.contains('open');
  document.querySelectorAll('.detail-panel').forEach(p => p.classList.remove('open'));
  if (!isOpen) {
    panel.classList.add('open');
    if (inner.innerHTML === '') {
      const r = _multiResults
        .filter(r => r.status === 'ok')
        .sort((a,b) => b.data.score - a.data.score)[idx];
      if (r) inner.innerHTML = buildMiniResult(r.data, r.repoName);
    }
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}