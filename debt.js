// --- APARTADO 1: DICCIONARIO DE ALERTAS (Data Layer) ---
// Separamos los textos largos de la lógica para que el archivo sea mantenible.
const DEBT_DICTIONARY = {
  ml: [
    {
      check: (c, b, p) => !(c.hasDVC || p.some(path => path.includes('dvc') || path.includes('data_version'))),
      data: { level: 'high', category: 'Reproducibilidad', cost: '~2 semanas', text: 'Sin versionado de datos (DVC, LakeFS). Imposible reproducir experimentos pasados o auditar qué datos generaron cada modelo. Esto invalida cualquier resultado publicado.' }
    },
    {
      check: (c, b, p) => !p.some(path => path.endsWith('requirements.txt') || path.endsWith('environment.yml') || path.endsWith('conda.yaml')),
      data: { level: 'high', category: 'Entorno', cost: '~3 días', text: 'Sin archivo de entorno fijo (requirements.txt, environment.yml). El código puede funcionar hoy y fallar mañana por dependencias que actualizaron sklearn, pandas o torch.' }
    },
    {
      check: (c) => (c.notebookCount > 0 && !c.hasMLScripts),
      data: { level: 'high', category: 'Productibilidad', cost: '~1-3 semanas', text: (c) => `${c.notebookCount} notebooks sin equivalente en scripts Python. Los notebooks no son desplegables ni testeables. Bloquean el paso a producción y dificultan el code review.` }
    },
    {
      check: (c, b, p) => !p.some(path => path.includes('train/') || path.includes('test/') || path.includes('val/')) && !p.some(path => path.includes('split')),
      data: { level: 'high', category: 'Data Leakage', cost: 'Invalida el modelo', text: 'Sin separación explícita train/val/test en estructura de directorios. Alta probabilidad de data leakage si el split no está definido en código revisable.' }
    },
    {
      check: (c) => !c.hasMLFlow,
      data: { level: 'med', category: 'Trazabilidad', cost: '~1 semana', text: 'Sin tracking de experimentos (MLflow, W&B, Neptune). No hay forma de comparar runs, reproducir el mejor modelo ni justificar decisiones de hiperparámetros.' }
    },
    {
      check: (c, b, p) => !p.some(path => path.includes('inference') || path.includes('serve') || path.includes('deploy') || path.includes('predict')),
      data: { level: 'med', category: 'Serving', cost: '~2 semanas', text: 'Sin pipeline de inferencia separado del entrenamiento. El modelo no puede desplegarse sin refactorización mayor.' }
    },
    {
      check: (c, b, f) => f.filter(file => file.path.endsWith('.ipynb') && (file.size || 0) > 500000).length > 0,
      data: { level: 'med', category: 'Mantenibilidad', cost: '~1 semana', text: (c, b, f) => `${f.filter(file => file.path.endsWith('.ipynb') && (file.size || 0) > 500000).length} notebooks superan 500KB — señal de celdas acumuladas, outputs guardados y mezcla de exploración con lógica de negocio.` }
    },
    {
      check: (c, b, p) => !p.some(path => path.includes('pipeline') || path.includes('workflow') || path.endsWith('dvc.yaml')),
      data: { level: 'med', category: 'Automatización', cost: '~1 semana', text: 'Sin definición de pipeline reproducible (DVC stages, Airflow, Prefect). Cada ejecución depende de memoria humana sobre el orden correcto de pasos.' }
    },
    {
      check: (c, b) => !b.hasTests,
      data: { level: 'med', category: 'Calidad', cost: '~2 semanas', text: 'Sin tests de validación de datos ni de modelo. No se detecta automáticamente si el preprocessing genera NaN, si el modelo degrada, o si una nueva versión rompe contratos de datos.' }
    }
  ],
  educational: [
    {
      check: (c, b) => !b.hasReadme,
      data: { level: 'high', category: 'Accesibilidad', cost: '~2 horas', text: 'Sin README. Un estudiante nuevo no puede saber qué cubre el repositorio, en qué orden leer los notebooks, ni cómo instalar el entorno.' }
    },
    {
      check: (c, b, p) => !p.some(path => path.endsWith('requirements.txt') || path.endsWith('environment.yml')),
      data: { level: 'high', category: 'Ejecutabilidad', cost: '~1 hora', text: 'Sin archivo de dependencias. Los notebooks fallarán para cualquier persona que intente ejecutarlos en un entorno diferente.' }
    },
    {
      check: (c, b, p) => (c.notebookCount > 0 && !p.some(path => path.includes('index') || path.includes('outline') || path.includes('syllabus'))),
      data: { level: 'med', category: 'Navegabilidad', cost: '~3 horas', text: (c) => `Sin índice o syllabus que indique el orden y propósito de los ${c.notebookCount || 0} notebooks. Un aprendiz no sabe por dónde empezar.` }
    },
    {
      check: (c, b, p) => !p.some(path => path.includes('solution') || path.includes('answers') || path.includes('completed')),
      data: { level: 'low', category: 'Pedagógico', cost: '~1 día', text: 'Sin notebooks de solución o respuestas. Los ejercicios sin referencia dificultan el autoaprendizaje.' }
    }
  ],
  library: [
    {
      check: (c, b) => (b.testRatio < 30 || !b.hasTests),
      data: { level: 'high', category: 'Confiabilidad', cost: '~3 semanas', text: (c, b) => `Cobertura de tests ${b.testRatio || 0}% — insuficiente para una librería. Cada breaking change publicada puede romper silenciosamente a todos los usuarios downstream.` }
    },
    {
      check: (c, b, p) => !p.some(path => path.toLowerCase().includes('changelog')),
      data: { level: 'high', category: 'Versionado', cost: '~1 día', text: 'Sin CHANGELOG. Los usuarios de la librería no pueden saber qué cambió entre versiones sin leer el historial de commits.' }
    },
    {
      check: (c, b, p) => !b.hasDocFolder && !p.some(path => path.includes('sphinx') || path.includes('mkdocs') || path.includes('docusaurus')),
      data: { level: 'high', category: 'Documentación API', cost: '~1 semana', text: 'Sin documentación de API generada (Sphinx, MkDocs). Una librería sin docs es una caja negra para sus usuarios.' }
    },
    {
      check: (c, b) => !b.hasCI,
      data: { level: 'high', category: 'Calidad', cost: '~2 días', text: 'Sin CI/CD. Cada nueva versión publicada puede tener regresiones no detectadas en distintas versiones de Python o dependencias.' }
    },
    {
      check: (c, b) => !b.hasLicense,
      data: { level: 'high', category: 'Legal', cost: '~1 hora', text: 'Sin licencia. Sin licencia explícita, nadie puede legalmente usar, modificar ni distribuir este paquete.' }
    }
  ],
  prototype: [
    {
      check: (c, b) => !b.hasReadme,
      data: { level: 'med', category: 'Comunicación', cost: '~1 hora', text: 'Sin README. Un prototipo sin contexto es un puzzle. Documenta qué problema resuelve y cómo ejecutarlo.' }
    },
    {
      check: (c, b) => b.bigFiles?.length > 0,
      data: { level: 'med', category: 'Estructura', cost: '~2 horas', text: (c, b) => `${b.bigFiles.length} archivos pesados. Si el prototipo evoluciona a producción, esto se volverá deuda estructural crítica.` }
    }
  ],
  resource: [
    {
      check: (c, b) => !b.hasReadme,
      data: { level: 'high', category: 'Accesibilidad', cost: '~2 horas', text: 'Sin README principal. Un repositorio de recursos sin índice es innavegable.' }
    },
    {
      check: (c, b, p) => !p.some(path => path.includes('contribut')),
      data: { level: 'med', category: 'Comunidad', cost: '~1 hora', text: 'Sin CONTRIBUTING.md. Sin guía de contribución, la comunidad no sabe cómo agregar recursos.' }
    },
    {
      check: (c, b) => !b.hasLicense,
      data: { level: 'med', category: 'Legal', cost: '~30 min', text: 'Sin licencia. Ambigüedad sobre los términos de uso y redistribución del contenido.' }
    }
  ],
  default: [
    {
      check: (c, b) => (!b.hasTests || b.testRatio < 15),
      data: { level: 'high', category: 'Testabilidad', cost: '~4 semanas', text: (c, b) => `Cobertura de tests: ${b.testRatio || 0}%. Sin tests, refactorizar es apostar. Cada deployment es un riesgo no cuantificado.` }
    },
    {
      check: (c, b) => !b.hasReadme,
      data: { level: 'high', category: 'Documentación', cost: '~1 día', text: 'Sin README. El tiempo de onboarding de un developer nuevo es indeterminado.' }
    },
    {
      check: (c, b) => !b.hasCI,
      data: { level: 'high', category: 'Automatización', cost: '~2 días', text: 'Sin pipeline CI/CD. Los merges no tienen validación automática. Un bug puede pasar a main sin ser detectado.' }
    },
    {
      check: (c, b) => b.bigFiles?.length > 0,
      data: { level: 'high', category: 'Arquitectura', cost: '~1 semana', text: (c, b) => `${b.bigFiles.length} archivos detectados con código masivo. Rompe el principio de modularidad.` }
    }
  ]
};

// --- APARTADO 2: EL MOTOR EVALUADOR (La lógica pura) ---
export function computeDebt(files = [], paths = [], classification = {}, baseData = {}) {
  const type = classification.type || 'default';
  const rules = DEBT_DICTIONARY[type] || DEBT_DICTIONARY.default;
  const debt = [];

  // Recorremos las reglas configuradas para este tipo de proyecto
  for (const rule of rules) {
    if (rule.check(classification, baseData, paths, files)) {
      const { level, category, cost, text } = rule.data;
      
      // Si el texto es una función (porque es dinámico), lo ejecutamos; si no, dejamos el string
      const resolvedText = typeof text === 'function' ? text(classification, baseData, files) : text;
      
      debt.push({ level, category, cost, text: resolvedText });
    }
  }

  return debt;
}
