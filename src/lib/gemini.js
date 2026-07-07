import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || 'PLACEHOLDER_KEY';
const genAI = new GoogleGenerativeAI(API_KEY);

export async function analyzeDiagnostic(formData) {
  if (API_KEY === 'PLACEHOLDER_KEY') {
    return mockAnalysis(formData);
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `
      Actúa como un Consultor Estratégico experto de Elöre Consultoría.
      Analiza la siguiente información de un emprendedor y clasifícalo en UNA de las siguientes tres rutas:
      1. EMPRENDE (Si es una idea o negocio muy temprano).
      2. CRECE (Si ya opera pero necesita estructurarse, menos de 3 años, ventas inestables).
      3. IMPULSA (Si es una empresa consolidada buscando escalamiento o inversión fuerte).
      
      Datos del emprendedor:
      - Nombre: ${formData.nombre}
      - Descripción del negocio: ${formData.descripcion}
      - Ventas mensuales promedio: ${formData.ventas}
      - Principal reto actual: ${formData.reto}
      
      Devuelve ÚNICAMENTE un objeto JSON con el siguiente formato:
      {
        "ruta": "EMPRENDE" | "CRECE" | "IMPULSA",
        "madurez": "Baja" | "Media" | "Alta",
        "fortalezaPrincipal": "Breve descripción",
        "riesgoPrincipal": "Breve descripción",
        "recomendacion": "Una recomendación estratégica de 1 línea"
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(text);
  } catch (error) {
    console.error("Error analizando con Gemini:", error);
    return mockAnalysis(formData);
  }
}

export async function extractFromWhatsApp(textData, base64Image) {
  if (API_KEY === 'PLACEHOLDER_KEY') {
    return mockExtraction();
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    let prompt = `
      Actúa como un Asistente Ejecutivo de Elöre Consultoría.
      Recibirás datos desestructurados enviados por un emprendedor a través de WhatsApp. Tu trabajo es extraer la información y llenar un perfil estructurado, y luego clasificarlo en la ruta de Elöre.
      
      Rutas posibles:
      1. EMPRENDE (Si es una idea o negocio muy temprano).
      2. CRECE (Si ya opera pero necesita estructurarse, menos de 3 años, ventas inestables).
      3. IMPULSA (Si es una empresa consolidada buscando escalamiento o inversión fuerte).
      
      Devuelve ÚNICAMENTE un objeto JSON con el siguiente formato:
      {
        "formData": {
          "nombre": "Nombre de la persona o empresa",
          "descripcion": "A qué se dedica, qué vende",
          "ventas": "Aún no vendo" | "Menos de 10,000" | "De 10,000 a 50,000" | "De 50,000 a 100,000" | "Más de 100,000",
          "reto": "Cuál es su problema o qué necesita"
        },
        "analysis": {
          "ruta": "EMPRENDE" | "CRECE" | "IMPULSA",
          "madurez": "Baja" | "Media" | "Alta",
          "fortalezaPrincipal": "Breve descripción",
          "riesgoPrincipal": "Breve descripción",
          "recomendacion": "Una recomendación estratégica de 1 línea"
        }
      }
      
      Aquí están los datos desestructurados:
      Texto de WhatsApp: ${textData || "Ninguno"}
    `;

    let parts = [prompt];

    if (base64Image) {
      // Formato esperado de base64Image: data:image/png;base64,iVBOR...
      const mimeType = base64Image.split(';')[0].split(':')[1];
      const base64Data = base64Image.split(',')[1];
      parts.push({
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      });
    }

    const result = await model.generateContent(parts);
    const response = await result.response;
    const text = response.text().replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(text);
  } catch (error) {
    console.error("Error extrayendo con Gemini:", error);
    return mockExtraction();
  }
}

function mockAnalysis(data) {
  return new Promise(resolve => {
    setTimeout(() => {
      let ruta = "EMPRENDE";
      if (data.ventas.includes("10,000") || data.ventas.includes("50,000")) ruta = "CRECE";
      if (data.ventas.includes("100,000")) ruta = "IMPULSA";
      
      resolve({
        ruta: ruta,
        madurez: ruta === "EMPRENDE" ? "Baja" : ruta === "CRECE" ? "Media" : "Alta",
        fortalezaPrincipal: "Interés orgánico demostrado",
        riesgoPrincipal: "Falta de estandarización",
        recomendacion: "Iniciar Método Elöre para estructurar procesos."
      });
    }, 1500);
  });
}

function mockExtraction() {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        formData: {
          nombre: "Emprendedor de WhatsApp",
          descripcion: "Venta de productos artesanales y consultoría.",
          ventas: "De 10,000 a 50,000",
          reto: "No tengo tiempo, todo lo hago yo y necesito delegar."
        },
        analysis: {
          ruta: "CRECE",
          madurez: "Media",
          fortalezaPrincipal: "Modelo de negocio validado con ventas",
          riesgoPrincipal: "Cuello de botella en el fundador (operación manual)",
          recomendacion: "Sistematización urgente de SOPs y operaciones."
        }
      });
    }, 2500);
  });
}
