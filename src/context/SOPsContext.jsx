import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { db } from '../lib/db';

const SOPsContext = createContext();

export function useSOPs() {
  return useContext(SOPsContext);
}

const COLLECTION = 'sops';

const seedSOPs = [
  {
    id: 'sop-001',
    code: 'SOP-001',
    title: 'Alta de un Nuevo Cliente',
    objective: 'Registrar formalmente a un nuevo cliente en el sistema Elöre después del diagnóstico.',
    area: 'Operaciones',
    responsable: 'Consultor asignado',
    inputs: 'Datos del diagnóstico, formulario completado, pago confirmado',
    outputs: 'Expediente activo en CRM, acceso a comunidad, bienvenida enviada',
    steps: [
      'Confirmar pago del diagnóstico ($800)',
      'Crear expediente en CRM con datos del cliente',
      'Asignar ruta (Emprende/Crece/Impulsa)',
      'Enviar correo de bienvenida con acceso a comunidad',
      'Notificar al consultor asignado',
      'Agendar primera sesión del método'
    ],
    kpi: 'Tiempo de alta < 24 hrs',
    tools: 'CRM Elöre, WhatsApp, Gmail',
    version: '1.0',
    createdAt: new Date().toISOString()
  },
  {
    id: 'sop-002',
    code: 'SOP-002',
    title: 'Diagnóstico Estratégico',
    objective: 'Evaluar el estado actual del emprendedor y clasificarlo en la ruta correcta del Método Elöre.',
    area: 'Diagnóstico',
    responsable: 'Asistente Elöre (IA) + Consultor',
    inputs: 'Solicitud de diagnóstico del cliente',
    outputs: 'Reporte de diagnóstico, ruta asignada, expediente creado',
    steps: [
      'Recibir solicitud del cliente (WhatsApp, web, referral)',
      'Enviar enlace del Asistente Elöre (Gemini)',
      'Cliente completa el diagnóstico asistido por IA',
      'Revisar resultados del diagnóstico',
      'Clasificar en ruta: Emprende, Crece o Impulsa',
      'Presentar resultados al cliente',
      'Crear expediente y enviar propuesta'
    ],
    kpi: 'Diagnósticos completados / semana',
    tools: 'Asistente Elöre (Gemini), CRM, WhatsApp',
    version: '1.0',
    createdAt: new Date().toISOString()
  },
  {
    id: 'sop-003',
    code: 'SOP-003',
    title: 'Método Elöre® — Acompañamiento Completo',
    objective: 'Ejecutar el método de 7 etapas por ruta para llevar al emprendedor desde la bienvenida hasta la implementación estratégica.',
    area: 'Operaciones',
    responsable: 'Consultor asignado',
    inputs: 'Cliente diagnosticado y clasificado en ruta',
    outputs: 'Cliente egresado del método, proyecto completado',
    steps: [
      'Etapa 1: Dar bienvenida a la Comunidad Elöre, otorgar accesos',
      'Etapa 2: Cobrar $800, realizar Diagnóstico Estratégico',
      'Etapa 3: Enviar Asistente Elöre (Gemini), recopilar información del negocio',
      'Etapa 4-7: Según ruta asignada (Emprende/Crece/Impulsa) ejecutar etapas específicas',
      'Egreso: Invitar a comunidad de egresados, solicitar testimonio y NPS'
    ],
    kpi: 'Completados / mes, Ingreso por cliente ($800-$3,300+)',
    tools: 'CRM, Asistente Elöre (Gemini), WhatsApp, Google Meet',
    version: '1.0',
    createdAt: new Date().toISOString()
  },
  {
    id: 'sop-004',
    code: 'SOP-004',
    title: 'Sesión Estratégica Elöre',
    objective: 'Presentar los resultados del diagnóstico, definir ruta de acción y acordar los siguientes pasos con el emprendedor.',
    area: 'Operaciones',
    responsable: 'Consultor asignado',
    inputs: 'Diagnóstico completado, estrategia construida',
    outputs: 'Minuta de sesión, acuerdos, ruta definida, siguiente etapa contratada (opcional)',
    steps: [
      'Revisar diagnóstico y estrategia antes de la sesión',
      'Presentar hallazgos: nivel de madurez, fortalezas, riesgos',
      'Revisar convocatorias compatibles y viabilidad',
      'Definir ruta de acción para los próximos 30 días',
      'Presentar opción de proyecto técnico ($2,500) si aplica',
      'Acordar siguientes pasos y registrar en CRM',
      'Enviar resumen ejecutivo por WhatsApp'
    ],
    kpi: 'Sesiones realizadas / mes, Tasa de conversión a proyecto técnico',
    tools: 'CRM, Google Meet, WhatsApp, Diagnóstico Elöre',
    version: '1.0',
    createdAt: new Date().toISOString()
  }
];

export function SOPsProvider({ children }) {
  const [sops, setSops] = useState([]);

  useEffect(() => {
    db.seed(COLLECTION, seedSOPs);
    setSops(db.findAll(COLLECTION));
  }, []);

  const addSOP = useCallback((sop) => {
    const count = db.findAll(COLLECTION).length;
    const newSOP = {
      ...sop,
      code: `SOP-${String(count + 1).padStart(3, '0')}`,
      version: '1.0',
      createdAt: new Date().toISOString()
    };
    db.insert(COLLECTION, newSOP);
    setSops(db.findAll(COLLECTION));
  }, []);

  const updateSOP = useCallback((id, updates) => {
    db.update(COLLECTION, id, updates);
    setSops(db.findAll(COLLECTION));
  }, []);

  const deleteSOP = useCallback((id) => {
    db.delete(COLLECTION, id);
    setSops(db.findAll(COLLECTION));
  }, []);

  return (
    <SOPsContext.Provider value={{ sops, addSOP, updateSOP, deleteSOP }}>
      {children}
    </SOPsContext.Provider>
  );
}
