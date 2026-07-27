export async function start() {
  const errEl = document.getElementById('ferr');
  errEl.style.display = 'none';
  const urls = [];
  for (let i = 0; i < repoCount; i++) {
    const inp = document.getElementById(`repo-url-${i}`);
    const url = (inp?.value || '').trim();
    if (url) urls.push(url);
  }
  if (urls.length === 0) { showErr('Introduce al menos una URL de repositorio.'); return; }
  const parsed = [];
  const seen   = new Set();
  for (const url of urls) {
    const gh = parseGH(url);
    if (!gh) { showErr(`URL inválida: ${url}`); return; }
    const key = `${gh.owner}/${gh.repo}`;
    if (!seen.has(key)) { seen.add(key); parsed.push({ ...gh, repoName: key }); }
  }
  document.getElementById('gbtn').disabled = true;
  if (parsed.length === 1) {
    await startSingle(parsed[0]);
  } else {
    await startMulti(parsed);
  }
}

export async function startSingle({ owner, repo, repoName }) {
  show('load');
  document.getElementById('multi-load-area').style.display = 'none';
  startSteps();
  showLiveLearning(repoName);
  try {
    const [items, meta] = await Promise.all([getTree(owner, repo), getRepoMeta(owner, repo)]);
    if (!items.length) throw new Error('Repositorio vacío o no accesible.');
    updateLiveLearning('Archivos', items.filter(i => i.type === 'blob').length + ' encontrados');
    updateLiveLearning('Estado', 'Analizando estructura...');
    const data    = analyzeTree(items, meta);
    data.repoName = repoName;
    updateLiveLearning('Lenguajes', Object.keys(data.languages).slice(0, 3).join(', '));
    updateLiveLearning('Score', data.score + '/100 — ' + scoreLabel(data.score));
    updateLiveLearning('Deuda', data.debtItems.length + ' items detectados');
    await new Promise(r => setTimeout(r, 800));
    saveToMemory(data);
    stopSteps();
    hideLiveLearning();
    renderResults(data, repoName, false);
  } catch (e) {
    stopSteps();
    hideLiveLearning();
    show('home');
    showErr(e.message || 'Error inesperado. Intenta de nuevo.');
    document.getElementById('gbtn').disabled = false;
  }
}

export async function startMulti(repos) {
  show('load');
  document.getElementById('load-title').textContent = 'Análisis Simultáneo';
  initMultiLoadUI(repos.map(r => r.repoName));
  const llEl = document.getElementById('live-learn');
  llEl.style.display = 'block';
  addLLItem('Modo', 'Análisis paralelo activo');
  addLLItem('Repos', `${repos.length} repositorios en cola`);
  let done = 0;
  const results = [];
  const tasks = repos.map((r, idx) =>
    Promise.allSettled([getTree(r.owner, r.repo), getRepoMeta(r.owner, r.repo)])
      .then(([treeRes, metaRes]) => {
        if (treeRes.status === 'rejected') throw new Error(treeRes.reason?.message || 'Error al obtener árbol');
        const items = treeRes.value;
        const meta  = metaRes.status === 'fulfilled' ? metaRes.value : {};
        if (!items.length) throw new Error('Repositorio vacío');
        const data    = analyzeTree(items, meta);
        data.repoName = r.repoName;
        saveToMemory(data);
        done++;
        updateRepoStatus(idx, 'done', data.score);
        updateMultiProgress(done, repos.length);
        updateLiveLearning(`Repo ${idx + 1}`, `${r.repoName} — Score: ${data.score}`);
        results.push({ status: 'ok', repoName: r.repoName, data });
      })
      .catch(e => {
        done++;
        updateRepoStatus(idx, 'error', null, e.message);
        updateMultiProgress(done, repos.length);
        results.push({ status: 'error', repoName: r.repoName, error: e.message });
      })
  );
  await Promise.all(tasks);
  updateLiveLearning('Estado', 'Todos los análisis completados');
  await new Promise(r => setTimeout(r, 600));
  stopSteps();
  hideLiveLearning();
  document.getElementById('load-title').textContent = 'Analizando';
  document.getElementById('gbtn').disabled = false;
  if (results.filter(r => r.status === 'ok').length === 1) {
    const r = results.find(r => r.status === 'ok');
    renderResults(r.data, r.repoName, false);
  } else {
    renderMultiResults(results);
  }
}