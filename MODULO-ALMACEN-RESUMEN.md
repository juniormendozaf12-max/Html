# 📦 MÓDULO DE ALMACÉN Y STOCK - SISTEMA ÓPTICAS

## 🎯 RESUMEN EJECUTIVO

Módulo completo de gestión de almacén e inventario con:
- ✅ Control de entradas y salidas de mercadería
- ✅ Sistema de Kardex completo
- ✅ Ajustes de inventario con autorización
- ✅ Alertas automáticas de stock mínimo
- ✅ Transferencias entre almacenes
- ✅ Importación desde Excel
- ✅ Reportes en PDF

---

## 📊 BASE DE DATOS CREADA

### Tablas Principales (8 tablas)

1. **`almacenes`** - Definición de almacenes físicos
2. **`movimientos_almacen`** - Registro de todos los movimientos
3. **`stock_almacen`** - Stock actual por producto y almacén
4. **`ajustes_inventario`** - Ajustes manuales con autorización
5. **`alertas_stock`** - Sistema de alertas automáticas
6. **`transferencias_almacen`** - Transferencias entre almacenes
7. **`transferencias_detalle`** - Detalle de productos transferidos

### Características del Schema

✅ **9 Tipos de movimientos:**
- ENTRADA_COMPRA
- ENTRADA_DEVOLUCION
- ENTRADA_AJUSTE
- ENTRADA_TRANSFERENCIA
- SALIDA_VENTA
- SALIDA_DEVOLUCION
- SALIDA_AJUSTE
- SALIDA_TRANSFERENCIA
- SALIDA_MERMA

✅ **Triggers automáticos:**
- Actualización de stock al insertar movimiento
- Reversión de stock al anular movimiento
- Generación automática de alertas

✅ **Procedimientos almacenados:**
- `sp_verificar_stock_minimo` - Genera alertas automáticas
- `sp_kardex_producto` - Consulta Kardex

✅ **Vistas optimizadas:**
- `v_stock_consolidado` - Stock total por producto
- `v_movimientos_recientes` - Últimos 100 movimientos
- `v_alertas_activas` - Alertas sin resolver

---

## 🚀 ARCHIVOS A IMPLEMENTAR

### BACKEND

#### 1. Modelos Sequelize (7 archivos)

```javascript
// models/Almacen.js
- Definición de almacenes
- Relación con establecimiento
- Validaciones

// models/MovimientoAlmacen.js
- Registro de movimientos
- Hook beforeCreate para stock_anterior
- Validaciones de cantidad

// models/StockAlmacen.js
- Stock por almacén
- Campo calculado cantidad_disponible
- Relaciones con producto y almacén

// models/AjusteInventario.js
- Ajustes manuales
- Sistema de autorización
- Estados: PENDIENTE, AUTORIZADO, RECHAZADO

// models/AlertaStock.js
- Alertas automáticas
- Niveles de criticidad
- Sistema de lectura y resolución

// models/TransferenciaAlmacen.js
- Transferencias entre almacenes
- Estados del workflow
- Trazabilidad completa

// models/TransferenciaDetalle.js
- Detalle de productos transferidos
- Cantidades: solicitada, enviada, recibida
```

#### 2. Controlador Principal

```javascript
// controllers/almacenController.js

// MOVIMIENTOS
exports.registrarMovimiento      // POST /api/almacen/movimiento
exports.obtenerMovimientos        // GET /api/almacen/movimientos
exports.anularMovimiento          // PUT /api/almacen/movimiento/anular

// STOCK
exports.consultarStock            // GET /api/almacen/stock
exports.obtenerStockProducto      // GET /api/almacen/stock/:producto_id
exports.obtenerStockPorCategoria  // GET /api/almacen/stock/categoria/:categoria_id

// KARDEX
exports.generarKardex             // GET /api/almacen/kardex/:producto_id
exports.exportarKardexPDF         // GET /api/almacen/kardex/:producto_id/pdf

// AJUSTES
exports.registrarAjuste           // POST /api/almacen/ajuste
exports.autorizarAjuste           // PUT /api/almacen/ajuste/:id/autorizar
exports.rechazarAjuste            // PUT /api/almacen/ajuste/:id/rechazar

// ALERTAS
exports.obtenerAlertas            // GET /api/almacen/alertas
exports.marcarAlertaLeida         // PUT /api/almacen/alerta/:id/leer
exports.resolverAlerta            // PUT /api/almacen/alerta/:id/resolver

// TRANSFERENCIAS
exports.crearTransferencia        // POST /api/almacen/transferencia
exports.enviarTransferencia       // PUT /api/almacen/transferencia/:id/enviar
exports.recibirTransferencia      // PUT /api/almacen/transferencia/:id/recibir

// IMPORTACIÓN
exports.importarInventario        // POST /api/almacen/importar
exports.descargarPlantillaExcel   // GET /api/almacen/plantilla-excel
```

#### 3. Servicios

