# 💰 MÓDULO DE CAJA Y TESORERÍA - SISTEMA ÓPTICAS

## 📋 DESCRIPCIÓN GENERAL

Módulo completo de gestión de caja y tesorería desarrollado para el sistema de gestión de ópticas. Incluye apertura/cierre de caja, registro de movimientos, cobros, pagos y generación de reportes en PDF.

---

## ✨ CARACTERÍSTICAS PRINCIPALES

### 🔐 Gestión de Caja
- ✅ **Apertura de caja** con monto inicial y usuario responsable
- ✅ **Cierre de caja** con cuadre automático y detección de diferencias
- ✅ **Control de saldo en tiempo real**
- ✅ **Validación con ventas del día**
- ✅ **Múltiples cajas por establecimiento**

### 💸 Movimientos de Tesorería
- ✅ **Ingresos** - Registro de ingresos generales
- ✅ **Egresos** - Registro de egresos generales
- ✅ **Transferencias** - Entre cajas con movimiento automático de entrada/salida
- ✅ **Cobro de ventas** - Boletas y facturas pendientes
- ✅ **Pago a proveedores** - Con control de saldos pendientes

### 📊 Reportes y Exportación
- ✅ **Reporte diario** con detalle de todos los movimientos
- ✅ **Exportación a PDF** profesional con logo y datos de empresa
- ✅ **Resumen consolidado** de múltiples cajas
- ✅ **Estadísticas en tiempo real**

### 🔒 Seguridad y Control
- ✅ **Anulación de movimientos** solo por administradores
- ✅ **Auditoría completa** de todas las operaciones
- ✅ **Control de permisos** por rol de usuario
- ✅ **Triggers automáticos** para actualización de saldos

---

## 📁 ESTRUCTURA DE ARCHIVOS

```
MÓDULO-CAJA-TESORERIA/
│
├── 📂 BACKEND/
│   │
│   ├── 📂 database/
│   │   └── caja-tesoreria-schema.sql         # Schema completo de BD
│   │
│   ├── 📂 models/                             # Modelos Sequelize
│   │   ├── Caja.js
│   │   ├── SesionCaja.js
│   │   ├── MovimientoTesoreria.js
│   │   ├── Compra.js
│   │   ├── PagoProveedor.js
│   │   └── CobroVenta.js
│   │
│   ├── 📂 controllers/
│   │   └── tesoreriaController.js             # Controlador principal
│   │
│   ├── 📂 routes/
│   │   └── tesoreria.routes.js                # Rutas API
│   │
│   └── 📂 services/
│       └── reporteCajaService.js              # Generación de PDFs
│
└── 📂 FRONTEND/
    │
    ├── 📂 pages/
    │   ├── CajaPage.jsx                        # Página principal de caja
    │   ├── CobrosYPagosPage.jsx                # Cobros y pagos
    │   └── ReportesCajaPage.jsx                # Reportes diarios
    │
    ├── 📂 components/tesoreria/
    │   ├── AperturaCajaModal.jsx               # Modal apertura
    │   ├── CierreCajaModal.jsx                 # Modal cierre
    │   ├── RegistrarMovimientoModal.jsx        # Modal movimientos
    │   ├── CobrarVentaModal.jsx                # Modal cobros
    │   ├── PagarProveedorModal.jsx             # Modal pagos
    │   ├── MovimientosTable.jsx                # Tabla de movimientos
    │   └── ResumenCaja.jsx                     # Resumen visual
    │
    └── 📂 hooks/
        └── useCaja.js                          # Hook personalizado
```

---

## 🚀 INSTALACIÓN

### 1. Base de Datos

Ejecuta el script SQL en tu base de datos MySQL:

```bash
mysql -u root -p opticas_db < caja-tesoreria-schema.sql
```

El script creará:
- ✅ 6 tablas principales
- ✅ 2 vistas para consultas rápidas
- ✅ 4 triggers automáticos
- ✅ 2 procedimientos almacenados
- ✅ Datos iniciales (2 cajas de ejemplo)

### 2. Backend - Dependencias

Instala las dependencias necesarias:

```bash
npm install pdfkit
```

### 3. Backend - Modelos

Copia los archivos de modelos a `backend/src/models/`:

```
models/
├── Caja.js
├── SesionCaja.js
├── MovimientoTesoreria.js
├── Compra.js
├── PagoProveedor.js
└── CobroVenta.js
```

### 4. Backend - Controladores y Rutas

Copia los archivos:

```
controllers/
└── tesoreriaController.js

routes/
└── tesoreria.routes.js

services/
└── reporteCajaService.js
```

### 5. Backend - Integración en server.js

Agrega la ruta de tesorería en tu `server.js`:

```javascript
const tesoreriaRoutes = require('./routes/tesoreria.routes');

// ... otras rutas

app.use('/api/tesoreria', tesoreriaRoutes);
```

