import { useState, useEffect } from 'react';
import { User, ChevronRight, CheckCircle2, Clock, Trash2, Pencil, Save, X, Flag } from 'lucide-react';
import { useCRM } from '../context/CRMContext';
import './Clients.css';

// ——————————————————————————————————————————
// Método Elöre® — Etapas por Ruta
// ——————————————————————————————————————————
const routeStages = {
  EMPRENDE: [
    { title: "Bienvenida a la Comunidad Elöre", desc: "Acceso a comunidad exclusiva. Convocatorias, networking, eventos, herramientas y casos de éxito." },
    { title: "Diagnóstico Estratégico ($800)", desc: "Análisis de madurez empresarial. Identificación de fortalezas, áreas de oportunidad y ruta de convocatorias. Plan de acción 30 días. Se toma a cuenta de la siguiente etapa." },
    { title: "Levantamiento de Información", desc: "El cliente responde el Asistente Elöre (Gemini). Recopilación ordenada de información del negocio." },
    { title: "Validación del Modelo de Negocio", desc: "¿El negocio tiene propuesta de valor clara? ¿Hay clientes dispuestos a pagar? Validación del concepto." },
    { title: "Investigación de Mercado", desc: "Análisis de competencia, segmento de cliente y posicionamiento inicial en el mercado." },
    { title: "Lanzamiento", desc: "Estrategia de salida al mercado, canales de venta y primeras acciones comerciales." },
  ],
  CRECE: [
    { title: "Bienvenida a la Comunidad Elöre", desc: "Acceso a comunidad exclusiva. Convocatorias, networking, eventos, herramientas y casos de éxito." },
    { title: "Diagnóstico Estratégico ($800)", desc: "Análisis de madurez empresarial. Identificación de fortalezas, áreas de oportunidad y ruta de convocatorias. Plan de acción 30 días." },
    { title: "Levantamiento de Información", desc: "El cliente responde el Asistente Elöre (Gemini). Recopilación ordenada de información del negocio." },
    { title: "Mentorías", desc: "Acompañamiento personalizado para resolver los retos específicos del negocio en crecimiento." },
    { title: "Operaciones", desc: "Sistematización de procesos internos, definición de SOPs y estructura organizacional escalable." },
    { title: "Marketing", desc: "Estrategia de atracción de clientes, canales digitales y automatizaciones de marketing." },
    { title: "Consultoría Avanzada", desc: "Seguimiento continuo, optimización y expansión del negocio con métricas claras." },
  ],
  IMPULSA: [
    { title: "Bienvenida a la Comunidad Elöre", desc: "Acceso a comunidad exclusiva. Convocatorias, networking, eventos, herramientas y casos de éxito." },
    { title: "Diagnóstico Estratégico ($800)", desc: "Análisis de madurez empresarial. Evaluación de viabilidad para acceder a fondos de gobierno y programas." },
    { title: "Levantamiento de Información", desc: "El cliente responde el Asistente Elöre (Gemini). Recopilación detallada de información del negocio." },
    { title: "Armado del Proyecto Técnico ($2,500)", desc: "Desarrollo del proyecto: justificación, impacto, viabilidad, documentación técnica y alineación a la convocatoria." },
    { title: "Postulación a Convocatorias", desc: "Guía en el proceso de captura y envío. Seguimiento hasta la entrega del expediente completo." },
    { title: "Implementación del Recurso", desc: "Si es aprobado: planeación de actividades, cronograma y organización de evidencia del proyecto." },
    { title: "Seguimiento y Comprobación", desc: "Acompañamiento para comprobar el recurso ante la dependencia de gobierno y cerrar el ciclo." },
  ],
};

const routeNotes = {
  EMPRENDE: "Modelo de negocio. Ideal para ideas o negocios muy tempranos que necesitan validación, investigación y lanzamiento.",
  CRECE: "Crecimiento. Para negocios que ya operan y necesitan mentorías, operaciones, marketing y consultoría para escalar.",
  IMPULSA: "Fondos de gobierno. Para empresas consolidadas que buscan acceder a convocatorias, proyectos técnicos y fondos públicos.",
};

