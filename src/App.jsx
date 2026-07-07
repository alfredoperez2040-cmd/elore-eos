import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Pipeline from './pages/Pipeline';
import DiagnosticForm from './pages/DiagnosticForm';
import Clients from './pages/Clients';
import DataImport from './pages/DataImport';
import Analytics from './pages/Analytics';
import SOPs from './pages/SOPs';
import './App.css';

function App() {
  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/pipeline" element={<Pipeline />} />
          <Route path="/diagnostic" element={<DiagnosticForm />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/import" element={<DataImport />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/sops" element={<SOPs />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
