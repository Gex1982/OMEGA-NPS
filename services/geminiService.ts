import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult, Segment } from "../types";

const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

export const analyzeNPS = async (score: number, reasonCategory: string, comment: string, serviceType: string): Promise<AnalysisResult> => {
  
  // Define logic based on user request: 1-4 Detractor, 5-7 Neutro, 8-10 Promotor
  let computedSegment = Segment.Neutro;
  if (score >= 1 && score <= 4) computedSegment = Segment.Detractor;
  if (score >= 5 && score <= 7) computedSegment = Segment.Neutro;
  if (score >= 8 && score <= 10) computedSegment = Segment.Promotor;

  const modelId = "gemini-2.5-flash";

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      segment: { type: Type.STRING, enum: [Segment.Detractor, Segment.Neutro, Segment.Promotor] },
      sentimentSummary: { type: Type.STRING, description: "Un resumen ejecutivo de la percepción del cliente." },
      rootCause: { type: Type.STRING, description: "La causa raíz probable de esta calificación basada en el rubro de control de plagas." },
      urgencyLevel: { type: Type.STRING, enum: ["Crítica", "Alta", "Media", "Baja"] },
      actionPlan: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            action: { type: Type.STRING, description: "Acción específica a realizar." },
            timeline: { type: Type.STRING, description: "Plazo de tiempo (ej: 'Inmediato', '24 horas', 'Próxima visita')." },
            owner: { type: Type.STRING, description: "Quién debe ejecutar la acción (ej: 'Gerente de Calidad', 'Técnico', 'Atención al Cliente')." }
          },
          required: ["action", "timeline", "owner"]
        }
      }
    },
    required: ["segment", "sentimentSummary", "rootCause", "urgencyLevel", "actionPlan"]
  };

  const prompt = `
    Actúa como un experto consultor de calidad y satisfacción al cliente para una empresa de "Control de Plagas Integral y Desinfección".
    
    Analiza la siguiente encuesta NPS:
    - Puntuación: ${score} (Escala 1-10)
    - Motivo Principal Seleccionado: "${reasonCategory}"
    - Comentario Adicional: "${comment || "Sin comentarios adicionales."}"
    - Unidad de Negocio: ${serviceType}

    Reglas de Negocio:
    1. Segmentación estricta: 1-4 es Detractor, 5-7 es Neutro, 8-10 es Promotor.
    2. Si es Detractor (1-4), la urgencia debe ser Crítica o Alta. Las acciones deben ser inmediatas (contactar hoy mismo, reagendar visita sin cargo, auditoría técnica).
    3. Si es Neutro (5-7), el objetivo es convertirlo en promotor. Buscar qué faltó para la excelencia.
    4. Si es Promotor (8-10), proponer acciones de fidelización o solicitud de referidos.

    Genera un plan de acción concreto y profesional, teniendo muy en cuenta el "Motivo Principal" seleccionado por el cliente.
  `;

  try {
    const result = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.3, // Low temperature for consistent business logic
      }
    });

    const text = result.text;
    if (!text) throw new Error("No response from Gemini");
    
    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Error analyzing NPS:", error);
    // Fallback for UI safety
    return {
      segment: computedSegment,
      sentimentSummary: "No se pudo realizar el análisis detallado por IA.",
      rootCause: reasonCategory || "Error de conexión.",
      urgencyLevel: "Media",
      actionPlan: [{ action: "Contactar al cliente manualmente", timeline: "Lo antes posible", owner: "Soporte" }]
    };
  }
};