### 6. Frontend - Componentes

Copia todos los archivos JSX a sus respectivas carpetas:

```
src/
├── pages/
│   ├── CajaPage.jsx
│   ├── CobrosYPagosPage.jsx
│   └── ReportesCajaPage.jsx
│
├── components/tesoreria/
│   ├── AperturaCajaModal.jsx
│   ├── CierreCajaModal.jsx
│   ├── RegistrarMovimientoModal.jsx
│   ├── CobrarVentaModal.jsx
│   ├── PagarProveedorModal.jsx
│   ├── MovimientosTable.jsx
│   └── ResumenCaja.jsx
│
└── hooks/
    └── useCaja.js
```

### 7. Frontend - Rutas

Agrega las rutas en tu configuración de React Router:

```javascript
import CajaPage from './pages/CajaPage';
import CobrosYPagosPage from './pages/CobrosYPagosPage';
import ReportesCajaPage from './pages/ReportesCajaPage';

// En tu router:
<Route path="/tesoreria/caja" element={<CajaPage />} />
<Route path="/tesoreria/cobros-pagos" element={<CobrosYPagosPage />} />
<Route path="/tesoreria/reportes" element={<ReportesCajaPage />} />
```

---

## 📖 USO DEL MÓDULO

### 1. Apertura de Caja

1. Ir a **Tesorería > Gestión de Caja**
2. Clic en **"Abrir Caja"**
3. Seleccionar la caja
4. Ingresar monto inicial
5. Agregar observaciones (opcional)
6. Confirmar apertura

### 2. Registro de Movimientos

Durante la sesión de caja abierta:

- **Ingresos:** Dinero que entra a la caja
- **Egresos:** Dinero que sale de la caja
- **Transferencias:** Movimiento entre cajas

Todos los movimientos se registran automáticamente y actualizan el saldo.

### 3. Cobros de Ventas

1. Ir a **Tesorería > Cobros y Pagos**
2. Tab **"Cuentas por Cobrar"**
3. Seleccionar la venta pendiente
4. Clic en **"Cobrar"**
5. Seleccionar medio de pago
6. Confirmar cobro

### 4. Pagos a Proveedores

1. Ir a **Tesorería > Cobros y Pagos**
2. Tab **"Cuentas por Pagar"**
3. Seleccionar la compra pendiente
4. Clic en **"Pagar"**
5. Elegir pago total o parcial
6. Seleccionar medio de pago
7. Confirmar pago

### 5. Cierre de Caja

1. Al finalizar el día, ir a **Gestión de Caja**
2. Clic en **"Cerrar Caja"**
3. Contar el efectivo real
4. Ingresar el **saldo real**
5. El sistema calculará automáticamente:
   - Saldo esperado
   - Diferencia (sobrante/faltante)
   - Estado (cuadrada/descuadrada)
6. Confirmar cierre

### 6. Reportes Diarios

1. Ir a **Tesorería > Reportes**
2. Seleccionar fecha
3. Clic en **"Generar Reporte"**
4. Ver resumen consolidado
5. Descargar PDF de cada sesión

---

## 🔑 API ENDPOINTS

### Apertura y Cierre

```
POST   /api/tesoreria/caja/abrir
POST   /api/tesoreria/caja/cerrar
GET    /api/tesoreria/caja/:caja_id/sesion-actual
```

### Movimientos

```
POST   /api/tesoreria/movimiento
GET    /api/tesoreria/sesion/:sesion_id/movimientos
PUT    /api/tesoreria/movimiento/anular
```

### Cobros y Pagos

```
POST   /api/tesoreria/cobrar-venta
POST   /api/tesoreria/pagar-proveedor
GET    /api/tesoreria/ventas-pendientes
GET    /api/tesoreria/compras-pendientes
```

### Reportes

```
GET    /api/tesoreria/reporte-dia?fecha=YYYY-MM-DD
GET    /api/tesoreria/reporte-pdf/:sesion_id
```

---

## 🗄️ ESTRUCTURA DE BASE DE DATOS

### Tablas Principales

1. **`cajas`** - Definición de cajas
2. **`sesiones_caja`** - Aperturas/cierres de caja
3. **`movimientos_tesoreria`** - Todos los movimientos
4. **`compras`** - Compras a proveedores
5. **`pagos_proveedores`** - Registro de pagos
6. **`cobros_ventas`** - Registro de cobros

### Vistas

1. **`v_resumen_caja_dia`** - Resumen diario
2. **`v_movimientos_detallados`** - Movimientos con joins

### Triggers

1. **`trg_actualizar_saldo_sesion_insert`** - Actualiza saldo al insertar
2. **`trg_actualizar_saldo_sesion_update`** - Actualiza saldo al anular
3. **`trg_actualizar_estado_compra`** - Estado de compras
4. **`trg_actualizar_estado_venta_cobro`** - Estado de ventas

