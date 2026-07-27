// 1. Cargamos la URL de las constantes o la dejamos fija
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

export async function analizarConGemini(contexto) {
  // 2. Seguridad Arquitectónica: Leemos la llave desde las variables de entorno del sistema
  // Si usas Vite se llama import.meta.env.VITE_GEMINI_KEY. Si usas Webpack, process.env.GEMINI_KEY.
  const apiKey = import.meta.env?.VITE_GEMINI_KEY || process.env?.GEMINI_KEY;

  // Protección defensiva en caso de que falte la configuración
  if (!apiKey) {
    throw new Error("Falta la API Key de Gemini. Configura tu archivo de entorno .env");
  }

  // 3. El Prompt Estructurado (Lógica del Negocio)
  const prompt = `Eres un auditor senior de arquitectura de software y deuda técnica.
Analiza este repositorio de forma crítica e independiente basándote en los datos proporcionados.

${contexto}

Responde en español con este formato exacto (usa los mismos encabezados):

## Resumen General
[2-3 oraciones sobre qué es este proyecto y su estado general]

## Fortalezas
[Lista de lo que está bien hecho, sé específico]

## Deuda Técnica Crítica
[Lista priorizada de los problemas reales más importantes]

## Riesgos Importantes
[Riesgos técnicos y de negocio que un CTO debería conocer]

## Recomendaciones Priorizadas
[Acciones concretas en orden de impacto, con tiempo estimado]

Sé específico, crítico y honesto. Evita frases genéricas.`;

  // 4. Petición Asíncrona (Capa de Red)
  const res = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.3, maxOutputTokens: 4000 }
    })
  });

  // 5. Manejo Defensivo de Errores HTTP
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    if (res.status === 429) throw new Error("Cuota de Gemini agotada. Intenta en unos minutos.");
    if (res.status === 400) throw new Error("Error en la solicitud a Gemini: " + (err.error?.message || res.status));
    throw new Error("Error de Gemini: " + res.status);
  }

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  
  if (!text) {
    throw new Error("Gemini no devolvió análisis. Intenta de nuevo.");
  }
  
  return text;
}