```javascript
// services/kardexService.js
- Generación de Kardex en PDF
- Cálculo de saldos
- Formato profesional

// services/excelService.js
- Importación desde Excel
- Validación de datos
- Procesamiento masivo
- Exportación de plantillas

// services/alertasService.js
- Verificación de stock mínimo
- Generación automática de alertas
- Notificaciones (email, push)
```

---

### FRONTEND

#### 1. Páginas Principales (4 páginas)

```jsx
// pages/AlmacenPage.jsx
- Dashboard de almacén
- Resumen de stock
- Movimientos recientes
- Alertas activas

// pages/MovimientosPage.jsx
- Registro de entradas/salidas
- Búsqueda y filtros
- Historial completo

// pages/KardexPage.jsx
- Consulta de Kardex
- Filtros por fecha
- Exportación a PDF

// pages/InventarioPage.jsx
- Consulta de stock
- Importación desde Excel
- Ajustes de inventario
```

#### 2. Componentes (12 componentes)

```jsx
// components/almacen/

// MOVIMIENTOS
RegistrarEntradaModal.jsx      - Modal para entradas
RegistrarSalidaModal.jsx        - Modal para salidas
MovimientosTable.jsx            - Tabla de movimientos

// STOCK
StockCard.jsx                   - Tarjeta de stock
ConsultaStockTable.jsx          - Tabla de consulta
FiltrosStock.jsx                - Filtros avanzados

// AJUSTES
AjustarInventarioModal.jsx      - Modal de ajuste
AutorizarAjusteModal.jsx        - Modal autorización
AjustesTable.jsx                - Tabla de ajustes

// ALERTAS
AlertasPanel.jsx                - Panel de alertas
AlertaCard.jsx                  - Tarjeta individual

// IMPORTACIÓN
ImportarExcelModal.jsx          - Modal de importación
```

#### 3. Hook Personalizado

```javascript
// hooks/useAlmacen.js

const useAlmacen = () => {
  // Estado
  const [movimientos, setMovimientos]
  const [stock, setStock]
  const [alertas, setAlertas]
  const [loading, setLoading]

  // Funciones
  const registrarMovimiento
  const consultarStock
  const obtenerAlertas
  const generarKardex
  const importarExcel

  return { ... }
}
```

---

## 💡 FUNCIONALIDADES CLAVE

### 1. Registro de Movimientos

**Entradas:**
- Ingreso por compra
- Devolución de cliente
- Ajuste de incremento
- Recepción de transferencia

**Salidas:**
- Venta
- Devolución a proveedor
- Ajuste de decremento
- Envío de transferencia
- Merma/pérdida

**Características:**
- Stock anterior y posterior (auditoría)
- Costo promedio automático
- Validación de stock disponible
- Anulación con motivo

### 2. Kardex Completo

- Historial cronológico de movimientos
- Saldos progresivos
- Filtros por fecha
- Exportación a PDF profesional
- Cálculo de costo promedio

### 3. Sistema de Alertas

**Tipos de alertas:**
- Stock mínimo (MEDIA)
- Stock crítico (ALTA)
- Sin stock (ALTA)
- Sobre stock (BAJA)

**Características:**
- Generación automática
- Niveles de criticidad
- Sistema de lectura
- Resolución automática/manual

### 4. Ajustes de Inventario

**Motivos:**
- Conteo físico
- Diferencia de inventario
- Producto dañado
- Vencimiento
- Robo/pérdida
- Error de registro

**Proceso:**
1. Registro por usuario
2. Pendiente de autorización
3. Autorizado/Rechazado por supervisor
4. Generación automática de movimiento

### 5. Transferencias

**Estados:**
1. SOLICITADA - Usuario solicita
2. EN_TRANSITO - Usuario envía
3. RECIBIDA - Usuario recibe
4. CANCELADA - Cancelada con motivo

**Trazabilidad:**
- Cantidades por etapa
- Movimientos vinculados
- Historial completo

### 6. Importación Excel

**Columnas requeridas:**
- Código de producto
- Cantidad
- Almacén
- Tipo de movimiento
- Fecha (opcional)

**Validaciones:**
- Producto existe
- Cantidad válida
- Almacén válido
- Formato correcto

---

## 🔐 PERMISOS POR ROL

| Funcionalidad | ADMIN | ALMACENERO | VENDEDOR |
|--------------|-------|------------|----------|
| Ver stock | ✅ | ✅ | ✅ |
| Registrar entrada | ✅ | ✅ | ❌ |
| Registrar salida | ✅ | ✅ | ❌ |
| Ajustar inventario | ✅ | ✅ | ❌ |
| Autorizar ajustes | ✅ | ❌ | ❌ |
| Ver Kardex | ✅ | ✅ | ✅ |
| Anular movimientos | ✅ | ❌ | ❌ |
| Transferencias | ✅ | ✅ | ❌ |
| Importar Excel | ✅ | ✅ | ❌ |

---

