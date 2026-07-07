// Módulo de Importación de Datos - Elöre CRM
// Maneja importación desde WhatsApp, Meta Business, PDFs e imágenes

import { extractFromWhatsApp } from './gemini';

// Plantilla de datos estructurados
const CLIENT_TEMPLATE = {
  nombre: '',
  descripcion: '',
  ventas: '',
  reto: '',
  telefono: '',
  email: '',
  fuente: '', // 'whatsapp', 'meta', 'pdf', 'manual'
  fechaContacto: new Date().toISOString()
};

// Parsear texto de WhatsApp desestructurado
export async function parseWhatsAppText(text) {
  if (!text || text.trim() === '') {
    return null;
  }

  // Usar Gemini para extraer datos estructurados
  const extraction = await extractFromWhatsApp(text, null);
  return {
    ...extraction.formData,
    fuente: 'whatsapp',
    fechaContacto: new Date().toISOString()
  };
}

// Procesar imagen (captura de pantalla)
export async function processImage(base64Image) {
  if (!base64Image) {
    return null;
  }

  // Usar Gemini para OCR y extracción
  const extraction = await extractFromWhatsApp('', base64Image);
  return {
    ...extraction.formData,
    fuente: 'imagen',
    fechaContacto: new Date().toISOString()
  };
}

// Procesar PDF (requiere pdf-parse o similar)
export async function processPDF(file) {
  // Nota: Para implementar completamente, instalar pdf-parse
  // npm install pdf-parse
  // Por ahora, devolver null y mostrar mensaje
  console.warn('Procesamiento de PDF requiere pdf-parse. Instalar con: npm install pdf-parse');
  return null;
}

// Importar desde Meta Business (API)
export async function importFromMetaBusiness(accessToken, pageId) {
  if (!accessToken || !pageId) {
    console.warn('Se requieren credenciales de Meta Business');
    return [];
  }

  try {
    // API de Meta para obtener leads
    const response = await fetch(
      `https://graph.facebook.com/v18.0/${pageId}/leads?access_token=${accessToken}`
    );
    
    if (!response.ok) {
      throw new Error('Error al conectar con Meta Business API');
    }

    const data = await response.json();
    
    // Mapear leads a formato de cliente
    return data.data.map(lead => ({
      nombre: lead.field_data?.find(f => f.name === 'name')?.values?.[0] || 'Sin nombre',
      descripcion: lead.field_data?.find(f => f.name === 'company')?.values?.[0] || '',
      telefono: lead.field_data?.find(f => f.name === 'phone')?.values?.[0] || '',
      email: lead.field_data?.find(f => f.name === 'email')?.values?.[0] || '',
      fuente: 'meta',
      fechaContacto: lead.created_time
    }));
  } catch (error) {
    console.error('Error importando de Meta Business:', error);
    return [];
  }
}

// Validar y limpiar datos importados
export function validateClientData(data) {
  const validated = { ...CLIENT_TEMPLATE };
  
  // Validar nombre
  if (data.nombre && data.nombre.trim() !== '') {
    validated.nombre = data.nombre.trim();
  }
  
  // Validar descripción
  if (data.descripcion) {
    validated.descripcion = data.descripcion.trim();
  }
  
  // Validar ventas
  const validSales = ['Aún no vendo', 'Menos de 10,000', 'De 10,000 a 50,000', 'De 50,000 a 100,000', 'Más de 100,000'];
  if (data.ventas && validSales.includes(data.ventas)) {
    validated.ventas = data.ventas;
  }
  
  // Validar reto
  if (data.reto) {
    validated.reto = data.reto.trim();
  }
  
  // Validar teléfono
  if (data.telefono) {
    validated.telefono = data.telefono.trim();
  }
  
  // Validar email
  if (data.email && data.email.includes('@')) {
    validated.email = data.email.trim();
  }
  
  // Fuente
  if (data.fuente) {
    validated.fuente = data.fuente;
  }
  
  // Fecha
  if (data.fechaContacto) {
    validated.fechaContacto = data.fechaContacto;
  }
  
  return validated;
}

// Detectar duplicados
export function findDuplicates(newClient, existingClients) {
  const duplicates = [];
  
  for (const client of existingClients) {
    // Verificar por nombre similar
    if (client.name && newClient.nombre && 
        client.name.toLowerCase().includes(newClient.nombre.toLowerCase())) {
      duplicates.push({ ...client, matchType: 'nombre' });
    }
    
    // Verificar por teléfono
    if (client.telefono && newClient.telefono && 
        client.telefono === newClient.telefono) {
      duplicates.push({ ...client, matchType: 'telefono' });
    }
    
    // Verificar por email
    if (client.email && newClient.email && 
        client.email.toLowerCase() === newClient.email.toLowerCase()) {
      duplicates.push({ ...client, matchType: 'email' });
    }
  }
  
  return duplicates;
}

// Exportar datos a CSV
export function exportToCSV(clients) {
  const headers = ['Nombre', 'Negocio', 'Ruta', 'Etapa', 'Madurez', 'Fortaleza', 'Riesgo', 'Fecha'];
  const rows = clients.map(c => [
    c.name || c.nombre,
    c.business || c.descripcion,
    c.route,
    c.stage,
    c.madurez,
    c.fortaleza || c.fortalezaPrincipal,
    c.riesgo || c.riesgoPrincipal,
    c.date || c.fechaContacto
  ]);
  
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell || ''}"`).join(','))
  ].join('\n');
  
  return csvContent;
}