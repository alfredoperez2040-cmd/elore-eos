import { useState, useRef } from 'react';
import { Sparkles, ArrowRight, CheckCircle2, MessageCircle, FileText, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { analyzeDiagnostic, extractFromWhatsApp } from '../lib/gemini';
import { useCRM } from '../context/CRMContext';
import './DiagnosticForm.css';

export default function DiagnosticForm() {
  const { addClient } = useCRM();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  const [activeTab, setActiveTab] = useState('magic'); // 'magic' or 'manual'
  
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    ventas: '',
    reto: ''
  });
  
  const [magicData, setMagicData] = useState({
    text: '',
    imageBase64: null,
    imagePreview: null
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  // Manual Analysis
  const handleManualSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const analysis = await analyzeDiagnostic(formData);
    setResult(analysis);
    setLoading(false);
  };

  // Magic WhatsApp Extraction
  const handleMagicSubmit = async () => {
    if (!magicData.text && !magicData.imageBase64) return;
    
    setLoading(true);
    const extraction = await extractFromWhatsApp(magicData.text, magicData.imageBase64);
    
    // Auto-fill the form
    setFormData(extraction.formData);
    // Auto-set the analysis result
    setResult(extraction.analysis);
    
    // Switch to manual tab to show the filled form
    setActiveTab('manual');
    setLoading(false);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMagicData({
          ...magicData,
          imageBase64: reader.result,
          imagePreview: URL.createObjectURL(file)
        });
      };
      reader.readAsDataURL(file);
    }
  };

   const handleCreateExpediente = async () => {
     await addClient({
       name: formData.nombre,
       business: formData.descripcion.substring(0, 30) + '...',
       route: result.ruta,
       madurez: result.madurez,
       fortaleza: result.fortalezaPrincipal,
       riesgo: result.riesgoPrincipal,
       recomendacion: result.recomendacion,
       diagnosticLink: result.diagnosticLink || ''
     });
     navigate('/clients');
   };

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  return (
    <div className="diagnostic-page animate-fade-in">
      <header className="page-header">
        <div>
          <h1 className="page-title">Carga de Prospectos</h1>
          <p className="page-subtitle">Asistente Elöre - Extracción IA y Diagnóstico</p>
        </div>
      </header>

      <div className="diagnostic-grid">
        <div className="form-container">
          {/* Tabs */}
          <div className="tabs">
            <button 
              className={`tab-btn ${activeTab === 'magic' ? 'active' : ''}`}
              onClick={() => setActiveTab('magic')}
            >
              <MessageCircle size={18} /> Carga Mágica (WhatsApp)
            </button>
            <button 
              className={`tab-btn ${activeTab === 'manual' ? 'active' : ''}`}
              onClick={() => setActiveTab('manual')}
            >
              <FileText size={18} /> Formulario Estructurado
            </button>
          </div>

          {activeTab === 'magic' ? (
            <div className="card animate-fade-in">
              <h2 className="section-title">Pegar datos de WhatsApp</h2>
              <p className="text-muted mb-4" style={{fontSize: '0.875rem'}}>
                Copia y pega el chisme del cliente o sube una captura de pantalla. La Inteligencia Artificial extraerá los datos, llenará el formulario y definirá la ruta.
              </p>
              
              <div className="input-group">
                <textarea 
                  className="input-field" 
                  rows="6" 
                  placeholder="Ej. Hola Elöre, fíjate que soy Ana, vendo joyería desde hace 1 año pero estoy estancada porque yo hago todo y las ventas no pasan de $15,000..."
                  value={magicData.text}
                  onChange={(e) => setMagicData({...magicData, text: e.target.value})}
                ></textarea>
              </div>

              <div className="upload-area" onClick={() => fileInputRef.current.click()}>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  style={{display: 'none'}} 
                />
                {magicData.imagePreview ? (
                  <div className="image-preview-container">
                    <img src={magicData.imagePreview} alt="WhatsApp Preview" className="image-preview" />
                    <p className="text-sm mt-2">Imagen cargada. Clic para cambiar.</p>
                  </div>
                ) : (
                  <div className="upload-placeholder">
                    <Upload size={32} className="text-muted mb-2" />
                    <p>Clic para subir Captura de Pantalla o Imagen</p>
                  </div>
                )}
              </div>

              <button 
                className="btn btn-primary submit-btn mt-4" 
                onClick={handleMagicSubmit}
                disabled={loading || (!magicData.text && !magicData.imageBase64)}
              >
                {loading ? <span>Extrayendo con IA...</span> : <><Sparkles size={18} /><span>Extraer y Clasificar Mágicamente</span></>}
              </button>
            </div>
          ) : (
            <div className="card animate-fade-in">
              <h2 className="section-title">Datos del Proyecto</h2>
              <form onSubmit={handleManualSubmit} className="diagnostic-form">
                <div className="input-group">
                  <label className="input-label">Nombre del Emprendedor / Empresa</label>
                  <input 
                    type="text" 
                    name="nombre"
                    className="input-field" 
                    placeholder="Ej. Ana García" 
                    required
                    value={formData.nombre}
                    onChange={handleChange}
                  />
                </div>
                
                <div className="input-group">
                  <label className="input-label">Descripción del negocio</label>
                  <textarea 
                    name="descripcion"
                    className="input-field" 
                    rows="3" 
                    placeholder="¿Qué haces y a quién le vendes?"
                    required
                    value={formData.descripcion}
                    onChange={handleChange}
                  ></textarea>
                </div>
                
                <div className="input-group">
                  <label className="input-label">Ventas mensuales promedio (MXN)</label>
                  <select 
                    name="ventas" 
                    className="input-field" 
                    required
                    value={formData.ventas}
                    onChange={handleChange}
                  >
                    <option value="">Selecciona un rango</option>
                    <option value="Aún no vendo">Aún no vendo / Idea</option>
                    <option value="Menos de 10,000">Menos de $10,000</option>
                    <option value="De 10,000 a 50,000">De $10,000 a $50,000</option>
                    <option value="De 50,000 a 100,000">De $50,000 a $100,000</option>
                    <option value="Más de 100,000">Más de $100,000</option>
                  </select>
                </div>
                
              <div className="input-group">
                <label className="input-label">Principal reto actual</label>
                <textarea 
                  name="reto"
                  className="input-field" 
                  rows="2" 
                  placeholder="¿Qué te impide crecer hoy?"
                  required
                  value={formData.reto}
                  onChange={handleChange}
                ></textarea>
              </div>
              
              <div className="input-group">
                <label className="input-label">Enlace del Asistente Elöre (Gemini)</label>
                <input 
                  type="url" 
                  name="diagnosticLink"
                  className="input-field" 
                  placeholder="https://gemini.google.com/gem/..."
                  value={formData.diagnosticLink || ''}
                  onChange={handleChange}
                />
                <p className="text-muted" style={{fontSize: '0.75rem', marginTop: '0.25rem'}}>
                  Pega el enlace de la conversación con el Asistente Elöre
                </p>
              </div>
              
              <button type="submit" className="btn btn-secondary submit-btn" disabled={loading}>
                {loading ? <span>Analizando...</span> : <span>Solo Reclasificar Ruta Manual</span>}
              </button>
              </form>
            </div>
          )}
        </div>

        {result && (
          <div className="card result-card animate-fade-in">
            <div className="result-header">
              <CheckCircle2 className="text-green-400" size={32} />
              <h2 className="result-title">Diagnóstico IA</h2>
            </div>
            
            <div className="result-content">
              <div className="result-item">
                <span className="result-label">Ruta Asignada:</span>
                <span className={`badge badge-${result.ruta.toLowerCase()}`}>{result.ruta}</span>
              </div>
              
              <div className="result-item">
                <span className="result-label">Nivel de Madurez:</span>
                <strong className="text-white">{result.madurez}</strong>
              </div>
              
              <div className="result-box mt-4">
                <p className="result-label">Fortaleza Principal:</p>
                <p className="result-text">{result.fortalezaPrincipal}</p>
              </div>
              
              <div className="result-box">
                <p className="result-label">Riesgo Principal:</p>
                <p className="result-text">{result.riesgoPrincipal}</p>
              </div>
              
              <div className="result-box ai-recommendation">
                <p className="result-label"><Sparkles size={14} className="inline mr-1" />Recomendación Elöre:</p>
                <p className="result-text">{result.recomendacion}</p>
              </div>
            </div>
            
            <button className="btn btn-primary w-full mt-6" onClick={handleCreateExpediente}>
              Crear Expediente (Aprobar) <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
