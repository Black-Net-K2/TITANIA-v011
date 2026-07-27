let _llTimer = null;

export function showLiveLearning(repoName) {
  const ll = document.getElementById('live-learn');
  const llItems = document.getElementById('ll-items');
  ll.style.display = 'block';
  llItems.innerHTML = '';
  const msgs = [
    ['Repositorio', repoName],
    ['Estado', 'Accediendo al árbol de archivos...'],
    ['Progreso', 'Mapeando estructura del proyecto...'],
  ];
  msgs.forEach((m, i) => {
    setTimeout(() => addLLItem(m[0], m[1]), i * 600);
  });
}

export function updateLiveLearning(key, val) {
  const llItems = document.getElementById('ll-items');
  const existing = [...llItems.querySelectorAll('.ll-item')].find(
    el => el.querySelector('.ll-key')?.textContent === key
  );
  if (existing) {
    existing.querySelector('.ll-val').textContent = val;
  } else {
    addLLItem(key, val);
  }
}

export function hideLiveLearning() {
  document.getElementById('live-learn').style.display = 'none';
}

function addLLItem(key, val) {
  const llItems = document.getElementById('ll-items');
  const div = document.createElement('div');
  div.className = 'll-item';
  div.innerHTML = `<span class="ll-key">${key}</span><span class="ll-val">${val}</span>`;
  llItems.appendChild(div);
}
export function startSteps() {
  _si = 0;
  const el = document.getElementById('lstep');
  if (el) el.textContent = STEPS[0];
  _stmr = setInterval(() => {
    _si = (_si + 1) % STEPS.length;
    const el = document.getElementById('lstep');
    if (!el) return;
    el.style.opacity = '0';
    setTimeout(() => { el.textContent = STEPS[_si]; el.style.opacity = '1'; }, 280);
  }, 2200);
}

export function stopSteps() { clearInterval(_stmr); }