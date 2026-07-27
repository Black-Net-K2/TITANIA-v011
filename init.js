document.addEventListener('DOMContentLoaded', () => {
  updateMemBadge();
  renderRepoInputs();
  const backBtn = document.getElementById('back-btn');
  if (backBtn) backBtn.style.display = 'none';
});