// Editable field component
function EditableField({ label, value, name, onSave, type = 'text' }) {
  const [editing, setEditing] = useState(false);
  const [localValue, setLocalValue] = useState(value);

  const handleSave = () => {
    onSave(name, localValue);
    setEditing(false);
  };
  const handleCancel = () => {
    setLocalValue(value);
    setEditing(false);
  };

  return (
    <div className="editable-field-wrapper">
      <span className="field-label">{label}</span>
      {editing ? (
        <div className="edit-row">
          {type === 'textarea' ? (
            <textarea className="input-field edit-input" rows="3" value={localValue} onChange={e => setLocalValue(e.target.value)} autoFocus />
          ) : (
            <input className="input-field edit-input" type="text" value={localValue} onChange={e => setLocalValue(e.target.value)} autoFocus />
          )}
          <button className="icon-btn save-btn" title="Guardar" onClick={handleSave}><Save size={16} /></button>
          <button className="icon-btn cancel-btn" title="Cancelar" onClick={handleCancel}><X size={16} /></button>
        </div>
      ) : (
        <div className="field-display">
          <span className="field-value">{value || <em style={{color:'#6b7280'}}>Sin datos</em>}</span>
          <button className="icon-btn edit-btn" title="Editar" onClick={() => { setLocalValue(value); setEditing(true); }}>
            <Pencil size={14} />
          </button>
        </div>
      )}
    </div>
  );
}


