import { useState } from 'react';
import { FileText, Plus, Search, X, Calendar, User, BookOpen, Layers } from 'lucide-react';
import { useSOPs } from '../context/SOPsContext';
import './SOPs.css';

const areaOptions = ['Operaciones', 'Diagnóstico', 'Ventas', 'Administración', 'Calidad', 'Tecnología'];

export default function SOPs() {
  const { sops, addSOP, updateSOP, deleteSOP } = useSOPs();
  const [search, setSearch] = useState('');
  const [selectedSOP, setSelectedSOP] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    objective: '',
    area: 'Operaciones',
    responsable: '',
    inputs: '',
    outputs: '',
    steps: [''],
    kpi: '',
    tools: ''
  });

  const filtered = sops.filter(s =>
    s.title.toLowerCase().includes(search.toLowerCase()) ||
    s.code.toLowerCase().includes(search.toLowerCase()) ||
    s.area.toLowerCase().includes(search.toLowerCase())
  );

  const handleOpenDetail = (sop) => {
    setSelectedSOP(sop);
    setShowForm(false);
  };

  const handleNewSOP = () => {
    setSelectedSOP(null);
    setForm({
      title: '',
      objective: '',
      area: 'Operaciones',
      responsable: '',
      inputs: '',
      outputs: '',
      steps: [''],
      kpi: '',
      tools: ''
    });
    setShowForm(true);
  };

  const handleEditSOP = (sop) => {
    setForm({
      title: sop.title,
      objective: sop.objective,
      area: sop.area,
      responsable: sop.responsable,
      inputs: sop.inputs,
      outputs: sop.outputs,
      steps: sop.steps || [''],
      kpi: sop.kpi,
      tools: sop.tools
    });
    setSelectedSOP(sop);
    setShowForm(true);
  };

  const handleStepChange = (index, value) => {
    const newSteps = [...form.steps];
    newSteps[index] = value;
    if (index === newSteps.length - 1 && value.trim()) {
      newSteps.push('');
    }
    setForm({ ...form, steps: newSteps });
  };

  const handleRemoveStep = (index) => {
    if (form.steps.length <= 1) return;
    const newSteps = form.steps.filter((_, i) => i !== index);
    setForm({ ...form, steps: newSteps });
  };

  const handleSave = () => {
    const cleanSteps = form.steps.filter(s => s.trim());
    const sopData = { ...form, steps: cleanSteps };

    if (selectedSOP?.id && !showForm) {
      updateSOP(selectedSOP.id, sopData);
    } else if (selectedSOP?.id) {
      updateSOP(selectedSOP.id, sopData);
    } else {
      addSOP(sopData);
    }

    setShowForm(false);
    setSelectedSOP(null);
  };

  const handleDelete = (id) => {
    if (window.confirm('¿Eliminar este SOP?')) {
      deleteSOP(id);
      setSelectedSOP(null);
    }
  };

  return (
    <div className="sops-page animate-fade-in">
      <header className="page-header">
        <div>
          <h1 className="page-title">SOPs</h1>
          <p className="page-subtitle">Procedimientos Operativos Estandarizados — Elöre Method</p>
        </div>
        <div className="sops-header-actions">
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
            <input
              className="sops-search"
              placeholder="Buscar SOP..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: '2.25rem' }}
            />
          </div>
          <button className="btn btn-primary" onClick={handleNewSOP}>
            <Plus size={18} /> Nuevo SOP
          </button>
        </div>
      </header>

      <div className="sops-grid">
        {filtered.length === 0 ? (
          <div className="sop-empty">
            <FileText size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <h3>No hay SOPs todavía</h3>
            <p className="text-muted">Crea tu primer procedimiento operativo estandarizado.</p>
          </div>
        ) : (
          filtered.map(sop => (
            <div key={sop.id} className="sop-card" onClick={() => handleOpenDetail(sop)}>
              <div className="sop-card-header">
                <span className="sop-code">{sop.code}</span>
                <span className="sop-area">{sop.area}</span>
              </div>
              <h3 className="sop-card-title">{sop.title}</h3>
              <p className="sop-card-objective">{sop.objective}</p>
              <div className="sop-card-meta">
                <span><User size={12} /> {sop.responsable}</span>
                <span><Calendar size={12} /> v{sop.version}</span>
                <span><BookOpen size={12} /> {(sop.steps || []).length} pasos</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Detail Modal */}
      {selectedSOP && !showForm && (
        <div className="sop-modal-overlay" onClick={() => setSelectedSOP(null)}>
          <div className="sop-modal" onClick={e => e.stopPropagation()}>
            <div className="sop-modal-header">
              <div className="sop-modal-header-left">
                <span className="sop-code">{selectedSOP.code}</span>
                <h2 className="sop-modal-title">{selectedSOP.title}</h2>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <button className="btn btn-secondary btn-sm" onClick={() => handleEditSOP(selectedSOP)}>
                  Editar
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => handleDelete(selectedSOP.id)} style={{ color: '#ef4444' }}>
                  <X size={14} />
                </button>
                <button className="btn-close-modal" onClick={() => setSelectedSOP(null)}>
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="sop-modal-body">
              <div className="sop-detail-section">
                <h4>Objetivo</h4>
                <p>{selectedSOP.objective}</p>
              </div>

              <div className="sop-detail-grid">
                <div className="sop-detail-item">
                  <span className="sop-detail-item-label">Responsable</span>
                  <span className="sop-detail-item-value">{selectedSOP.responsable}</span>
                </div>
                <div className="sop-detail-item">
                  <span className="sop-detail-item-label">Área</span>
                  <span className="sop-detail-item-value">{selectedSOP.area}</span>
                </div>
                <div className="sop-detail-item">
                  <span className="sop-detail-item-label">Entradas</span>
                  <span className="sop-detail-item-value">{selectedSOP.inputs}</span>
                </div>
                <div className="sop-detail-item">
                  <span className="sop-detail-item-label">Salidas</span>
                  <span className="sop-detail-item-value">{selectedSOP.outputs}</span>
                </div>
                <div className="sop-detail-item">
                  <span className="sop-detail-item-label">KPI</span>
                  <span className="sop-detail-item-value">{selectedSOP.kpi}</span>
                </div>
                <div className="sop-detail-item">
                  <span className="sop-detail-item-label">Herramientas</span>
                  <span className="sop-detail-item-value">{selectedSOP.tools}</span>
                </div>
              </div>

              <div className="sop-detail-section" style={{ marginTop: '1.5rem' }}>
                <h4><Layers size={14} style={{ marginRight: '0.375rem' }} /> Procedimiento</h4>
                <ol className="sop-steps-list">
                  {(selectedSOP.steps || []).map((step, i) => (
                    <li key={i} className="sop-step-item">
                      <span className="sop-step-number">{i + 1}</span>
                      <span className="sop-step-text">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New/Edit Form Modal */}
      {showForm && (
        <div className="sop-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="sop-modal" onClick={e => e.stopPropagation()}>
            <div className="sop-modal-header">
              <div className="sop-modal-header-left">
                <span className="sop-code">{selectedSOP?.code || 'NUEVO'}</span>
                <h2 className="sop-modal-title">{selectedSOP ? 'Editar SOP' : 'Nuevo SOP'}</h2>
              </div>
              <button className="btn-close-modal" onClick={() => { setShowForm(false); setSelectedSOP(null); }}>
                <X size={20} />
              </button>
            </div>

            <div className="sop-modal-body">
              <div className="sop-form">
                <div className="input-group">
                  <label className="input-label">Título del SOP</label>
                  <input className="input-field" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Ej. Alta de un Nuevo Cliente" />
                </div>

                <div className="sop-form-row">
                  <div className="input-group">
                    <label className="input-label">Área</label>
                    <select className="input-field" value={form.area} onChange={e => setForm({...form, area: e.target.value})}>
                      {areaOptions.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Responsable</label>
                    <input className="input-field" value={form.responsable} onChange={e => setForm({...form, responsable: e.target.value})} placeholder="Consultor asignado" />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">Objetivo</label>
                  <textarea className="input-field" rows="2" value={form.objective} onChange={e => setForm({...form, objective: e.target.value})} placeholder="¿Para qué existe este procedimiento?" />
                </div>

                <div className="sop-form-row">
                  <div className="input-group">
                    <label className="input-label">Entradas</label>
                    <input className="input-field" value={form.inputs} onChange={e => setForm({...form, inputs: e.target.value})} placeholder="Qué recibe" />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Salidas</label>
                    <input className="input-field" value={form.outputs} onChange={e => setForm({...form, outputs: e.target.value})} placeholder="Qué entrega" />
                  </div>
                </div>

                <div className="sop-form-row">
                  <div className="input-group">
                    <label className="input-label">KPI</label>
                    <input className="input-field" value={form.kpi} onChange={e => setForm({...form, kpi: e.target.value})} placeholder="¿Cómo se mide?" />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Herramientas</label>
                    <input className="input-field" value={form.tools} onChange={e => setForm({...form, tools: e.target.value})} placeholder="CRM, WhatsApp, etc." />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">Pasos del Procedimiento</label>
                  {form.steps.map((step, i) => (
                    <div key={i} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.375rem', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', minWidth: '20px' }}>{i + 1}.</span>
                      <input
                        className="input-field"
                        style={{ flex: 1 }}
                        value={step}
                        onChange={e => handleStepChange(i, e.target.value)}
                        placeholder={i === form.steps.length - 1 ? 'Agrega un paso...' : `Paso ${i + 1}`}
                      />
                      {form.steps.length > 1 && (
                        <button className="icon-btn" onClick={() => handleRemoveStep(i)} style={{ color: '#ef4444' }}>
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="form-actions">
                  <button className="btn btn-secondary" onClick={() => { setShowForm(false); setSelectedSOP(null); }}>
                    Cancelar
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={handleSave}
                    disabled={!form.title || !form.objective}
                  >
                    <FileText size={16} /> {selectedSOP ? 'Actualizar SOP' : 'Crear SOP'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
