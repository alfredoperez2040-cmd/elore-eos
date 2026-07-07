# Configuración del CRM Elöre Operating System

## 🔧 Configuración Inicial

### 1. Variables de Entorno
Renombra `.env.example` a `.env` y configura tus credenciales:

```bash
cp .env.example .env
```

Edita `.env` con tus credenciales reales:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=AIzaSy...tu_api_key
VITE_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu-proyecto
VITE_FIREBASE_STORAGE_BUCKET=tu-proyecto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef

# Gemini API Key
VITE_GEMINI_API_KEY=AIzaSy...tu_gemini_key

# Meta Business API (opcional)
VITE_META_ACCESS_TOKEN=tu_token
VITE_META_PAGE_ID=tu_page_id
```

### 2. Configuración de Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuevo proyecto o usa uno existente
3. Habilita Firestore Database:
   - En modo de prueba (para desarrollo)
   - Reglas: `allow read, write: if true;` (temporal)
4. Habilita Authentication (opcional):
   - Email/Password
   - Google Sign-in

### 3. Configuración de Gemini

1. Ve a [Google AI Studio](https://aistudio.google.com/)
2. Crea una API Key
3. Asegúrate de que el modelo `gemini-1.5-flash` esté disponible

## 📦 Instalación

```bash
npm install
```

## 🚀 Ejecución

```bash
npm run dev
```

## 📱 Uso del CRM

### Flujo de Trabajo

1. **Dashboard** (`/`) - Vista general de expedientes
2. **Diagnóstico IA** (`/diagnostic`) - Formulario con IA
3. **Embudo de Datos** (`/import`) - Importar desde WhatsApp/Meta
4. **Expedientes** (`/clients`) - Gestión de clientes

### Importar desde WhatsApp

1. Copia el texto del cliente
2. Pégalo en el formulario "Carga Mágica"
3. La IA extraerá automáticamente:
   - Nombre
   - Descripción del negocio
   - Ventas
   - Reto principal
4. Se mostrará la clasificación de ruta
5. Guarda como expediente

### Importar desde Imagen

1. Sube una captura de pantalla
2. La IA hará OCR y extraerá los datos
3. Revisa y guarda el expediente

## 🔄 Próximas Implementaciones

- [ ] Clasificación automática de rutas
- [ ] Notificaciones push
- [ ] Dashboard de KPIs
- [ ] Integración Meta Business API
- [ ] Procesamiento de PDFs

## 📞 Soporte

Para soporte o dudas, contacta a Mar Jaimes - Director de Operaciones de Elöre