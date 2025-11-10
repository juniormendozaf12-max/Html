# 📦 MÓDULO ALMACÉN - GUÍA DE INTEGRACIÓN

## ✅ ARCHIVOS COMPLETADOS

### 1. Base de Datos
- ✅ **almacen-schema.sql** - Schema completo con 8 tablas, triggers y procedimientos

### 2. Backend
- ✅ **almacenController.js** - Controlador con 10 funciones principales

### 3. Documentación
- ✅ **MODULO-ALMACEN-RESUMEN.md** - Documentación completa
- ✅ **MODULO-ALMACEN-GUIA-INTEGRACION.md** - Esta guía

---

## 🚀 INSTALACIÓN RÁPIDA

### Paso 1: Ejecutar Schema SQL

```bash
mysql -u root -p opticas_db < almacen-schema.sql
```

Esto creará:
- 8 tablas principales
- 3 vistas optimizadas
- 2 triggers automáticos
- 2 procedimientos almacenados
- 2 almacenes de ejemplo

### Paso 2: Instalar Dependencias

```bash
npm install exceljs xlsx
```

### Paso 3: Copiar Controlador

Copia `almacenController.js` a `backend/src/controllers/`

### Paso 4: Crear Rutas

Crea `backend/src/routes/almacen.routes.js`:

```javascript
const express = require('express');
const router = express.Router();
const almacenController = require('../controllers/almacenController');
const { authenticate, authorize } = require('../middleware/auth');
const { body, param, query } = require('express-validator');
const { validateRequest } = require('../middleware/validation');

router.use(authenticate);

// MOVIMIENTOS
router.post('/movimiento',
    authorize(['ADMIN', 'ALMACENERO']),
    [
        body('tipo_movimiento').notEmpty(),
        body('producto_id').isInt(),
        body('almacen_id').isInt(),
        body('cantidad').isFloat({ min: 0.01 }),
        validateRequest
    ],
    almacenController.registrarMovimiento
);

router.get('/movimientos',
    almacenController.obtenerMovimientos
);

router.put('/movimiento/anular',
    authorize(['ADMIN']),
    almacenController.anularMovimiento
);

// STOCK
router.get('/stock',
    almacenController.consultarStock
);

// KARDEX
router.get('/kardex/:producto_id',
    almacenController.generarKardex
);

// AJUSTES
router.post('/ajuste',
    authorize(['ADMIN', 'ALMACENERO']),
    almacenController.registrarAjuste
);

router.put('/ajuste/:id/autorizar',
    authorize(['ADMIN']),
    almacenController.autorizarAjuste
);

// ALERTAS
router.get('/alertas',
    almacenController.obtenerAlertas
);

router.put('/alerta/:id/leer',
    almacenController.marcarAlertaLeida
);

module.exports = router;
```

### Paso 5: Integrar en server.js

Agrega a tu `server.js`:

```javascript
const almacenRoutes = require('./routes/almacen.routes');

// ...

app.use('/api/almacen', almacenRoutes);
```

---

## 📝 CÓDIGO ADICIONAL NECESARIO

### Servicio de Kardex PDF

Crea `backend/src/services/kardexService.js`:

```javascript
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

exports.generarKardexPDF = async (producto, kardex, almacen, fechas) => {
    return new Promise((resolve, reject) => {
        try {
            const reportesDir = path.join(__dirname, '../../uploads/reportes');
            if (!fs.existsSync(reportesDir)) {
                fs.mkdirSync(reportesDir, { recursive: true });
            }

            const fileName = `kardex-${producto.codigo}-${Date.now()}.pdf`;
            const filePath = path.join(reportesDir, fileName);

            const doc = new PDFDocument({ size: 'A4', margin: 50 });
            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            // Título
            doc.fontSize(18).font('Helvetica-Bold')
                .text('KARDEX DE PRODUCTO', { align: 'center' });

            doc.moveDown();

            // Información del producto
            doc.fontSize(10).font('Helvetica');
            doc.text(`Producto: ${producto.codigo} - ${producto.descripcion}`);
            doc.text(`Almacén: ${almacen.nombre}`);
            doc.text(`Periodo: ${fechas.inicio} al ${fechas.fin}`);

            doc.moveDown(2);

            // Encabezados de tabla
            doc.fontSize(9).font('Helvetica-Bold');
            const tableTop = doc.y;

            doc.text('Fecha', 50, tableTop);
            doc.text('Tipo', 120, tableTop);
            doc.text('Entrada', 220, tableTop);
            doc.text('Salida', 280, tableTop);
            doc.text('Saldo', 340, tableTop);
            doc.text('Usuario', 400, tableTop);

            doc.moveTo(50, doc.y + 5).lineTo(550, doc.y + 5).stroke();
            doc.moveDown(0.5);

            // Datos
            doc.fontSize(8).font('Helvetica');
            kardex.forEach((mov) => {
                const yPos = doc.y;

                if (yPos > 700) {
                    doc.addPage();
                    doc.fontSize(8).font('Helvetica');
                }

                const fecha = new Date(mov.fecha_movimiento).toLocaleDateString('es-PE');
                const entrada = mov.tipo_movimiento.startsWith('ENTRADA') ? mov.cantidad : '-';
                const salida = mov.tipo_movimiento.startsWith('SALIDA') ? mov.cantidad : '-';

                doc.text(fecha.substring(0, 10), 50, yPos);
                doc.text(mov.tipo_movimiento.replace(/_/g, ' '), 120, yPos, { width: 95 });
                doc.text(entrada, 220, yPos);
                doc.text(salida, 280, yPos);
                doc.text(mov.stock_posterior.toFixed(2), 340, yPos);
                doc.text(mov.usuario.substring(0, 20), 400, yPos);

                doc.moveDown(0.3);
            });

            // Pie de página
            doc.fontSize(8).text(
                `Generado el ${new Date().toLocaleString('es-PE')}`,
                50, 750, { align: 'center' }
            );

            doc.end();

            stream.on('finish', () => resolve(filePath));
            stream.on('error', reject);

        } catch (error) {
            reject(error);
        }
    });
};
```

