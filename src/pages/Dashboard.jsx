import { Users, TrendingUp, Activity, CheckCircle, DollarSign, Target, Clock, ArrowUpRight } from 'lucide-react';
import { useCRM } from '../context/CRMContext';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

export default function Dashboard() {
  const { clients } = useCRM();
  const navigate = useNavigate();

  const countRoute = (route) => clients.filter(c => c.route === route).length;
  const activeClients = clients.filter(c => c.stage > 0 && c.stage < 98);
  const completedClients = clients.filter(c => c.stage >= 98);
  const prospects = clients.filter(c => c.stage === 0);

  const totalRevenue = clients.reduce((acc, c) => {
    let revenue = 0;
    if (c.stage >= 2) revenue += 800;
    if (c.stage >= 6) revenue += 2500;
    return acc + revenue;
  }, 0);
  const conversionRate = clients.length > 0
    ? Math.round((activeClients.length / clients.length) * 100)
    : 0;
  const avgStage = activeClients.length > 0
    ? Math.round(activeClients.reduce((acc, c) => acc + c.stage, 0) / activeClients.length)
    : 0;

  const stats = [
    { 
      label: "Expedientes Activos", 
      value: activeClients.length, 
      icon: <Users size={24} />,
      sub: `${prospects.length} prospectos pendientes`,
      color: '#2d7dd2'
    },
    { 
      label: "En Ruta Emprende", 
      value: countRoute('EMPRENDE'), 
      icon: <TrendingUp size={24} />,
      sub: 'Validación y estructura',
      color: '#3b82f6'
    },
    { 
      label: "En Ruta Crece", 
      value: countRoute('CRECE'), 
      icon: <Activity size={24} />,
      sub: 'Sistematización y crecimiento',
      color: '#8b5cf6'
    },
    { 
      label: "En Ruta Impulsa", 
      value: countRoute('IMPULSA'), 
      icon: <CheckCircle size={24} />,
      sub: 'Fondos y escalamiento',
      color: '#22c55e'
    },
    { 
      label: "Tasa de Conversión", 
      value: `${conversionRate}%`, 
      icon: <Target size={24} />,
      sub: `${completedClients.length} egresados del método`,
      color: '#f59e0b'
    },
    { 
      label: "Ingresos Estimados", 
      value: `$${(totalRevenue / 1000).toFixed(1)}k`, 
      icon: <DollarSign size={24} />,
      sub: `$800 diagnóstico + $2,500 proyecto técnico`,
      color: '#10b981'
    },
    { 
      label: "Etapa Promedio", 
      value: avgStage, 
      icon: <Clock size={24} />,
      sub: 'De 7 etapas del Método Elöre®',
      color: '#ec4899'
    },
    { 
      label: "Comunidad Elöre", 
      value: completedClients.length, 
      icon: <ArrowUpRight size={24} />,
      sub: 'Egresados del método',
      color: '#14b8a6'
    },
  ];

  const routeMaxStages = { EMPRENDE: 6, CRECE: 7, IMPULSA: 7 };

  return (
    <div className="dashboard animate-fade-in">
      <header className="page-header">
        <div>
          <h1 className="page-title">Bienvenida, Mar</h1>
          <p className="page-subtitle">Elöre Operating System — Panel de Control Operativo</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => navigate('/pipeline')}>
            Ver Pipeline
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/diagnostic')}>
            Nuevo Expediente (IA)
          </button>
        </div>
      </header>

      <div className="dashboard-kpis">
        {stats.map((stat, i) => (
          <div key={i} className="kpi-card">
            <div className="kpi-icon" style={{ background: `${stat.color}15`, color: stat.color }}>
              {stat.icon}
            </div>
            <div className="kpi-content">
              <h3 className="kpi-value">{stat.value}</h3>
              <p className="kpi-label">{stat.label}</p>
              <span className="kpi-sub">{stat.sub}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <h2 className="section-title">Últimos Expedientes</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Cliente / Empresa</th>
                <th>Ruta</th>
                <th>Etapa</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {clients.length === 0 ? (
                <tr>
                  <td colSpan="4" className="empty-cell">No hay expedientes. Crea tu primer diagnóstico.</td>
                </tr>
              ) : (
                clients.slice(0, 5).map(client => (
                  <tr key={client.id}>
                    <td>
                      <strong>{client.name}</strong>
                      <br />
                      <span className="text-muted">{client.business}</span>
                    </td>
                    <td>
                      <span className={`badge badge-${(client.route || 'emprende').toLowerCase()}`}>
                        {client.route || 'Sin ruta'}
                      </span>
                    </td>
                    <td>
                      {client.stage >= 98 ? '✅ Egresado' : 
                       client.stage === 0 ? '📥 Prospecto' :
                       (() => {
                         const max = routeMaxStages[client.route] || 6;
                         return client.stage > max ? '✅ Completado' : `Etapa ${client.stage}/${max}`;
                       })()}
                    </td>
                    <td>
                      <button 
                        className="btn-link" 
                        onClick={() => navigate('/clients')}
                      >
                        Ver
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h2 className="section-title">Distribución por Ruta</h2>
          <div className="route-distribution-compact">
            {[
              { route: 'EMPRENDE', count: countRoute('EMPRENDE'), color: '#3b82f6', label: 'Emprende' },
              { route: 'CRECE', count: countRoute('CRECE'), color: '#8b5cf6', label: 'Crece' },
              { route: 'IMPULSA', count: countRoute('IMPULSA'), color: '#22c55e', label: 'Impulsa' },
            ].map(r => {
              const total = clients.length || 1;
              const pct = Math.round((r.count / total) * 100);
              return (
                <div key={r.route} className="route-row">
                  <div className="route-row-header">
                    <span className={`badge badge-${r.route.toLowerCase()}`}>{r.label}</span>
                    <span className="route-count">{r.count} clientes ({pct}%)</span>
                  </div>
                  <div className="route-bar-track">
                    <div className="route-bar-fill" style={{ width: `${pct}%`, background: r.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card full-width">
          <h2 className="section-title">Métricas Rápidas</h2>
          <div className="quick-metrics">
            <div className="metric-item">
              <span className="metric-label">Prospectos en embudo</span>
              <span className="metric-value">{prospects.length}</span>
            </div>
            <div className="metric-item">
              <span className="metric-label">Diagnósticos pagados ($800)</span>
              <span className="metric-value">
                {clients.filter(c => c.stage >= 2).length}
              </span>
            </div>
            <div className="metric-item">
              <span className="metric-label">Proyectos Técnicos ($2,500)</span>
              <span className="metric-value">
                {clients.filter(c => c.stage >= 6).length}
              </span>
            </div>
            <div className="metric-item">
              <span className="metric-label">En etapa avanzada (+50%)</span>
              <span className="metric-value">
                {clients.filter(c => {
                  const max = routeMaxStages[c.route] || 6;
                  return c.stage > Math.floor(max / 2) && c.stage <= max;
                }).length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