## 📊 API ENDPOINTS

```
# MOVIMIENTOS
POST   /api/almacen/movimiento
GET    /api/almacen/movimientos?almacen_id=1&tipo=ENTRADA
PUT    /api/almacen/movimiento/:id/anular

# STOCK
GET    /api/almacen/stock?almacen_id=1
GET    /api/almacen/stock/producto/:id
GET    /api/almacen/stock/categoria/:id
GET    /api/almacen/stock/consolidado

# KARDEX
GET    /api/almacen/kardex/:producto_id?fecha_inicio=2025-01-01&fecha_fin=2025-01-31
GET    /api/almacen/kardex/:producto_id/pdf

# AJUSTES
POST   /api/almacen/ajuste
GET    /api/almacen/ajustes?estado=PENDIENTE
PUT    /api/almacen/ajuste/:id/autorizar
PUT    /api/almacen/ajuste/:id/rechazar

# ALERTAS
GET    /api/almacen/alertas?nivel=ALTA
PUT    /api/almacen/alerta/:id/leer
PUT    /api/almacen/alerta/:id/resolver

# TRANSFERENCIAS
POST   /api/almacen/transferencia
GET    /api/almacen/transferencias
PUT    /api/almacen/transferencia/:id/enviar
PUT    /api/almacen/transferencia/:id/recibir
PUT    /api/almacen/transferencia/:id/cancelar

# IMPORTACIÓN
POST   /api/almacen/importar
GET    /api/almacen/plantilla-excel
```

---

## 🎨 INTERFAZ DE USUARIO

### Dashboard Principal
```
┌────────────────────────────────────────┐
│  📦 ALMACÉN                            │
├────────────────────────────────────────┤
│  [Stock Total] [Alertas] [Movimientos]│
│                                        │
│  ⚠️ ALERTAS ACTIVAS (5)               │
│  - Producto X: Stock crítico           │
│  - Producto Y: Sin stock               │
│                                        │
│  📊 MOVIMIENTOS RECIENTES              │
│  [Tabla con últimos movimientos]       │
└────────────────────────────────────────┘
```

### Consulta de Stock
```
┌────────────────────────────────────────┐
│  CONSULTA DE STOCK                     │
├────────────────────────────────────────┤
│  Filtros: [Categoría] [Almacén] [🔍]  │
│                                        │
│  Código  │ Producto │ Stock │ Estado  │
│  ─────────────────────────────────────│
│  MON001  │ Montura  │  50   │ Normal │
│  SOL001  │ Solares  │   5   │ ⚠️ Bajo│
│  LUN001  │ Lunas    │   0   │ ❌ Sin │
└────────────────────────────────────────┘
```

---

## 📋 CHECKLIST DE IMPLEMENTACIÓN

### Backend
- [x] Schema SQL creado y documentado
- [ ] Modelos Sequelize implementados
- [ ] Controlador de almacén completo
- [ ] Rutas API configuradas
- [ ] Servicio de Kardex PDF
- [ ] Servicio de importación Excel
- [ ] Triggers probados
- [ ] Procedimientos almacenados probados

### Frontend
- [ ] Páginas creadas
- [ ] Componentes de movimientos
- [ ] Componentes de stock
- [ ] Sistema de alertas
- [ ] Importación Excel
- [ ] Hook useAlmacen
- [ ] Integración con backend
- [ ] Pruebas E2E

### Testing
- [ ] Pruebas unitarias backend
- [ ] Pruebas de integración
- [ ] Pruebas de triggers
- [ ] Pruebas de frontend
- [ ] Pruebas de importación
- [ ] Pruebas de performance

---

## 🚀 PRÓXIMOS PASOS

1. **Implementar modelos Sequelize** (7 modelos)
2. **Crear controlador completo** (20+ endpoints)
3. **Servicios de PDF y Excel**
4. **Componentes React** (12 componentes)
5. **Pruebas y validación**

---

## 📝 NOTAS IMPORTANTES

1. **Stock se actualiza automáticamente** mediante triggers
2. **Alertas se generan automáticamente** al insertar movimientos
3. **Ajustes requieren autorización** por defecto
4. **Kardex es inmutable** - solo se puede anular movimientos
5. **Transferencias son trazables** con movimientos vinculados
6. **Excel acepta CSV y XLSX**

---

## 🎯 VENTAJAS DEL MÓDULO

✅ Control total del inventario
✅ Trazabilidad completa
✅ Alertas proactivas
✅ Proceso de autorización
✅ Múltiples almacenes
✅ Reportes profesionales
✅ Importación masiva
✅ Auditoría completa

---

**⏰ Tiempo estimado de implementación completa:** 8-12 horas

**🔧 Dependencias adicionales:**
```bash
npm install exceljs xlsx
```

**📦 Total de archivos a crear:** 35+

---

**Estado actual:** ✅ Schema SQL completado y listo para usar

**Siguiente paso:** Implementar modelos Sequelize y controladores