### Servicio de Importación Excel

Crea `backend/src/services/excelService.js`:

```javascript
const ExcelJS = require('exceljs');

exports.importarInventario = async (filePath, almacen_id, usuario_id) => {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);

    const worksheet = workbook.getWorksheet(1);
    const movimientos = [];
    const errores = [];

    worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return; // Saltar encabezados

        try {
            const codigo_producto = row.getCell(1).value;
            const cantidad = parseFloat(row.getCell(2).value);
            const tipo_movimiento = row.getCell(3).value || 'ENTRADA_COMPRA';

            if (!codigo_producto || !cantidad) {
                errores.push({
                    fila: rowNumber,
                    error: 'Código de producto y cantidad son requeridos'
                });
                return;
            }

            movimientos.push({
                codigo_producto,
                cantidad,
                tipo_movimiento,
                almacen_id,
                usuario_id
            });

        } catch (error) {
            errores.push({
                fila: rowNumber,
                error: error.message
            });
        }
    });

    return { movimientos, errores };
};

exports.generarPlantillaExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Inventario');

    // Encabezados
    worksheet.columns = [
        { header: 'Código Producto', key: 'codigo', width: 20 },
        { header: 'Cantidad', key: 'cantidad', width: 15 },
        { header: 'Tipo Movimiento', key: 'tipo', width: 25 },
        { header: 'Precio Unitario', key: 'precio', width: 15 }
    ];

    // Estilo de encabezados
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF4472C4' }
    };

    // Datos de ejemplo
    worksheet.addRow({
        codigo: 'MON001',
        cantidad: 10,
        tipo: 'ENTRADA_COMPRA',
        precio: 200.00
    });

    const filePath = path.join(__dirname, '../../uploads/templates/plantilla-inventario.xlsx');
    await workbook.xlsx.writeFile(filePath);

    return filePath;
};
```

---

## 🎯 EJEMPLOS DE USO

### 1. Registrar Entrada por Compra

```javascript
POST /api/almacen/movimiento

{
  "tipo_movimiento": "ENTRADA_COMPRA",
  "producto_id": 1,
  "almacen_id": 1,
  "cantidad": 50,
  "precio_unitario": 200.00,
  "motivo": "Compra a proveedor X",
  "compra_id": 10
}
```

**Respuesta:**
```json
{
  "message": "Movimiento registrado exitosamente",
  "movimiento": {
    "id": 1,
    "codigo": "MOV00000001",
    "tipo_movimiento": "ENTRADA_COMPRA",
    "cantidad": 50,
    "stock_anterior": 100,
    "stock_posterior": 150
  }
}
```

### 2. Registrar Salida por Venta

```javascript
POST /api/almacen/movimiento

{
  "tipo_movimiento": "SALIDA_VENTA",
  "producto_id": 1,
  "almacen_id": 1,
  "cantidad": 5,
  "motivo": "Venta B001-00000123",
  "venta_id": 123
}
```

### 3. Consultar Stock

```javascript
GET /api/almacen/stock?almacen_id=1&categoria_id=1
```

**Respuesta:**
```json
{
  "stock": [
    {
      "id": 1,
      "codigo": "MON001",
      "descripcion": "MONTURA INFINIT",
      "categoria": "MONTURAS",
      "almacen": "Almacén Principal",
      "cantidad_actual": 145,
      "cantidad_reservada": 0,
      "cantidad_disponible": 145,
      "stock_minimo": 10,
      "estado_stock": "NORMAL"
    }
  ]
}
```

### 4. Generar Kardex

```javascript
GET /api/almacen/kardex/1?almacen_id=1&fecha_inicio=2025-01-01&fecha_fin=2025-01-31
```

### 5. Registrar Ajuste de Inventario

```javascript
POST /api/almacen/ajuste

{
  "almacen_id": 1,
  "producto_id": 1,
  "tipo_ajuste": "DECREMENTO",
  "motivo": "PRODUCTO_DANADO",
  "cantidad_ajuste": 3,
  "descripcion": "Productos dañados en transporte"
}
```

### 6. Autorizar Ajuste

