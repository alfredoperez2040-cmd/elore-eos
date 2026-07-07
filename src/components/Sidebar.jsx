import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, ClipboardList, Settings, Database, BarChart3, GitBranch, FileText } from 'lucide-react';
import './Sidebar.css';

export default function Sidebar() {
  return (
    <aside className="sidebar glass">
      <div className="sidebar-header">
        <div className="logo-mark">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="36" height="36" rx="10" fill="url(#logo-gradient)" />
            <path d="M10 26V10h6.5a5.5 5.5 0 013.15 10.01L23 26h-4.5l-3.5-5.5H13V26h-3zm3-8h3a3 3 0 100-6h-3v6z" fill="#fff" />
            <defs>
              <linearGradient id="logo-gradient" x1="0" y1="0" x2="36" y2="36">
                <stop offset="0%" stop-color="#1e3a5f" />
                <stop offset="50%" stop-color="#0d1b2a" />
                <stop offset="100%" stop-color="#1b2838" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div className="logo-text-group">
          <h2 className="logo-text">ELÖRE</h2>
          <span className="logo-sub">Operating System</span>
        </div>
      </div>
      
      <nav className="sidebar-nav">
        <p className="nav-label">MÓDULOS EOS</p>
        <NavLink to="/" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>
        
        <NavLink to="/pipeline" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <GitBranch size={20} />
          <span>Pipeline</span>
        </NavLink>
        
        <NavLink to="/diagnostic" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <ClipboardList size={20} />
          <span>Diagnóstico IA</span>
        </NavLink>

        <NavLink to="/clients" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <Users size={20} />
          <span>Expedientes</span>
        </NavLink>

        <NavLink to="/analytics" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <BarChart3 size={20} />
          <span>Analytics</span>
        </NavLink>

        <div className="nav-divider"></div>
        <p className="nav-label">OPERACIONES</p>

        <NavLink to="/sops" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <FileText size={20} />
          <span>SOPs</span>
        </NavLink>

        <NavLink to="/import" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <Database size={20} />
          <span>Embudo de Datos</span>
        </NavLink>
        
        <div className="nav-divider"></div>
        <p className="nav-label">SISTEMA</p>
        
        <a href="#" className="nav-link">
          <Settings size={20} />
          <span>Configuración</span>
        </a>
      </nav>
      
      <div className="sidebar-footer">
        <div className="user-profile">
          <div className="avatar">MJ</div>
          <div className="user-info">
            <p className="user-name">Mar Jaimes</p>
            <p className="user-role">Director de Operaciones</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
