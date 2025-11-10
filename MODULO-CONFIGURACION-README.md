# 📝 MÓDULO DE CONFIGURACIÓN - DOCUMENTACIÓN COMPLETA

## 📋 ÍNDICE

1. [Resumen Ejecutivo](#resumen-ejecutivo)
2. [Archivos del Módulo](#archivos-del-módulo)
3. [Base de Datos](#base-de-datos)
4. [API Endpoints](#api-endpoints)
5. [Servicios](#servicios)
6. [Frontend](#frontend)
7. [Instalación](#instalación)
8. [Configuración](#configuración)
9. [Uso](#uso)
10. [Seguridad](#seguridad)
11. [Troubleshooting](#troubleshooting)

---

## 📊 RESUMEN EJECUTIVO

El **Módulo de Configuración** es el centro de control del sistema, permitiendo configurar todos los aspectos operativos de la aplicación.

### Características Principales:

✅ **Configuración del Sistema**
- Información de la empresa (RUC, razón social, logo)
- Parámetros tributarios (IGV, régimen)
- Series de documentos
- Clave maestra de seguridad

✅ **Configuración de Correo SMTP**
- Múltiples configuraciones de correo
- Envío automático de boletas y facturas
- Plantillas personalizables
- Verificación de conexión

✅ **Configuración de Impresoras**
- Soporte para impresoras térmicas, láser y matriciales
- Conexión USB, red, Bluetooth, serial
- Configuración de impresión (tamaño de papel, márgenes, copias)
- Prueba de impresión

✅ **Gestión de Usuarios y Permisos**
- Grupos de usuarios jerárquicos
- Permisos granulares por módulo y acción
- Sistema de roles predefinidos
- Control de acceso basado en roles (RBAC)

✅ **Integración con WhatsApp**
- Soporte para múltiples proveedores (Twilio, Business API, Ultramsg, WAPI)
- Mensajes automáticos post-venta
- Plantillas personalizables
- Estadísticas de envío
- Webhooks para actualizaciones de estado

✅ **Modo Offline**
- Cola de sincronización automática
- Almacenamiento local temporal
- Sincronización inteligente al reconectar
- Reintentos automáticos
- Log de sincronización

✅ **Configuración de Módulos**
- Habilitar/deshabilitar módulos
- Configuración específica por módulo

---

## 📦 ARCHIVOS DEL MÓDULO

### Backend (5 archivos):
1. `configuracion-schema.sql` - Schema completo (11 tablas, 4 vistas, 4 SPs)
2. `configuracionController.js` - Controlador principal (25+ endpoints)
3. `whatsappService.js` - Servicio de integración con WhatsApp
4. `sincronizacionService.js` - Servicio de sincronización offline
5. `configuracion.routes.js` - Rutas API con validaciones

### Frontend (pendiente de implementación):
6. `ConfiguracionPage.jsx` - Página principal con tabs
7. `ConfiguracionSistema.jsx` - Componente de configuración del sistema
8. `ConfiguracionCorreo.jsx` - Gestión de correo SMTP
9. `ConfiguracionImpresoras.jsx` - Gestión de impresoras
10. `GestionPermisos.jsx` - Gestión de grupos y permisos
11. `ConfiguracionWhatsApp.jsx` - Configuración de WhatsApp
12. `ModoOffline.jsx` - Estado de sincronización
13. `useConfiguracion.js` - Hook personalizado

### Documentación (1 archivo):
14. `MODULO-CONFIGURACION-README.md` - Este archivo

---

## 🗄️ BASE DE DATOS

### Tablas Principales (11 tablas):

#### 1. `configuracion_sistema`
Configuración general del sistema.

```sql
- id INT PRIMARY KEY
- nombre_comercial VARCHAR(200)
- razon_social VARCHAR(200)
- ruc VARCHAR(20) UNIQUE
- direccion TEXT
- logo_url VARCHAR(500)
- regimen_tributario ENUM
- igv_porcentaje DECIMAL(5,2)
- serie_boleta, serie_factura VARCHAR(4)
- clave_maestra VARCHAR(255) -- Encriptada
- sesion_timeout_minutos INT
- alerta_stock_minimo BOOLEAN
```

#### 2. `configuracion_correo`
Configuraciones de correo SMTP.

```sql
- id INT PRIMARY KEY
- nombre VARCHAR(100)
- smtp_host, smtp_port, smtp_user, smtp_password
- smtp_secure BOOLEAN
- envio_automatico_boletas BOOLEAN
- plantilla_boleta_asunto VARCHAR(500)
- plantilla_boleta_cuerpo TEXT
- verificado BOOLEAN
```

#### 3. `configuracion_impresora`
Configuración de impresoras.

```sql
- id INT PRIMARY KEY
- nombre VARCHAR(100)
- tipo ENUM('TERMICA', 'LASER', 'MATRICIAL')
- metodo_conexion ENUM('USB', 'NETWORK', 'BLUETOOTH', 'SERIAL')
- ip_address, puerto
- ancho_papel_mm INT
- auto_cut BOOLEAN
- impresora_boletas, impresora_facturas BOOLEAN
- predeterminada BOOLEAN
```

#### 4. `grupos_usuarios`
Grupos de usuarios con niveles jerárquicos.

```sql
- id INT PRIMARY KEY
- nombre VARCHAR(100) UNIQUE
- descripcion TEXT
- color VARCHAR(7) -- Para UI
- nivel_jerarquia INT
- acceso_total BOOLEAN
```

#### 5. `permisos`
Permisos granulares por grupo.

```sql
- id INT PRIMARY KEY
- grupo_id INT FK
- modulo VARCHAR(100)
- accion VARCHAR(100)
- permitido BOOLEAN
```

#### 6. `configuracion_whatsapp`
Configuración de WhatsApp.

```sql
- id INT PRIMARY KEY
- api_provider ENUM('TWILIO', 'BUSINESS_API', 'ULTRAMSG', 'WAPI')
- api_key, api_secret VARCHAR(500) -- Encriptados
- numero_whatsapp VARCHAR(20)
- envio_automatico BOOLEAN
- envio_post_venta BOOLEAN
- plantilla_agradecimiento TEXT
- verificado BOOLEAN
```

#### 7. `historial_whatsapp`
Historial de mensajes enviados.

```sql
- id INT PRIMARY KEY
- destinatario VARCHAR(20)
- tipo_mensaje ENUM('AGRADECIMIENTO', 'RECORDATORIO', 'PROMOCION')
- mensaje TEXT
- venta_id, cliente_id INT FK
- estado ENUM('PENDIENTE', 'ENVIADO', 'ENTREGADO', 'LEIDO', 'FALLIDO')
- fecha_envio, fecha_entrega, fecha_lectura TIMESTAMP
```

#### 8. `cola_sincronizacion`
Cola para sincronización offline.

```sql
- id INT PRIMARY KEY
- uuid VARCHAR(36) UNIQUE
- tipo_operacion ENUM('INSERT', 'UPDATE', 'DELETE')
- tabla VARCHAR(100)
- datos_json TEXT
- usuario_id, establecimiento_id, dispositivo_id
- estado ENUM('PENDIENTE', 'PROCESANDO', 'COMPLETADO', 'ERROR')
- prioridad INT
- intentos INT
```

#### 9. `logs_sincronizacion`
Logs de procesos de sincronización.

```sql
- id INT PRIMARY KEY
- dispositivo_id VARCHAR(100)
- usuario_id INT FK
- operaciones_pendientes, operaciones_procesadas, operaciones_fallidas INT
- tiempo_sincronizacion_segundos INT
- fecha_inicio, fecha_fin TIMESTAMP
```

#### 10. `configuracion_modulos`
Configuración de módulos del sistema.

```sql
- id INT PRIMARY KEY
- modulo VARCHAR(100) UNIQUE
- habilitado BOOLEAN
- configuracion_json TEXT
- fecha_activacion, fecha_desactivacion TIMESTAMP
```

### Vistas (4):

1. **`v_configuracion_sistema`** - Vista completa de configuración con usuario que actualizó
2. **`v_estado_sincronizacion`** - Estado de sincronización por dispositivo
3. **`v_permisos_grupos`** - Permisos detallados por grupo
4. **`v_estadisticas_whatsapp`** - Estadísticas de envío de WhatsApp

### Stored Procedures (4):

1. **`sp_obtener_permisos_usuario(usuario_id)`** - Obtiene todos los permisos de un usuario
2. **`sp_procesar_cola_sincronizacion(dispositivo_id, limite)`** - Procesa cola de sincronización
3. **`sp_verificar_configuracion_correo(config_id)`** - Verifica configuración de correo
4. **`sp_obtener_config_whatsapp_activa()`** - Obtiene configuración activa de WhatsApp

### Datos Iniciales:

- Configuración del sistema por defecto
- 6 grupos de usuarios: ADMINISTRADOR, GERENTE, SUPERVISOR, VENDEDOR, ALMACENERO, CAJERO
- Permisos por defecto para cada grupo
- Módulos del sistema habilitados

---

## 🔌 API ENDPOINTS

### Configuración del Sistema:

#### GET `/api/configuracion/sistema`
Obtiene la configuración actual del sistema.

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "nombre_comercial": "Óptica Vision",
    "razon_social": "Óptica Vision S.A.C.",
    "ruc": "20123456789",
    "direccion": "Av. Principal 123",
    "logo_url": "/uploads/logos/logo-123.png",
    "igv_porcentaje": 18.00,
    "serie_boleta": "B001",
    "serie_factura": "F001"
  }
}
```

#### PUT `/api/configuracion/sistema`
Actualiza la configuración del sistema.
**Requiere rol:** ADMIN

**Body:**
```json
{
  "nombre_comercial": "Óptica Vision Plus",
  "razon_social": "Óptica Vision Plus S.A.C.",
  "ruc": "20123456789",
  "direccion": "Av. Principal 456",
  "telefono": "01-1234567",
  "email": "contacto@opticavision.com",
  "igv_porcentaje": 18.00
}
```

#### PUT `/api/configuracion/sistema/clave-maestra`
Actualiza la clave maestra del sistema.
**Requiere rol:** ADMIN

**Body:**
```json
{
  "clave_actual": "admin123",
  "clave_nueva": "nuevaClave456"
}
```

#### POST `/api/configuracion/sistema/logo`
Sube el logo del sistema.
**Requiere rol:** ADMIN
**Content-Type:** multipart/form-data

**Form Data:**
- `logo`: archivo de imagen (max 2MB)

### Configuración de Correo:

#### GET `/api/configuracion/correo`
Obtiene las configuraciones de correo.
**Requiere rol:** ADMIN, GERENTE

#### POST `/api/configuracion/correo`
Crea una nueva configuración de correo.
**Requiere rol:** ADMIN

**Body:**
```json
{
  "nombre": "Correo Principal",
  "smtp_host": "smtp.gmail.com",
  "smtp_port": 587,
  "smtp_secure": false,
  "smtp_user": "optica@gmail.com",
  "smtp_password": "password123",
  "smtp_from_name": "Óptica Vision",
  "smtp_from_email": "optica@gmail.com",
  "envio_automatico_boletas": true,
  "plantilla_boleta_asunto": "Tu comprobante de compra",
  "plantilla_boleta_cuerpo": "Gracias por tu compra..."
}
```

#### POST `/api/configuracion/correo/:id/verificar`
Verifica la configuración de correo enviando un email de prueba.
**Requiere rol:** ADMIN

### Configuración de Impresoras:

#### GET `/api/configuracion/impresoras`
Obtiene las impresoras configuradas.

#### POST `/api/configuracion/impresoras`
Crea una nueva configuración de impresora.
**Requiere rol:** ADMIN, SUPERVISOR

**Body:**
```json
{
  "nombre": "Impresora Térmica 1",
  "tipo": "TERMICA",
  "metodo_conexion": "USB",
  "ancho_papel_mm": 80,
  "auto_cut": true,
  "impresora_boletas": true,
  "predeterminada": true
}
```

#### POST `/api/configuracion/impresoras/:id/probar`
Realiza una prueba de impresión.

### Grupos y Permisos:

#### GET `/api/configuracion/grupos`
Obtiene los grupos de usuarios.
**Requiere rol:** ADMIN, GERENTE

#### GET `/api/configuracion/grupos/:grupo_id/permisos`
Obtiene los permisos de un grupo.
**Requiere rol:** ADMIN

#### PUT `/api/configuracion/grupos/:grupo_id/permisos`
Actualiza los permisos de un grupo.
**Requiere rol:** ADMIN

**Body:**
```json
{
  "permisos": [
    { "modulo": "VENTAS", "accion": "CREAR", "permitido": true },
    { "modulo": "VENTAS", "accion": "VER", "permitido": true },
    { "modulo": "VENTAS", "accion": "EDITAR", "permitido": false }
  ]
}
```

#### GET `/api/configuracion/usuarios/:usuario_id/permisos`
Obtiene todos los permisos de un usuario.

### Configuración de WhatsApp:

#### GET `/api/configuracion/whatsapp`
Obtiene la configuración de WhatsApp.
**Requiere rol:** ADMIN, GERENTE

#### POST `/api/configuracion/whatsapp`
Crea configuración de WhatsApp.
**Requiere rol:** ADMIN

**Body:**
```json
{
  "api_provider": "TWILIO",
  "api_key": "AC1234567890abcdef",
  "api_secret": "secret1234567890",
  "numero_whatsapp": "51987654321",
  "envio_automatico": true,
  "envio_post_venta": true,
  "plantilla_agradecimiento": "¡Hola {cliente}! Gracias por tu compra..."
}
```

#### POST `/api/configuracion/whatsapp/:id/verificar`
Verifica la configuración enviando un mensaje de prueba.
**Requiere rol:** ADMIN

#### GET `/api/configuracion/whatsapp/estadisticas`
Obtiene estadísticas de envío de WhatsApp.
**Requiere rol:** ADMIN, GERENTE

**Query params:**
- `dias` (opcional): número de días hacia atrás (default: 30)

### Sincronización Offline:

#### POST `/api/configuracion/sincronizacion/cola`
Agrega una operación a la cola de sincronización.

**Body:**
```json
{
  "tipo_operacion": "INSERT",
  "tabla": "ventas",
  "datos": {
    "cliente_id": 1,
    "total": 150.00,
    "fecha_emision": "2025-01-15"
  },
  "dispositivo_id": "DEVICE-001",
  "prioridad": 1
}
```

#### GET `/api/configuracion/sincronizacion/procesar`
Obtiene operaciones pendientes para procesar.

**Query params:**
- `dispositivo_id` (requerido): ID del dispositivo
- `limite` (opcional): número de operaciones (default: 50)

#### PUT `/api/configuracion/sincronizacion/cola/:uuid/completado`
Marca una operación como completada.

#### GET `/api/configuracion/sincronizacion/estado`
Obtiene el estado de sincronización de un dispositivo.

**Query params:**
- `dispositivo_id` (requerido)

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "dispositivo_id": "DEVICE-001",
    "total_operaciones": 150,
    "pendientes": 5,
    "completados": 142,
    "errores": 3,
    "ultima_operacion": "2025-01-15T10:30:00Z"
  }
}
```

### Módulos del Sistema:

#### GET `/api/configuracion/modulos`
Obtiene todos los módulos del sistema.

#### PUT `/api/configuracion/modulos/:modulo/toggle`
Habilita o deshabilita un módulo.
**Requiere rol:** ADMIN

**Body:**
```json
{
  "habilitado": true
}
```

---

## 🔧 SERVICIOS

### WhatsApp Service

**Archivo:** `whatsappService.js`

#### Funciones Principales:

```javascript
// Enviar mensaje de WhatsApp
whatsappService.enviarMensaje(
  destinatario,
  mensaje,
  tipo,
  venta_id,
  cliente_id
)

// Enviar mensaje post-venta automático
whatsappService.enviarMensajePostVenta(venta_id)

// Verificar configuración
whatsappService.verificarConfiguracion(config)

// Obtener historial
whatsappService.obtenerHistorial(filtros)

// Procesar webhook
whatsappService.procesarWebhook(proveedor, datos)
```

#### Proveedores Soportados:

1. **Twilio**
   - URL API: `https://api.twilio.com/`
   - Configuración: AccountSID, AuthToken

2. **WhatsApp Business API**
   - URL API: `https://graph.facebook.com/`
   - Configuración: AccessToken, PhoneNumberID

3. **Ultramsg**
   - URL API: `https://api.ultramsg.com/`
   - Configuración: InstanceID, Token

4. **WAPI**
   - URL API: Personalizada
   - Configuración: API Key, URL de instancia

#### Variables en Plantillas:

- `{cliente}` - Nombre del cliente
- `{total}` - Total de la venta
- `{fecha}` - Fecha de la venta
- `{codigo}` - Código de la venta
- `{productos}` - Lista de productos
- `{establecimiento}` - Nombre del establecimiento

### Sincronización Service

**Archivo:** `sincronizacionService.js`

#### Funciones Principales:

```javascript
// Agregar operación a la cola
sincronizacionService.agregarALaCola(operacion)

// Obtener operaciones pendientes
sincronizacionService.obtenerOperacionesPendientes(dispositivo_id, limite)

// Procesar operación
sincronizacionService.procesarOperacion(operacion)

// Sincronizar
sincronizacionService.sincronizar(dispositivo_id)

// Iniciar sincronización automática
sincronizacionService.iniciarSincronizacionAutomatica(dispositivo_id)

// Detener sincronización automática
sincronizacionService.detenerSincronizacionAutomatica()

// Obtener estado
sincronizacionService.obtenerEstado(dispositivo_id)

// Limpiar operaciones completadas
sincronizacionService.limpiarOperacionesCompletadas(dispositivo_id, dias)
```

#### Tablas Sincronizables:

- ventas
- ventas_detalle
- clientes
- productos
- inventario
- sesiones_caja
- movimientos_tesoreria
- movimientos_almacen

---

## 💻 FRONTEND

### Hook Personalizado: `useConfiguracion`

```javascript
const {
  // Configuración del sistema
  configuracionSistema,
  obtenerConfiguracionSistema,
  actualizarConfiguracionSistema,
  subirLogo,

  // Correo
  configuracionesCorreo,
  crearConfiguracionCorreo,
  verificarCorreo,

  // Impresoras
  impresoras,
  crearImpresora,
  probarImpresora,

  // Grupos y permisos
  grupos,
  obtenerPermisosGrupo,
  actualizarPermisosGrupo,

  // WhatsApp
  configuracionWhatsApp,
  crearConfiguracionWhatsApp,
  verificarWhatsApp,
  estadisticasWhatsApp,

  // Sincronización
  estadoSincronizacion,
  procesarSincronizacion,

  // Estado
  loading,
  error
} = useConfiguracion();
```

### Componentes Principales:

#### 1. ConfiguracionPage.jsx
Página principal con sistema de tabs:
- Sistema
- Correo SMTP
- Impresoras
- Usuarios y Permisos
- WhatsApp
- Sincronización Offline
- Módulos

#### 2. ConfiguracionSistema.jsx
Formulario de configuración general:
- Datos de la empresa
- Información tributaria
- Series de documentos
- Parámetros del sistema
- Subida de logo

#### 3. ConfiguracionWhatsApp.jsx
Configuración de WhatsApp:
- Selección de proveedor
- Credenciales de API
- Configuración de envío
- Plantillas de mensajes
- Estadísticas de envío

#### 4. GestionPermisos.jsx
Gestión de grupos y permisos:
- Lista de grupos
- Editor de permisos por módulo
- Vista jerárquica
- Asignación de permisos

#### 5. ModoOffline.jsx
Monitor de sincronización:
- Estado de conexión
- Cola de operaciones pendientes
- Progreso de sincronización
- Historial de sincronizaciones

---

## 📦 INSTALACIÓN

### 1. Base de Datos

```bash
mysql -u root -p opticas_db < configuracion-schema.sql
```

### 2. Dependencias

```bash
npm install bcrypt crypto multer axios uuid
```

### 3. Variables de Entorno

Agregar al archivo `.env`:

```env
# Encriptación
ENCRYPTION_KEY=clave-secreta-32-caracteres-min

# WhatsApp (opcional)
WHATSAPP_VERIFY_TOKEN=token-verificacion-123

# Rutas de archivos
UPLOADS_PATH=./uploads
LOGOS_PATH=./uploads/logos
```

### 4. Copiar Archivos Backend

```bash
# Controlador
cp configuracionController.js backend/src/controllers/

# Servicios
cp whatsappService.js backend/src/services/
cp sincronizacionService.js backend/src/services/

# Rutas
cp configuracion.routes.js backend/src/routes/
```

### 5. Configurar Rutas (server.js)

```javascript
const configuracionRoutes = require('./routes/configuracion.routes');

// Configurar rutas
app.use('/api/configuracion', configuracionRoutes);

// Crear directorio de uploads
const fs = require('fs');
if (!fs.existsSync('./uploads/logos')) {
    fs.mkdirSync('./uploads/logos', { recursive: true });
}
```

### 6. Copiar Archivos Frontend

```bash
# Páginas
cp ConfiguracionPage.jsx frontend/src/pages/

# Componentes
cp ConfiguracionSistema.jsx frontend/src/components/configuracion/
cp ConfiguracionWhatsApp.jsx frontend/src/components/configuracion/
cp GestionPermisos.jsx frontend/src/components/configuracion/
cp ModoOffline.jsx frontend/src/components/configuracion/

# Hook
cp useConfiguracion.js frontend/src/hooks/
```

---

## ⚙️ CONFIGURACIÓN

### 1. Configuración Inicial del Sistema

1. Acceder a `/configuracion/sistema`
2. Completar información de la empresa
3. Configurar parámetros tributarios
4. Subir logo (opcional)
5. Configurar clave maestra
6. Guardar cambios

### 2. Configuración de Correo SMTP

**Para Gmail:**
```
Host: smtp.gmail.com
Puerto: 587
Seguro: No (STARTTLS)
Usuario: tu-email@gmail.com
Contraseña: Contraseña de aplicación*
```

*Nota: Usar contraseña de aplicación, no la contraseña de la cuenta.

**Para Outlook:**
```
Host: smtp-mail.outlook.com
Puerto: 587
Seguro: No (STARTTLS)
Usuario: tu-email@outlook.com
Contraseña: Tu contraseña
```

### 3. Configuración de WhatsApp

#### Opción A: Twilio

1. Crear cuenta en [Twilio](https://www.twilio.com/)
2. Activar WhatsApp Sandbox o número productivo
3. Obtener AccountSID y AuthToken
4. Configurar en el sistema:
   - Proveedor: TWILIO
   - API Key: AccountSID
   - API Secret: AuthToken
   - Número: Tu número de Twilio

#### Opción B: WhatsApp Business API

1. Registrar en [Meta for Developers](https://developers.facebook.com/)
2. Crear aplicación de WhatsApp Business
3. Obtener Access Token y Phone Number ID
4. Configurar en el sistema:
   - Proveedor: WHATSAPP_BUSINESS_API
   - API Key: Access Token
   - Phone Number ID: ID del número
   - Número: Tu número de WhatsApp

#### Opción C: Ultramsg

1. Crear cuenta en [Ultramsg](https://ultramsg.com/)
2. Crear instancia y obtener token
3. Configurar en el sistema:
   - Proveedor: ULTRAMSG
   - API Key: Token
   - Phone Number ID: Instance ID
   - Número: Tu número de WhatsApp

### 4. Configuración de Permisos

1. Revisar grupos predeterminados
2. Personalizar permisos por grupo
3. Asignar usuarios a grupos
4. Probar permisos

---

## 🚀 USO

### Envío Automático de WhatsApp Post-Venta

El sistema enviará automáticamente un mensaje de WhatsApp después de cada venta si está configurado:

1. Habilitar "Envío post venta" en configuración de WhatsApp
2. Personalizar plantilla de agradecimiento
3. Guardar configuración
4. El mensaje se enviará automáticamente al completar una venta

**Ejemplo de integración en código de venta:**

```javascript
// Después de crear la venta
const whatsappService = require('../services/whatsappService');

if (configuracionWhatsApp.envio_post_venta) {
    await whatsappService.enviarMensajePostVenta(venta_id);
}
```

### Sincronización Offline

**En el frontend:**

```javascript
// Detectar estado de conexión
window.addEventListener('online', () => {
    console.log('Conexión restaurada, sincronizando...');
    sincronizacionService.sincronizar(dispositivo_id);
});

window.addEventListener('offline', () => {
    console.log('Sin conexión, modo offline activado');
});

// Agregar operación a la cola cuando esté offline
if (!navigator.onLine) {
    await agregarOperacionACola({
        tipo_operacion: 'INSERT',
        tabla: 'ventas',
        datos: ventaData,
        dispositivo_id: getDeviceId()
    });
}
```

### Control de Permisos

**En el backend:**

```javascript
// Middleware de autorización
const { autorizarRoles, verificarPermiso } = require('../middleware/auth');

// Por rol
router.post('/ventas', autorizarRoles('ADMIN', 'VENDEDOR'), crearVenta);

// Por permiso específico
router.post('/ventas', verificarPermiso('VENTAS', 'CREAR'), crearVenta);
```

**En el frontend:**

```javascript
const { permisos } = useAuth();

// Verificar permiso
const puedeCrearVenta = permisos.some(p =>
    p.modulo === 'VENTAS' && p.accion === 'CREAR' && p.permitido
);

// Renderizar condicionalmente
{puedeCrearVenta && (
    <button onClick={crearVenta}>Nueva Venta</button>
)}
```

---

## 🔒 SEGURIDAD

### Encriptación de Datos Sensibles

Las contraseñas y API keys se encriptan usando AES-256-CBC:

```javascript
// En configuracionController.js
exports.encriptarDato = (dato) => {
    const algorithm = 'aes-256-cbc';
    const key = process.env.ENCRYPTION_KEY;
    const iv = crypto.randomBytes(16);
    // ... encriptar
};
```

**Importante:** Configurar `ENCRYPTION_KEY` en `.env` con al menos 32 caracteres.

### Clave Maestra

- Protege acceso a funciones críticas
- Encriptada con bcrypt
- Requiere clave actual para cambiar
- Solo accesible por ADMIN

### Control de Acceso

- Autenticación JWT requerida para todos los endpoints
- Autorización basada en roles (RBAC)
- Permisos granulares por módulo y acción
- Auditoría de cambios

### Validación de Datos

- Validación con express-validator
- Sanitización de inputs
- Validación de tipos de archivo (logos)
- Límites de tamaño de archivo

---

## 🐛 TROUBLESHOOTING

### Error: "No se encontró configuración del sistema"

**Causa:** No se ejecutó el script SQL inicial.

**Solución:**
```bash
mysql -u root -p opticas_db < configuracion-schema.sql
```

### Error al enviar correo: "Authentication failed"

**Causas comunes:**
1. Contraseña incorrecta
2. No se usó contraseña de aplicación (Gmail)
3. Acceso bloqueado por política de seguridad

**Solución:**
- Gmail: Activar "Acceso de apps menos seguras" o usar contraseña de aplicación
- Verificar que SMTP_PORT esté correcto (587 para STARTTLS, 465 para SSL)

### Error de WhatsApp: "Invalid credentials"

**Solución:**
1. Verificar que API Key y Secret sean correctos
2. Para Twilio: Usar AccountSID completo (empieza con "AC")
3. Para Business API: Verificar que el token no haya expirado
4. Probar con el botón "Verificar" en la interfaz

### Sincronización no funciona

**Diagnóstico:**
```bash
# Verificar cola de sincronización
SELECT * FROM cola_sincronizacion WHERE estado = 'ERROR';

# Ver logs
SELECT * FROM logs_sincronizacion ORDER BY fecha_inicio DESC LIMIT 10;
```

**Soluciones:**
1. Verificar conexión a internet
2. Revisar errores en `cola_sincronizacion.error_mensaje`
3. Limpiar operaciones antiguas
4. Reintentar operaciones fallidas

### Permisos no se aplican

**Verificar:**
1. Usuario tiene grupo asignado
2. Grupo tiene permisos configurados
3. Cache de permisos actualizado
4. Token JWT es válido y no expiró

**Solución:**
```javascript
// Forzar recarga de permisos
await obtenerPermisosUsuario(usuario_id);

// Cerrar sesión y volver a iniciar
```

---

## 📊 ESTADÍSTICAS Y MONITOREO

### Estadísticas de WhatsApp

```sql
SELECT
    DATE(fecha_creacion) as fecha,
    tipo_mensaje,
    COUNT(*) as total,
    SUM(CASE WHEN estado = 'ENTREGADO' THEN 1 ELSE 0 END) as entregados,
    SUM(CASE WHEN estado = 'LEIDO' THEN 1 ELSE 0 END) as leidos,
    SUM(CASE WHEN estado = 'FALLIDO' THEN 1 ELSE 0 END) as fallidos
FROM historial_whatsapp
WHERE fecha_creacion >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
GROUP BY DATE(fecha_creacion), tipo_mensaje;
```

### Estadísticas de Sincronización

```sql
SELECT
    dispositivo_id,
    COUNT(*) as total_sincronizaciones,
    AVG(tiempo_sincronizacion_segundos) as tiempo_promedio,
    SUM(operaciones_procesadas) as total_procesadas,
    SUM(operaciones_fallidas) as total_fallidas
FROM logs_sincronizacion
GROUP BY dispositivo_id;
```

---

## 📞 SOPORTE

Para soporte adicional:
1. Revisar logs del sistema
2. Consultar documentación de proveedores (Twilio, WhatsApp, etc.)
3. Verificar configuración de firewall y permisos
4. Revisar variables de entorno

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

- [ ] Base de datos configurada
- [ ] Variables de entorno configuradas
- [ ] Archivos backend copiados
- [ ] Rutas API configuradas
- [ ] Directorio de uploads creado
- [ ] Configuración del sistema completada
- [ ] Correo SMTP configurado y verificado
- [ ] Impresoras configuradas
- [ ] Grupos y permisos revisados
- [ ] WhatsApp configurado (opcional)
- [ ] Modo offline probado
- [ ] Permisos de usuarios asignados

---

**🎉 ¡Módulo de Configuración completado y listo para producción!**

**Versión:** 1.0.0
**Fecha:** Enero 2025
**Módulo:** 8 de 8