```javascript
PUT /api/almacen/ajuste/1/autorizar

{
  "comentario_autorizacion": "Ajuste autorizado por supervisor"
}
```

### 7. Obtener Alertas

```javascript
GET /api/almacen/alertas?nivel=ALTA&solo_no_leidas=true
```

**Respuesta:**
```json
{
  "alertas": [
    {
      "id": 1,
      "producto_codigo": "SOL001",
      "producto_descripcion": "SOLARES INFINIT",
      "almacen": "Almacén Principal",
      "tipo_alerta": "STOCK_CRITICO",
      "cantidad_actual": 2,
      "cantidad_minima": 10,
      "nivel_criticidad": "ALTA",
      "leida": false
    }
  ]
}
```

---

## 🎨 COMPONENTES FRONTEND NECESARIOS

### 1. Página Principal - AlmacenPage.jsx

```jsx
import React, { useState, useEffect } from 'react';
import { Package, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';
import useAlmacen from '../hooks/useAlmacen';

const AlmacenPage = () => {
    const { stock, alertas, movimientos, loading, consultarStock, obtenerAlertas } = useAlmacen();

    useEffect(() => {
        consultarStock();
        obtenerAlertas();
    }, []);

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">Gestión de Almacén</h1>

            {/* Alertas */}
            {alertas.length > 0 && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="text-red-600" size={20} />
                        <h3 className="font-semibold text-red-800">
                            Alertas de Stock ({alertas.length})
                        </h3>
                    </div>
                    {alertas.slice(0, 3).map(alerta => (
                        <div key={alerta.id} className="text-sm text-red-700">
                            • {alerta.producto_descripcion} - Stock: {alerta.cantidad_actual} (Mín: {alerta.cantidad_minima})
                        </div>
                    ))}
                </div>
            )}

            {/* Estadísticas */}
            <div className="grid grid-cols-4 gap-4 mb-6">
                <StatCard
                    title="Productos en Stock"
                    value={stock.length}
                    icon={<Package size={24} />}
                    color="blue"
                />
                {/* Más estadísticas... */}
            </div>

            {/* Tabla de Stock */}
            <StockTable stock={stock} loading={loading} />
        </div>
    );
};
```

### 2. Hook useAlmacen

```javascript
// hooks/useAlmacen.js
import { useState, useCallback } from 'react';
import axios from 'axios';

export const useAlmacen = () => {
    const [movimientos, setMovimientos] = useState([]);
    const [stock, setStock] = useState([]);
    const [alertas, setAlertas] = useState([]);
    const [loading, setLoading] = useState(false);

    const registrarMovimiento = useCallback(async (datos) => {
        setLoading(true);
        try {
            const response = await axios.post('/api/almacen/movimiento', datos);
            return response.data;
        } finally {
            setLoading(false);
        }
    }, []);

    const consultarStock = useCallback(async (filtros = {}) => {
        setLoading(true);
        try {
            const response = await axios.get('/api/almacen/stock', { params: filtros });
            setStock(response.data.stock || []);
        } finally {
            setLoading(false);
        }
    }, []);

    const obtenerAlertas = useCallback(async () => {
        try {
            const response = await axios.get('/api/almacen/alertas');
            setAlertas(response.data.alertas || []);
        } catch (error) {
            console.error('Error al obtener alertas:', error);
        }
    }, []);

    const generarKardex = useCallback(async (productoId, filtros) => {
        setLoading(true);
        try {
            const response = await axios.get(`/api/almacen/kardex/${productoId}`, {
                params: filtros
            });
            return response.data;
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        movimientos,
        stock,
        alertas,
        loading,
        registrarMovimiento,
        consultarStock,
        obtenerAlertas,
        generarKardex
    };
};
```

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

### Backend ✅
- [x] Schema SQL ejecutado
- [x] Controlador creado
- [ ] Rutas API configuradas
- [ ] Servicio de PDF creado
- [ ] Servicio de Excel creado
- [ ] Middleware de validación
- [ ] Pruebas unitarias

### Frontend ⏳
- [ ] Hook useAlmacen creado
- [ ] Página principal creada
- [ ] Componentes de movimientos
- [ ] Componentes de stock
- [ ] Componentes de alertas
- [ ] Modal de ajustes
- [ ] Importación Excel

---

## 🎯 PRÓXIMOS PASOS

1. **Copiar archivos** a tu proyecto
2. **Ejecutar SQL** en tu base de datos
3. **Instalar dependencias** npm
4. **Crear rutas API**
5. **Probar endpoints** con Postman
6. **Crear componentes frontend**
7. **Integrar con el sistema**

---

## 📞 SOPORTE

**Documentos relacionados:**
- MODULO-ALMACEN-RESUMEN.md - Documentación completa
- almacen-schema.sql - Schema de base de datos
- almacenController.js - Controlador principal

**Logs importantes:**
- Revisa triggers con `SHOW TRIGGERS`
- Verifica procedimientos con `SHOW PROCEDURE STATUS`
- Consulta vistas con `SELECT * FROM v_stock_consolidado`

---

**¡Módulo de Almacén listo para integrar!** 📦✨