export default function Clients() {
  const { clients, updateClient, updateClientStage, deleteClient } = useCRM();
  const [activeClient, setActiveClient] = useState(null);

  // Keep activeClient in sync with context changes
  useEffect(() => {
    if (activeClient) {
      const updated = clients.find(c => c.id === activeClient.id);
      if (updated) setActiveClient(updated);
      else setActiveClient(null);
    }
  }, [clients]);

  const stages = activeClient ? (routeStages[activeClient.route] || routeStages.EMPRENDE) : [];
  const totalStages = stages.length;
  const isFinished = activeClient && activeClient.stage > totalStages;

  const handleSaveField = (fieldName, value) => {
    updateClient(activeClient.id, { [fieldName]: value });
  };

  const handleAdvance = () => {
    if (!activeClient || isFinished) return;
    updateClientStage(activeClient.id, activeClient.stage + 1);
  };

  const handleGoBack = () => {
    if (!activeClient || activeClient.stage <= 1) return;
    updateClientStage(activeClient.id, activeClient.stage - 1);
  };

  const handleRouteChange = (newRoute) => {
    updateClient(activeClient.id, { route: newRoute, stage: 1 });
  };

  return (
    <div className="clients-page animate-fade-in">
      <header className="page-header">
        <div>
          <h1 className="page-title">Expedientes (CRM)</h1>
          <p className="page-subtitle">Haz clic en cualquier campo para editarlo. Avanza las etapas con el botón azul.</p>
        </div>
      </header>

      <div className="clients-grid">
        {/* Left column: client list */}
        <div className="clients-list card">
          <h2 className="section-title">Base de Datos ({clients.length})</h2>
          <div className="list-container">
            {clients.length === 0 ? (
              <p className="text-muted p-4 text-center">No hay expedientes. Ve a Diagnóstico IA para agregar uno.</p>
            ) : (
              clients.map(client => (
                <div
                  key={client.id}
                  className={`client-item ${activeClient?.id === client.id ? 'active' : ''}`}
                  onClick={() => setActiveClient(client)}
                >
                  <div className="client-info">
                    <div className="client-avatar"><User size={18} /></div>
                    <div>
                      <h4 className="client-name">{client.name}</h4>
                      <p className="client-business">{client.business}</p>
                    </div>
                  </div>
                  <div className="client-meta">
                    <span className={`badge badge-${(client.route || 'EMPRENDE').toLowerCase()}`}>{client.route}</span>
                    <span className="client-stage">
                      {client.stage > (routeStages[client.route]?.length || 6) ? '✅ Completado' : client.stage === 0 ? '📥 Prospecto' : `Paso ${client.stage}`}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right column: detail / editor */}
        {activeClient ? (
          <div className="client-details card animate-fade-in">

            {/* Header */}
            <div className="details-header">
              <div className="details-title-row">
                <h2 style={{ flex: 1 }}>{activeClient.name}</h2>
                <button
                  className="btn btn-secondary delete-btn"
                  onClick={() => { deleteClient(activeClient.id); setActiveClient(null); }}
                >
                  <Trash2 size={16} /> Eliminar
                </button>
              </div>

              {/* Route selector */}
              <div className="route-selector">
                <span className="field-label">Ruta asignada:</span>
                <div className="route-buttons">
                  {['EMPRENDE', 'CRECE', 'IMPULSA'].map(r => (
                    <button
                      key={r}
                      className={`route-btn ${activeClient.route === r ? 'active-route' : ''} route-${r.toLowerCase()}`}
                      onClick={() => handleRouteChange(r)}
                    >
                      {r}
                    </button>
                  ))}
                  </div>
                  <p className="text-muted" style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                    {routeNotes[activeClient.route] || ''}
                  </p>
                </div>
              </div>

            {/* Editable fields */}
            <div className="editable-fields-section">
              <h3 className="section-title">📋 Información del Cliente (editable)</h3>

              <EditableField
                label="Nombre"
                name="name"
                value={activeClient.name}
                onSave={handleSaveField}
              />
              <EditableField
                label="Descripción del negocio"
                name="business"
                value={activeClient.business}
                onSave={handleSaveField}
                type="textarea"
              />
              <EditableField
                label="Fortaleza principal"
                name="fortaleza"
                value={activeClient.fortaleza}
                onSave={handleSaveField}
                type="textarea"
              />
              <EditableField
                label="Riesgo principal"
                name="riesgo"
                value={activeClient.riesgo}
                onSave={handleSaveField}
                type="textarea"
              />
              <EditableField
                label="Recomendación Elöre"
                name="recomendacion"
                value={activeClient.recomendacion}
                onSave={handleSaveField}
                type="textarea"
              />
              <EditableField
                label="Teléfono"
                name="telefono"
                value={activeClient.telefono}
                onSave={handleSaveField}
              />
              <EditableField
                label="Email"
                name="email"
                value={activeClient.email}
                onSave={handleSaveField}
              />
              <EditableField
                label="Enlace Asistente Elöre"
                name="diagnosticLink"
                value={activeClient.diagnosticLink}
                onSave={handleSaveField}
              />
            </div>

            {/* Timeline */}
            <div className="timeline-container">
              <h3 className="section-title">📈 Ruta {activeClient.route} — Progreso</h3>

              {isFinished ? (
                <div className="finished-banner">
                  <Flag size={28} />
                  <div>
                    <h4>¡Ruta {activeClient.route} Completada!</h4>
                    <p>El emprendedor ha terminado todas las etapas. Listo para comunidad de egresados y nuevos servicios.</p>
                    <button className="btn btn-secondary mt-2" onClick={handleGoBack} style={{marginTop: '0.75rem'}}>
                      ← Regresar a etapa anterior
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Progress bar */}
                  <div className="progress-bar-wrapper">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${Math.min(((activeClient.stage - 1) / totalStages) * 100, 100)}%` }}
                    />
                  </div>
                  <p className="progress-label">Etapa {activeClient.stage} de {totalStages}: <strong>{stages[activeClient.stage - 1]?.title}</strong></p>

                  <div className="timeline">
                    {stages.map((stage, index) => {
                      const stageNum = index + 1;
                      const isCompleted = stageNum < activeClient.stage;
                      const isCurrent = stageNum === activeClient.stage;
                      const isPending = stageNum > activeClient.stage;

                      return (
                        <div
                          key={index}
                          className={`timeline-item ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''} ${isPending ? 'pending' : ''}`}
                        >
                          <div className="timeline-marker">
                            {isCompleted
                              ? <CheckCircle2 size={20} />
                              : isCurrent
                              ? <Clock size={20} />
                              : <div className="circle-marker" />
                            }
                          </div>
                          <div className="timeline-content">
                            <h4>{stageNum}. {stage.title}</h4>
                            <p>{stage.desc}</p>
                            {isCurrent && (
                              <div className="stage-actions">
                                <button className="btn btn-primary btn-sm mt-2" onClick={handleAdvance}>
                                  {stageNum === totalStages
                                    ? <>Finalizar Ruta <Flag size={14} /></>
                                    : <>Siguiente: {stages[index + 1]?.title} <ChevronRight size={14} /></>
                                  }
                                </button>
                                {activeClient.stage > 1 && (
                                  <button className="btn btn-secondary btn-sm mt-2" onClick={handleGoBack}>
                                    ← Regresar
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="client-details card empty-state">
            <User size={48} style={{ opacity: 0.3 }} />
            <h3 style={{ marginTop: '1rem' }}>Selecciona un expediente</h3>
            <p className="text-muted">Podrás editar todos sus datos y avanzar las etapas del Método Elöre.</p>
          </div>
        )}
      </div>
    </div>
  );
}
