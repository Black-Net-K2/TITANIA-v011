export function showErr(msg) {
  const e = document.getElementById('ferr');
  e.textContent = '⚠ ' + msg;
  e.style.display = 'block';
}

export function newAnalysis() { goHome(); }