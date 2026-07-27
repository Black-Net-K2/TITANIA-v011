// --- APARTADO 1: DICCIONARIO DE RECOMENDACIONES (Data Layer) ---
// Extraemos los textos largos para que la IA nunca colapse al procesar el archivo.
const RECS_DICTIONARY = {
  ml: [
    {
      check: (c) => !c.hasDVC,
      text: () => "Configura DVC (Data Version Control) para versionar datasets y modelos. Ejecuta: `pip install dvc && dvc init`. Conecta con tu storage (S3, GCS, local). Costo: 1-2 días, valor: reproducibilidad total de experimentos."
    },
    {
      check: (c) => (c.notebookCount > 0 && !c.hasMLScripts),
      text: (c) => `Convierte los notebooks críticos a módulos Python. Extrae funciones de preprocessing y evaluación a \`src/data.py\` y \`src/evaluate.py\`. Agrega tests sobre esas funciones con datasets sintéticos pequeños. Empieza por el notebook de mayor tamaño (Total detectados: ${c.notebookCount || 0}).`
    },
    {
      check: (c) => !c.hasMLFlow,
      text: () => "Integra MLflow para tracking de experimentos: `pip install mlflow`. Con 5 líneas de código (`mlflow.log_params`, `mlflow.log_metrics`, `mlflow.log_artifact`) cada run quedará registrado y comparable."
    },
    {
      check: (c, b, p) => !p.some(path => path.includes('train/') || path.includes('test/') || path.includes('val/')),
      text: () => "Define la separación train/val/test explícitamente en estructura de directorios o en un script `src/split.py` reproducible con semilla fija (`random_state=42`). Documenta la estrategia de split en el README."
    },
    {
      check: (c, b) => !b.hasTests,
      text: () => "Implementa `tests/test_data.py` para validar contratos de datos (shapes, dtypes, rangos) y `tests/test_model.py` para verificar que el modelo no degrada más del 5% en datos de referencia."
    },
    {
      check: (c, b) => !b.hasConfig,
      text: () => "Crea `requirements.txt` con versiones exactas (`pip freeze > requirements.txt`) o usa `environment.yml` para conda. Considera Poetry o uv para dependencias modernas."
    },
    {
      check: (c, b, p) => !c.hasMLScripts && !p.some(path => path.includes('inference')),
      text: () => "Crea un `src/inference.py` separado del código de entrenamiento. Define la interfaz de predicción como función pura: `predict(input_data) -> output`. Esto habilita serving sin reescritura."
    }
  ],
  educational: [
    {
      check: (c, b) => !b.hasReadme,
      text: () => "Crea un README.md con: 1) Descripción del curso/tutorial, 2) Prerequisitos (nivel Python, matemáticas), 3) Lista ordenada de notebooks con descripción de una línea cada uno, 4) Instrucciones de instalación del entorno."
    },
    {
      check: (c, b) => !b.hasConfig,
      text: () => "Agrega `requirements.txt` con las dependencias exactas. Considera agregar un notebook `00_setup.ipynb` que valide que el entorno está correctamente instalado."
    },
    {
      check: () => true, // Recomendación fija pedagógica
      text: () => "Agrega al inicio de cada notebook: objetivos de aprendizaje, prerequisitos, y al final: ejercicios de práctica y referencias. Esto 10x el valor pedagógico del material."
    },
    {
      check: () => true, // Recomendación fija de navegación
      text: () => "Crea un notebook `00_index.ipynb` como punto de entrada con el mapa de aprendizaje, descripción de cada notebook, y tiempo estimado por sección."
    }
  ],
  library: [
    {
      check: (c, b) => !b.hasTests || b.testRatio < 30,
      text: () => "Aumenta la cobertura de tests al 80%+ usando pytest. Prioriza tests de contratos públicos de la API. Configura `pytest-cov` y fija el umbral mínimo en CI para que los PRs no bajen la cobertura."
    },
    {
      check: (c, b) => !b.hasCI,
      text: () => "Configura GitHub Actions con matriz de versiones de Python (3.9, 3.10, 3.11, 3.12). Ejecuta tests, linting (ruff/flake8) y verificación de tipos (mypy) en cada PR."
    },
    {
      check: (c, b) => !b.hasDocFolder,
      text: () => "Genera documentación de API con Sphinx o MkDocs + mkdocstrings. Agrega docstrings a funciones públicas siguiendo el estilo Google o NumPy. Despliega en Read the Docs (gratis para proyectos open source)."
    },
    {
      check: (c, b, p) => !p.some(path => path.toLowerCase().includes('changelog')),
      text: () => "Crea CHANGELOG.md siguiendo el formato Keep a Changelog. Documenta cada versión con: Added, Changed, Deprecated, Removed, Fixed, Security."
    }
  ],
  prototype: [
    {
      check: (c, b) => !b.hasReadme,
      text: () => "Agrega un README mínimo con: qué problema resuelve, cómo ejecutarlo en 3 comandos, y cuáles son los resultados esperados."
    },
    {
      check: () => true,
      text: () => "Si este prototipo va a producción, define ahora el criterio de éxito técnico (cobertura mínima de tests, SLA, performance) antes de que la deuda se solidifique."
    }
  ],
  resource: [
    {
      check: (c, b, p) => !p.some(path => path.includes('contribut')),
      text: () => "Crea CONTRIBUTING.md con instrucciones claras: cómo proponer un nuevo recurso, formato requerido, criterios de calidad. Esto escala la comunidad sin fricción."
    },
    {
      check: () => true,
      text: () => "Agrega badges al README: número de recursos, última actualización, licencia. Los badges comunican estado del proyecto de un vistazo."
    },
    {
      check: () => true,
      text: () => "Considera organizar los recursos con una tabla de contenidos anclada (TOC) al inicio del README para navegación rápida."
    },
    {
      check: (c, b) => !b.hasLicense,
      text: () => "Agrega una licencia Creative Commons (CC BY 4.0 o CC0) apropiada para repositorios de contenido curado."
    }
  ],
  default: [
    {
      check: (c, b) => !b.hasTests || b.testRatio < 20,
      text: () => "Implementa tests unitarios para los módulos de mayor riesgo primero (lógica de negocio crítica, transformaciones de datos). Usa pytest. Objetivo inicial: 40% de cobertura en 4 semanas. No empieces por los endpoints — empieza por las funciones puras."
    },
    {
      check: (c, b) => !b.hasCI,
      text: () => "Configura GitHub Actions con un pipeline automatizado que incluya: 1) Análisis estático o linter (ruff/eslint), 2) Suite de pruebas unitarias, 3) Verificación de tipado estático (type check). Tiempo estimado de configuración: 4 horas."
    }
  ]
};

// --- APARTADO 2: EL MOTOR ORQUESTADOR ---
export function computeRecs(files = [], paths = [], classification = {}, baseData = {}, debtItems = []) {
  const type = classification.type || 'default';
  const rules = RECS_DICTIONARY[type] || RECS_DICTIONARY.default;
  const recs = [];

  // Evaluamos de forma modular cada regla del tipo de proyecto seleccionado
  for (const rule of rules) {
    if (rule.check(classification, baseData, paths, files)) {
      recs.push(rule.text(classification, baseData));
    }
  }

  return recs;
}
