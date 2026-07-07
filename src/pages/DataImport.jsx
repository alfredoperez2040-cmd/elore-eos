import { useState, useRef } from 'react';
import { Upload, FileText, Link, Image, CheckCircle2, AlertCircle, Download, Database, MessageCircle, File as FileIcon } from 'lucide-react';
import { useCRM } from '../context/CRMContext';
import { parseWhatsAppText, processImage, validateClientData, findDuplicates, exportToCSV } from '../lib/dataImport';
import './DataImport.css';

export default function DataImport() {
  const { clients, addClient } = useCRM();
  const [activeTab, setActiveTab] = useState('whatsapp');
  const [whatsappText, setWhatsappText] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [pdfName, setPdfName] = useState(null);
  const [loading, setLoading] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [duplicates, setDuplicates] = useState([]);
  const fileInputRef = useRef(null);
  const pdfInputRef = useRef(null);

  const countBySource = (source) => clients.filter(c => c.fuente === source || (!c.fuente && source === 'manual')).length;

  const handleWhatsAppImport = async () => {
    if (!whatsappText.trim()) return;
    setLoading(true);
    try {
      const parsedData = await parseWhatsAppText(whatsappText);
      if (parsedData) {
        const validated = validateClientData(parsedData);
        const foundDuplicates = findDuplicates(validated, clients);
        setDuplicates(foundDuplicates);
        setImportResult(validated);
      }
    } catch (error) {
      console.error('Error importando de WhatsApp:', error);
    }
    setLoading(false);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        setImagePreview(URL.createObjectURL(file));
        setLoading(true);
        try {
          const parsedData = await processImage(reader.result);
          if (parsedData) {
            const validated = validateClientData(parsedData);
            const foundDuplicates = findDuplicates(validated, clients);
            setDuplicates(foundDuplicates);
            setImportResult(validated);
          }
        } catch (error) {
          console.error('Error procesando imagen:', error);
        }
        setLoading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePDFUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setPdfName(file.name);
      // Por ahora, notificar que el PDF se registró
      setImportResult({
        nombre: file.name.replace('.pdf', '').substring(0, 30),
        descripcion: 'Documento PDF recibido — procesamiento pendiente',
        ventas: '',
        reto: '',
        telefono: '',
        email: '',
        fuente: 'pdf',
        fechaContacto: new Date().toISOString()
      });
      setDuplicates([]);
    }
  };

  const handleSaveClient = async () => {
    if (!importResult) return;
    setLoading(true);
    try {
      await addClient({
        name: importResult.nombre,
        business: importResult.descripcion?.substring(0, 30) + '...' || 'Sin descripción',
        route: 'EMPRENDE',
        madurez: 'Pendiente',
        fortaleza: '',
        riesgo: '',
        recomendacion: '',
        telefono: importResult.telefono || '',
        email: importResult.email || '',
        fuente: importResult.fuente || 'whatsapp',
        fechaContacto: importResult.fechaContacto || new Date().toISOString()
      });
      setImportResult(null);
      setWhatsappText('');
      setImagePreview(null);
      setPdfName(null);
    } catch (error) {
      console.error('Error guardando cliente:', error);
    }
    setLoading(false);
  };

  const handleExportCSV = () => {
    const csv = exportToCSV(clients);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `elore-clientes-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="data-import-page animate-fade-in">
      <header className="page-header">
        <div>
          <h1 className="page-title">Centro de Datos</h1>
          <p className="page-subtitle">Concentra aquí todos tus prospectos: WhatsApp, imágenes, PDFs y Meta Business</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={handleExportCSV}>
            <Download size={18} /> Exportar CSV
          </button>
          <button className="btn btn-primary" onClick={() => window.open('/diagnostic', '_self')}>
            <Database size={18} /> Ir a CRM
          </button>
        </div>
      </header>

      {/* Resumen de fuentes */}
      <div className="import-summary">
        <div className="summary-card">
          <MessageCircle size={18} style={{ color: '#25D366' }} />
          <span className="summary-count">{countBySource('whatsapp')}</span>
          <span className="summary-label">WhatsApp</span>
        </div>
        <div className="summary-card">
          <Image size={18} style={{ color: '#8b5cf6' }} />
          <span className="summary-count">{countBySource('imagen')}</span>
          <span className="summary-label">Imágenes</span>
        </div>
        <div className="summary-card">
          <FileIcon size={18} style={{ color: '#ec4899' }} />
          <span className="summary-count">{countBySource('pdf')}</span>
          <span className="summary-label">PDFs</span>
        </div>
        <div className="summary-card">
          <Link size={18} style={{ color: '#1877F2' }} />
          <span className="summary-count">{countBySource('meta')}</span>
          <span className="summary-label">Meta Business</span>
        </div>
        <div className="summary-card">
          <FileText size={18} style={{ color: '#f59e0b' }} />
          <span className="summary-count">{countBySource('manual')}</span>
          <span className="summary-label">Manuales</span>
        </div>
        <div className="summary-card total">
          <Database size={18} />
          <span className="summary-count">{clients.length}</span>
          <span className="summary-label">Total en CRM</span>
        </div>
      </div>

      <div className="import-grid">
        <div className="card">
          <div className="tabs">
            <button 
              className={`tab-btn ${activeTab === 'whatsapp' ? 'active' : ''}`}
              onClick={() => setActiveTab('whatsapp')}
            >
              <MessageCircle size={18} /> WhatsApp
            </button>
            <button 
              className={`tab-btn ${activeTab === 'image' ? 'active' : ''}`}
              onClick={() => setActiveTab('image')}
            >
              <Image size={18} /> Imagen
            </button>
            <button 
              className={`tab-btn ${activeTab === 'pdf' ? 'active' : ''}`}
              onClick={() => setActiveTab('pdf')}
            >
              <FileIcon size={18} /> PDF
            </button>
            <button 
              className={`tab-btn ${activeTab === 'meta' ? 'active' : ''}`}
              onClick={() => setActiveTab('meta')}
            >
              <Link size={18} /> Meta
            </button>
          </div>

          {activeTab === 'whatsapp' && (
            <div className="tab-content">
              <h3 className="section-title">Importar desde WhatsApp</h3>
              <p className="text-muted mb-4">Pega el texto completo del cliente. La IA extraerá los datos automáticamente.</p>
              <div className="input-group">
                <textarea 
                  className="input-field"
                  rows="6"
                  placeholder="Ej. Hola Elöre, soy Ana, vendo joyería desde hace 1 año pero estoy estancada porque yo hago todo y las ventas no pasan de $15,000..."
                  value={whatsappText}
                  onChange={(e) => setWhatsappText(e.target.value)}
                />
              </div>
              <button 
                className="btn btn-primary mt-4"
                onClick={handleWhatsAppImport}
                disabled={loading || !whatsappText.trim()}
              >
                {loading ? 'Procesando...' : <><Upload size={18} /> Extraer con IA</>}
              </button>
            </div>
          )}

          {activeTab === 'image' && (
            <div className="tab-content">
              <h3 className="section-title">Importar desde Imagen</h3>
              <p className="text-muted mb-4">Sube una captura de pantalla de WhatsApp, documento o conversación.</p>
              <div className="upload-area" onClick={() => fileInputRef.current.click()}>
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  style={{display: 'none'}} 
                />
                {imagePreview ? (
                  <div className="image-preview-container">
                    <img src={imagePreview} alt="Preview" className="image-preview" />
                    <p className="text-sm mt-2">Imagen cargada. Clic para cambiar.</p>
                  </div>
                ) : (
                  <div className="upload-placeholder">
                    <Upload size={32} className="text-muted mb-2" />
                    <p>Clic para subir captura de pantalla</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'pdf' && (
            <div className="tab-content">
              <h3 className="section-title">Importar desde PDF</h3>
              <p className="text-muted mb-4">Sube documentos PDF con información de prospectos o clientes.</p>
              <div className="upload-area" onClick={() => pdfInputRef.current.click()}>
                <input 
                  type="file" 
                  ref={pdfInputRef}
                  onChange={handlePDFUpload} 
                  accept=".pdf" 
                  style={{display: 'none'}} 
                />
                {pdfName ? (
                  <div className="image-preview-container">
                    <FileIcon size={40} style={{ color: '#ec4899', marginBottom: '0.5rem' }} />
                    <p className="text-sm">{pdfName}</p>
                    <p className="text-sm mt-2">PDF recibido. Clic para cambiar.</p>
                  </div>
                ) : (
                  <div className="upload-placeholder">
                    <Upload size={32} className="text-muted mb-2" />
                    <p>Clic para subir PDF</p>
                    <p className="text-sm text-muted mt-2">El procesamiento de texto de PDF estará disponible próximamente.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'meta' && (
            <div className="tab-content">
              <h3 className="section-title">Importar desde Meta Business</h3>
              <p className="text-muted mb-4">Conecta tu página de Facebook para importar leads automáticamente.</p>
              <div className="input-group">
                <label className="input-label">Access Token</label>
                <input type="password" className="input-field" placeholder="Token de acceso de Meta" />
              </div>
              <div className="input-group">
                <label className="input-label">Page ID</label>
                <input type="text" className="input-field" placeholder="ID de la página de Facebook" />
              </div>
              <button className="btn btn-primary mt-4" disabled>
                <Link size={18} /> Conectar (Próximamente)
              </button>
            </div>
          )}
        </div>

        {importResult && (
          <div className="card result-card">
            <div className="result-header">
              <CheckCircle2 size={24} style={{ color: '#10b981' }} />
              <h3>Datos Extraídos</h3>
              <span className="badge" style={{ background: 'rgba(45,125,210,0.15)', color: '#5b9bd5', marginLeft: 'auto' }}>
                {importResult.fuente || 'whatsapp'}
              </span>
            </div>
            
            <div className="extracted-data">
              <div className="data-row">
                <span className="data-label">Nombre:</span>
                <span className="data-value">{importResult.nombre || '—'}</span>
              </div>
              <div className="data-row">
                <span className="data-label">Negocio:</span>
                <span className="data-value">{importResult.descripcion || '—'}</span>
              </div>
              <div className="data-row">
                <span className="data-label">Ventas:</span>
                <span className="data-value">{importResult.ventas || '—'}</span>
              </div>
              <div className="data-row">
                <span className="data-label">Reto:</span>
                <span className="data-value">{importResult.reto || '—'}</span>
              </div>
              {importResult.telefono && (
                <div className="data-row">
                  <span className="data-label">Teléfono:</span>
                  <span className="data-value">{importResult.telefono}</span>
                </div>
              )}
              {importResult.email && (
                <div className="data-row">
                  <span className="data-label">Email:</span>
                  <span className="data-value">{importResult.email}</span>
                </div>
              )}
            </div>

            {duplicates.length > 0 && (
              <div className="duplicates-warning">
                <AlertCircle size={18} style={{ color: '#f59e0b' }} />
                <p>Posibles duplicados encontrados: {duplicates.length}</p>
              </div>
            )}

            <div className="result-actions">
              <button className="btn btn-primary" onClick={handleSaveClient} disabled={loading}>
                {loading ? 'Guardando...' : 'Guardar en CRM'}
              </button>
              <button className="btn btn-secondary" onClick={() => setImportResult(null)}>
                Descartar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
