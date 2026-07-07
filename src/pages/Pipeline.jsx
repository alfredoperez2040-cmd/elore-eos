import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GitBranch, Plus, User, Sparkles, FileText } from 'lucide-react';
import { useCRM } from '../context/CRMContext';
import './Pipeline.css';

const routeStageNames = {
  EMPRENDE: ['Bienvenida', 'Diagnóstico', 'Levantamiento', 'Validación', 'Investigación', 'Lanzamiento'],
  CRECE: ['Bienvenida', 'Diagnóstico', 'Levantamiento', 'Mentorías', 'Operaciones', 'Marketing', 'Consultoría'],
  IMPULSA: ['Bienvenida', 'Diagnóstico', 'Levantamiento', 'Proyecto Técnico', 'Postulación', 'Implementación', 'Seguimiento'],
};

const columnConfig = [
  {
    id: 'prospecto',
    title: 'Prospectos',
    icon: <User size={14} />,
    color: '#8896a6',
    filter: (c) => c.stage === 0
  },
  {
    id: 'diag-base',
    title: 'Diagnóstico Base',
    icon: <Sparkles size={14} />,
    color: '#2d7dd2',
    filter: (c) => c.stage >= 1 && c.stage <= 3
  },
  {
    id: 'emprende',
    title: 'Emprende',
    icon: <GitBranch size={14} />,
    color: '#3b82f6',
    filter: (c) => c.route === 'EMPRENDE' && c.stage >= 4
  },
  {
    id: 'crece',
    title: 'Crece',
    icon: <GitBranch size={14} />,
    color: '#8b5cf6',
    filter: (c) => c.route === 'CRECE' && c.stage >= 4
  },
  {
    id: 'impulsa',
    title: 'Impulsa',
    icon: <FileText size={14} />,
    color: '#22c55e',
    filter: (c) => c.route === 'IMPULSA' && c.stage >= 4
  },
  {
    id: 'comunidad',
    title: '🎓 Egresados',
    icon: <User size={14} />,
    color: '#10b981',
    filter: (c) => c.stage >= 98
  }
];

export default function Pipeline() {
  const { clients, addClient } = useCRM();
  const navigate = useNavigate();
  const [prospectText, setProspectText] = useState('');

  const handleQuickAdd = async () => {
    if (!prospectText.trim()) return;
    await addClient({
      name: prospectText.split('\n')[0].substring(0, 40),
      business: 'Prospecto nuevo',
      route: '',
      stage: 0,
      madurez: 'Pendiente'
    });
    setProspectText('');
  };

  const handleCardClick = (client) => {
    if (client.stage === 0) {
      navigate('/diagnostic', { state: { clientId: client.id } });
    } else {
      navigate('/clients');
    }
  };

  return (
    <div className="pipeline-page animate-fade-in">
      <header className="page-header">
        <div>
          <h1 className="page-title">Pipeline Operativo</h1>
          <p className="page-subtitle">Customer Journey — Elöre Operating System</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/diagnostic')}>
          <Sparkles size={18} /> Nuevo Diagnóstico
        </button>
      </header>

      <div className="pipeline-board">
        {columnConfig.map(col => {
          const items = clients.filter(col.filter);
          const isProspecto = col.id === 'prospecto';

          return (
            <div key={col.id} className="pipeline-column">
              <div className="pipeline-column-header">
                <span className="pipeline-column-title" style={{ color: col.color }}>
                  {col.icon}
                  {col.title}
                </span>
                <span className="pipeline-column-count">{items.length}</span>
              </div>
              <div className="pipeline-column-body">
                {items.map(client => (
                  <div
                    key={client.id}
                    className="pipeline-card"
                    onClick={() => handleCardClick(client)}
                  >
                    <div className="pipeline-card-name">{client.name}</div>
                    <div className="pipeline-card-business">{client.business}</div>
                    <div className="pipeline-card-footer">
                      <span className={`badge badge-${(client.route || 'emprende').toLowerCase()}`}>
                        {client.route || 'Sin ruta'}
                      </span>
                      <span className="pipeline-card-stage">
                        {client.stage >= 98 ? '✅ Egresado' : 
                         client.stage === 0 ? '📥 Prospecto' :
                         client.stage <= 3 ? `Etapa ${client.stage}/3 (Base)` :
                         (() => {
                           const names = routeStageNames[client.route] || [];
                           return names[client.stage - 1] || `Etapa ${client.stage}`;
                         })()}
                      </span>
                    </div>
                  </div>
                ))}

                {isProspecto && (
                  <div className="pipeline-prospect-form">
                    <textarea
                      placeholder="Pega texto rápido de WhatsApp..."
                      value={prospectText}
                      onChange={e => setProspectText(e.target.value)}
                    />
                    <button
                      className="btn btn-primary"
                      onClick={handleQuickAdd}
                      disabled={!prospectText.trim()}
                    >
                      <Plus size={14} /> Agregar Prospecto
                    </button>
                  </div>
                )}

                {items.length === 0 && (
                  <div className="pipeline-empty">
                    {isProspecto ? 'Agrega tu primer prospecto' : 'No hay clientes'}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