---

## 🎨 CARACTERÍSTICAS VISUALES

- ✅ **Interfaz moderna** con TailwindCSS
- ✅ **Iconos intuitivos** con Lucide React
- ✅ **Código de colores** para tipos de movimiento
- ✅ **Estados visuales** claros (abierta, cerrada, cuadrada, descuadrada)
- ✅ **Tarjetas estadísticas** en tiempo real
- ✅ **Modales responsive** y accesibles
- ✅ **Tablas con scroll** para grandes volúmenes

---

## 🔒 PERMISOS POR ROL

| Funcionalidad | ADMIN | CAJERO | VENDEDOR |
|--------------|-------|--------|----------|
| Abrir caja | ✅ | ✅ | ❌ |
| Cerrar caja | ✅ | ✅ | ❌ |
| Registrar movimientos | ✅ | ✅ | ❌ |
| Cobrar ventas | ✅ | ✅ | ✅ |
| Pagar proveedores | ✅ | ✅ | ❌ |
| Anular movimientos | ✅ | ❌ | ❌ |
| Ver reportes | ✅ | ✅ | ✅ |
| Exportar PDF | ✅ | ✅ | ✅ |

---

## 🧪 PRUEBAS

### Flujo Completo de Prueba

1. **Apertura de Caja**
   ```
   POST /api/tesoreria/caja/abrir
   {
     "caja_id": 1,
     "monto_apertura": 100.00,
     "observaciones": "Apertura de prueba"
   }
   ```

2. **Registrar Ingreso**
   ```
   POST /api/tesoreria/movimiento
   {
     "sesion_caja_id": 1,
     "tipo_movimiento": "INGRESO",
     "monto": 50.00,
     "medio_pago": "EFECTIVO",
     "concepto": "Ingreso de prueba"
   }
   ```

3. **Cobrar Venta**
   ```
   POST /api/tesoreria/cobrar-venta
   {
     "sesion_caja_id": 1,
     "venta_id": 1,
     "monto_cobrado": 150.00,
     "medio_pago": "EFECTIVO"
   }
   ```

4. **Cerrar Caja**
   ```
   POST /api/tesoreria/caja/cerrar
   {
     "sesion_id": 1,
     "saldo_real": 300.00
   }
   ```

---

## 📝 NOTAS IMPORTANTES

1. **Saldo Automático:** El saldo se calcula automáticamente mediante triggers
2. **Validaciones:** No se puede abrir dos sesiones de la misma caja
3. **Anulaciones:** Solo administradores pueden anular movimientos
4. **Transferencias:** Crean automáticamente movimiento de entrada en caja destino
5. **Reportes PDF:** Requiere la librería `pdfkit` instalada
6. **Tiempo Real:** Los cambios se reflejan inmediatamente en la interfaz

---

## 🐛 TROUBLESHOOTING

### Error: "Ya existe una sesión abierta"
**Solución:** Cierra la sesión actual antes de abrir una nueva

### Error: "Sesión de caja no válida o cerrada"
**Solución:** Verifica que la caja esté abierta

### Error al generar PDF
**Solución:** Verifica que `pdfkit` esté instalado correctamente

### Diferencia en cierre de caja
**Solución:** Verifica todos los movimientos del día, puede haber movimientos no registrados

---

## 👨‍💻 SOPORTE Y MEJORAS

### Posibles Mejoras Futuras

- [ ] Integración con punto de venta (POS)
- [ ] Conciliación bancaria
- [ ] Arqueo de caja detallado por denominación
- [ ] Gráficos y estadísticas avanzadas
- [ ] Exportación a Excel
- [ ] Notificaciones de caja descuadrada
- [ ] Límites de egresos por usuario
- [ ] Historial de transferencias entre cajas

---

## ✅ CHECKLIST DE INSTALACIÓN

- [ ] Script SQL ejecutado correctamente
- [ ] Modelos Sequelize copiados
- [ ] Controlador integrado
- [ ] Rutas configuradas en server.js
- [ ] Servicio de PDF configurado
- [ ] Componentes React copiados
- [ ] Hook personalizado copiado
- [ ] Rutas frontend configuradas
- [ ] Dependencia `pdfkit` instalada
- [ ] Permisos de usuario configurados
- [ ] Prueba de apertura/cierre exitosa
- [ ] Generación de PDF funcional

---

## 📞 CONTACTO

Para dudas o soporte:
- Documentación completa en el proyecto
- Revisa los comentarios en el código
- Consulta los logs del servidor para errores

---

**🎉 ¡Módulo de Caja y Tesorería listo para usar!**

**Desarrollado con:**
- Node.js + Express
- MySQL + Sequelize
- React + TailwindCSS
- PDFKit para reportes

**Fecha:** 2025
**Versión:** 1.0.0
