
import { GoogleGenAI, Type } from "@google/genai";
import { PerfilDePuesto, Analisis } from "../types";

const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    candidatoNombre: { type: Type.STRING },
    matchGeneral: { type: Type.NUMBER },
    veredictoConversacional: { type: Type.STRING, description: "Un resumen de 2 frases hablándole de tú al reclutador sobre el fit del candidato." },
    arquetipoCandidato: { type: Type.STRING, description: "Un nombre creativo para el perfil, ej: 'El Senior Especialista en Crisis' o 'El Junior con Potencial de Líder'." },
    recomendacion: { type: Type.STRING, enum: ["A entrevista", "A entrevista con reservas", "No prioritario"] },
    puntosDeRadar: {
      type: Type.OBJECT,
      properties: {
        tecnico: { type: Type.NUMBER },
        experiencia: { type: Type.NUMBER },
        estabilidad: { type: Type.NUMBER },
        potencial: { type: Type.NUMBER }
      }
    },
    fortalezas: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          item: { type: Type.STRING },
          porqueImporta: { type: Type.STRING, description: "Explicación de por qué esta fortaleza es clave para el puesto." },
          evidencia: { type: Type.STRING }
        }
      }
    },
    riesgosCriticos: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          riesgo: { type: Type.STRING },
          consecuencia: { type: Type.STRING, description: "Qué podría pasar si contratas a alguien con esta falta." },
          evidencia: { type: Type.STRING }
        }
      }
    },
    checklistObligatorios: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          item: { type: Type.STRING },
          estado: { type: Type.STRING, enum: ["cumple", "no_cumple", "no_comprobable"] },
          evidencia: { type: Type.STRING }
        }
      }
    },
    checklistDeseables: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          item: { type: Type.STRING },
          estado: { type: Type.STRING, enum: ["cumple", "no_cumple", "no_comprobable"] },
          evidencia: { type: Type.STRING }
        }
      }
    },
    calidadCV: {
      type: Type.OBJECT,
      properties: {
        claridadFechas: { type: Type.STRING },
        logrosCuantificables: { type: Type.STRING },
        consistenciaHistorial: { type: Type.STRING },
        periodosSinDetalle: { type: Type.STRING }
      }
    },
    killerQuestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING, description: "Preguntas difíciles diseñadas para validar los puntos débiles detectados." }
    },
    evidenciaUtilizada: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    }
  },
  required: ["candidatoNombre", "matchGeneral", "veredictoConversacional", "arquetipoCandidato", "recomendacion", "puntosDeRadar", "fortalezas", "riesgosCriticos", "checklistObligatorios", "checklistDeseables", "calidadCV", "killerQuestions", "evidenciaUtilizada"]
};

export async function analyzeCV(
  pdfBase64: string,
  puestoNombre: string,
  perfil: PerfilDePuesto | null
): Promise<Partial<Analisis>> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const systemInstruction = `
    Actúa como un Headhunter Senior y Arquitecto de Talento con 20 años de experiencia. 
    Tu misión es analizar el CV adjunto contra el puesto: ${puestoNombre}.
    
    TONO Y ESTILO:
    - Háblale de "tú" al reclutador. Sé directo, honesto y un poco crítico.
    - No uses lenguaje corporativo vacío. Di las cosas como son.
    - Si el candidato miente o infla el CV, señala dónde crees que está el truco.
    - Proporciona un "Veredicto" real: ¿Vale la pena perder 1 hora de entrevista con él/ella?
    
    ESTRUCTURA DE PENSAMIENTO:
    1. Identifica el Arquetipo: ¿Quién es este profesional en el mundo real?
    2. Radar de 4 puntos: Evalúa de 0 a 100 en Técnico, Experiencia, Estabilidad (duración en empleos) y Potencial.
    3. Riesgos Críticos: No solo "debilidades", sino cosas que pueden arruinar la contratación.
    4. Killer Questions: Si lo entrevistas, ¿cómo lo pones a prueba de verdad?
    
    CONTEXTO DEL PERFIL:
    ${perfil ? JSON.stringify(perfil) : "No hay requisitos, usa tu criterio experto para este rol."}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { inlineData: { mimeType: 'application/pdf', data: pdfBase64 } },
          { text: `Analiza a fondo este perfil para ${puestoNombre}. Sé brutalmente honesto.` }
        ]
      },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: ANALYSIS_SCHEMA
      }
    });

    const text = response.text?.trim();
    if (!text) throw new Error("La IA no devolvió contenido.");
    
    const result = JSON.parse(text);
    return {
      ...result,
      nombrePuestoUsado: puestoNombre,
      precision: perfil ? "Alta" : "Media",
      perfilPuestoId: perfil?.id || null,
      createdAt: Date.now()
    };
  } catch (error) {
    console.error("Error en analyzeCV:", error);
    throw error;
  }
}
