export const STORAGE_KEY = 'titania_memory_v2';
export const MAX_REPOS   = 15;

export const STEPS = [
  'Conectando con GitHub...','Leyendo árbol de archivos...',
  'Mapeando dependencias...','Calculando estadísticas...',
  'Detectando deuda técnica...','Comparando con memoria...','Generando reporte...',
];

export const LANG_MAP = {
  ipynb:'Jupyter Notebook',
  py:'Python',js:'JavaScript',ts:'TypeScript',jsx:'React/JSX',tsx:'React/TSX',
  java:'Java',kt:'Kotlin',swift:'Swift',go:'Go',rs:'Rust',
  cpp:'C++',c:'C',cs:'C#',php:'PHP',rb:'Ruby',
  html:'HTML',css:'CSS',scss:'SCSS',less:'LESS',sql:'SQL',
  sh:'Shell',bash:'Shell',dart:'Dart',vue:'Vue',svelte:'Svelte',
  cbl:'COBOL',cob:'COBOL',pl:'Perl',r:'R',scala:'Scala',
  ex:'Elixir',exs:'Elixir',erl:'Erlang',hs:'Haskell',
  lua:'Lua',tf:'Terraform',yml:'YAML',yaml:'YAML',
  json:'JSON',xml:'XML',md:'Markdown',
};

export const CODE_EXT = new Set([
  'py','js','ts','jsx','tsx','ipynb','java','kt','swift','go','rs',
  'cpp','c','cs','php','rb','scss','less','sql','sh','bash','dart',
  'vue','svelte','cbl','cob','pl','r','scala','ex','exs','erl','hs','lua','tf'
]);

export const TEST_PAT = [
  '/test','/tests','/spec','/specs','/__tests__',
  '_test.','_spec.','.test.','.spec.'
];

export const CI_PAT = [
  '.github/workflows','.travis.yml','circle.yml','.circleci',
  'jenkinsfile','gitlab-ci','.drone.yml'
];

export const DEBT_PAT = [
  'todo','fixme','hack','workaround','legacy',
  'deprecated','old_','backup_','temp_','tmp_'
];

export const CFG_FILES = [
  'package.json','requirements.txt','go.mod','cargo.toml',
  'pom.xml','build.gradle','gemfile','composer.json','pyproject.toml'
];