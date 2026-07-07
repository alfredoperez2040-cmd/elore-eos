import { Users, DollarSign, Clock, Target, Download } from 'lucide-react';
import { useCRM } from '../context/CRMContext';
import { exportToCSV } from '../lib/dataImport';
import './Analytics.css';

export default function Analytics() {
  const { clients } = useCRM();

  // Calcular métricas
  const totalClients = clients.length;
  const routeCounts = {
    EMPRENDE: clients.filter(c => c.route === 'EMPRENDE').length,
    CRECE: clients.filter(c => c.route === 'CRECE').length,
    IMPULSA: clients.filter(c => c.route === 'IMPULSA').length
  };

  // Calcular tasa de conversión (clientes en etapas avanzadas)
  const advancedClients = clients.filter(c => c.stage > 3).length;
  const conversionRate = totalClients > 0 ? Math.round((advancedClients / totalClients) * 100) : 0;

  // Calcular ingresos estimados (Método Elöre)
  const estimatedRevenue = {
    EMPRENDE: clients.filter(c => c.route === 'EMPRENDE' && c.stage >= 2).length * 800 + clients.filter(c => c.route === 'EMPRENDE' && c.stage >= 6).length * 2500,
    CRECE: clients.filter(c => c.route === 'CRECE' && c.stage >= 2).length * 800 + clients.filter(c => c.route === 'CRECE' && c.stage >= 6).length * 2500,
    IMPULSA: clients.filter(c => c.route === 'IMPULSA' && c.stage >= 2).length * 800 + clients.filter(c => c.route === 'IMPULSA' && c.stage >= 6).length * 2500
  };

  const handleExport = () => {
    const csv = exportToCSV(clients);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `elore-analytics-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="analytics-page animate-fade-in">
      <header className="page-header">
        <div>
          <h1 className="page-title">Analytics & KPIs</h1>
          <p className="page-subtitle">Métricas del Método Elöre</p>
        </div>
        <button className="btn btn-secondary" onClick={handleExport}>
          <Download size={18} /> Exportar Reporte
        </button>
      </header>

      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-icon-wrapper"><Users size={24} className="text-blue-500" /></div>
          <div className="stat-content">
            <h3 className="stat-value">{totalClients}</h3>
            <p className="stat-label">Total Expedientes</p>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon-wrapper"><Target size={24} className="text-green-500" /></div>
          <div className="stat-content">
            <h3 className="stat-value">{conversionRate}%</h3>
            <p className="stat-label">Tasa de Conversión</p>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon-wrapper"><DollarSign size={24} className="text-purple-500" /></div>
          <div className="stat-content">
            <h3 className="stat-value">${(Object.values(estimatedRevenue).reduce((a, b) => a + b, 0) / 1000).toFixed(0)}k</h3>
            <p className="stat-label">Ingresos Estimados</p>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon-wrapper"><Clock size={24} className="text-yellow-500" /></div>
          <div className="stat-content">
            <h3 className="stat-value">{Math.round(clients.reduce((acc, c) => acc + c.stage, 0) / totalClients || 0)}</h3>
            <p className="stat-label">Etapas Promedio</p>
          </div>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="card">
          <h2 className="section-title">📊 Distribución por Rutas</h2>
          <div className="route-distribution">
            {Object.entries(routeCounts).map(([route, count]) => (
              <div key={route} className="route-bar">
                <div className="route-bar-header">
                  <span className={`badge badge-${route.toLowerCase()}`}>{route}</span>
                  <span>{count} clientes</span>
                </div>
                <div className="bar-container">
                  <div 
                    className={`bar-fill bar-${route.toLowerCase()}`}
                    style={{ width: `${totalClients > 0 ? (count / totalClients) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="section-title">💰 Ingresos por Ruta</h2>
          <div className="revenue-breakdown">
            {Object.entries(estimatedRevenue).map(([route, amount]) => (
              <div key={route} className="revenue-item">
                <span className={`badge badge-${route.toLowerCase()}`}>{route}</span>
                <span className="revenue-amount">${amount.toLocaleString()} MXN</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">📈 Progreso por Etapas</h2>
        <div className="progress-table">
          <table className="data-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Ruta</th>
                <th>Etapa</th>
                <th>Progreso</th>
              </tr>
            </thead>
            <tbody>
              {clients.slice(0, 10).map(client => {
                const routeMaxStages = { EMPRENDE: 6, CRECE: 7, IMPULSA: 7 };
                const total = routeMaxStages[client.route] || 6;
                const progress = Math.min(((client.stage - 1) / total) * 100, 100);
                
                return (
                  <tr key={client.id}>
                    <td><strong>{client.name}</strong></td>
                    <td><span className={`badge badge-${(client.route || 'EMPRENDE').toLowerCase()}`}>{client.route}</span></td>
                    <td>{client.stage >= 98 ? '✅ Egresado' : client.stage > total ? '✅ Completado' : `Etapa ${client.stage}/${total}`}</td>
                    <td>
                      <div className="mini-progress">
                        <div className="mini-bar-fill" style={{ width: `${progress}%` }}></div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}