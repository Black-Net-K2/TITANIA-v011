export function parseGH(url) {
  const m = url.match(/github\.com\/([^\/]+)\/([^\/\s?#]+)/);
  return m ? { owner: m[1], repo: m[2].replace(/\.git$/, '') } : null;
}

export async function ghFetch(url) {
  const headers = { 'Accept': 'application/vnd.github.v3+json' };
  const check = async r => {
    if (r.status === 404) throw new Error('Repositorio no encontrado o es privado.');
    if (r.status === 403) throw new Error('Límite de GitHub alcanzado. Espera unos minutos.');
    if (!r.ok) throw new Error('Error de GitHub: ' + r.status);
    return r.json();
  };
  try { return await check(await fetch(url, { headers })); }
  catch(e) {
    try {
      return await check(await fetch('https://corsproxy.io/?' + encodeURIComponent(url), { headers }));
    } catch(e2) { throw new Error('No se pudo conectar con GitHub.'); }
  }
}

export async function getTree(owner, repo) {
  const d = await ghFetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`);
  if (d.truncated) {
    try {
      const d2 = await ghFetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/main?recursive=1`);
      return d2.tree || d.tree || [];
    } catch(_) { return d.tree || []; }
  }
  return d.tree || [];
}

export async function getRepoMeta(owner, repo) {
  try {
    const d = await ghFetch(`https://api.github.com/repos/${owner}/${repo}`);
    return {
      description: d.description || '',
      stars:       d.stargazers_count || 0,
      forks:       d.forks_count || 0,
      created:     d.created_at ? d.created_at.split('T')[0] : '',
      updated:     d.updated_at ? d.updated_at.split('T')[0] : ''
    };
  } catch(_) { return {}; }
}