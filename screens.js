import { stopSteps, hideLiveLearning } from './loading.js';
import { renderMemPanel } from './memory-panel.js';

export function show(id) {
  document.querySelectorAll('.scr').forEach(s => s.classList.remove('on'));
  document.getElementById(id).classList.add('on');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  const backBtn = document.getElementById('back-btn');
  if (backBtn) backBtn.style.display = id === 'home' ? 'none' : 'flex';
}

export function goHome() {
  document.getElementById('res').innerHTML = '';
  document.getElementById('gbtn').disabled = false;
  document.getElementById('ferr').style.display = 'none';
  stopSteps();
  hideLiveLearning();
  show('home');
}

export function toggleMem() {
  if (document.getElementById('mem-panel').classList.contains('on')) {
    show('home');
  } else {
    renderMemPanel();
    show('mem-panel');
  }
}