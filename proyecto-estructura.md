# 🏗️ ARQUITECTURA DEL SISTEMA DE GESTIÓN ÓPTICAS

## 📁 ESTRUCTURA DEL PROYECTO

```
opticas-system/
│
├── 📂 frontend/                     # React Application
│   ├── 📂 public/
│   ├── 📂 src/
│   │   ├── 📂 components/           # Componentes reutilizables
│   │   │   ├── 📂 common/           # Botones, modales, tablas
│   │   │   ├── 📂 forms/            # Formularios específicos
│   │   │   └── 📂 layout/           # Header, sidebar, footer
│   │   │
│   │   ├── 📂 pages/                # Páginas principales
│   │   │   ├── 📂 auth/             # Login, registro
│   │   │   ├── 📂 gestion/          # Módulo de gestión
│   │   │   ├── 📂 mantenimiento/    # Módulo mantenimiento
│   │   │   ├── 📂 compras/          # Módulo compras
│   │   │   ├── 📂 almacen/          # Módulo almacén
│   │   │   ├── 📂 tesoreria/        # Módulo tesorería
│   │   │   ├── 📂 reportes/         # Módulo reportes
│   │   │   ├── 📂 herramientas/     # Herramientas
│   │   │   └── 📂 configuracion/    # Configuración
│   │   │
│   │   ├── 📂 hooks/                # Custom React hooks
│   │   ├── 📂 services/             # API calls y servicios
│   │   ├── 📂 store/                # Estado global (Redux/Zustand)
│   │   ├── 📂 utils/                # Funciones utilitarias
│   │   ├── 📂 styles/               # CSS y temas
│   │   └── App.jsx                  # Componente principal
│   │
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── 📂 backend/                      # Node.js API
│   ├── 📂 src/
│   │   ├── 📂 controllers/          # Controladores
│   │   │   ├── authController.js
│   │   │   ├── ventasController.js
│   │   │   ├── clientesController.js
│   │   │   ├── productosController.js
│   │   │   ├── graduacionesController.js
│   │   │   ├── comprasController.js
│   │   │   ├── almacenController.js
│   │   │   ├── tesoreriaController.js
│   │   │   └── reportesController.js
│   │   │
│   │   ├── 📂 models/               # Modelos de DB (Sequelize)
│   │   │   ├── User.js
│   │   │   ├── Cliente.js
│   │   │   ├── Producto.js
│   │   │   ├── Venta.js
│   │   │   ├── Graduacion.js
│   │   │   ├── Proveedor.js
│   │   │   ├── Compra.js
│   │   │   ├── MovimientoAlmacen.js
│   │   │   └── MovimientoTesoreria.js
│   │   │
│   │   ├── 📂 routes/               # Rutas API
│   │   ├── 📂 middleware/           # Autenticación, validación
│   │   ├── 📂 services/             # Lógica de negocio
│   │   │   ├── facturacionService.js
│   │   │   ├── reportesService.js
│   │   │   ├── inventarioService.js
│   │   │   └── whatsappService.js
│   │   │
│   │   ├── 📂 utils/                # Utilidades
│   │   ├── 📂 config/               # Configuración DB, JWT
│   │   └── server.js                # Servidor principal
│   │
│   ├── 📂 migrations/               # Migraciones DB
│   ├── 📂 seeders/                  # Datos iniciales
│   ├── package.json
│   └── .env.example
│
├── 📂 database/                     # Scripts de BD
│   ├── schema.sql                   # Estructura inicial
│   ├── initial-data.sql             # Datos de prueba
│   └── procedures.sql               # Stored procedures
│
├── 📂 docs/                         # Documentación
│   ├── api-documentation.md
│   ├── deployment.md
│   └── user-manual.md
│
├── docker-compose.yml               # Para desarrollo
├── README.md
└── .gitignore
```

## 🏛️ ARQUITECTURA DE LA APLICACIÓN

### FRONTEND (React + TailwindCSS)
- **Router:** React Router DOM
- **Estado:** Zustand (más ligero que Redux)
- **UI:** TailwindCSS + Headless UI
- **Formularios:** React Hook Form + Zod
- **HTTP Client:** Axios
- **Fecha/Hora:** Day.js

### BACKEND (Node.js + Express)
- **Framework:** Express.js
- **ORM:** Sequelize
- **Autenticación:** JWT + bcryptjs
- **Validación:** Joi
- **Documentación:** Swagger
- **Logs:** Winston

### BASE DE DATOS (MySQL)
- **Usuarios y roles**
- **Clientes y proveedores**
- **Productos e inventario**
- **Ventas y facturación**
- **Graduaciones**
- **Tesorería**
- **Auditoría**

### INTEGRACIONES EXTERNAS
- **SUNAT:** API facturación electrónica
- **WhatsApp Business:** API para mensajes
- **Reportes:** ExcelJS + PDFKit

## 🔄 FLUJO DE DESARROLLO
1. **Setup inicial** (Base de datos + Backend básico)
2. **Autenticación** (Login + JWT)
3. **Módulo Gestión** (Ventas + Clientes)
4. **Módulo Mantenimiento** (Productos + Proveedores)
5. **Módulo Almacén** (Inventario + Movimientos)
6. **Módulo Tesorería** (Cajas + Pagos)
7. **Módulo Reportes** (PDF + Excel)
8. **Facturación Electrónica**
9. **Configuración Avanzada**
10. **Deployment + Testing**

## 📊 TECNOLOGÍAS ESPECÍFICAS

### Facturación Electrónica SUNAT
```javascript
// Estructura JSON para boletas/facturas
{
  "tipoDocumento": "03", // 01=Factura, 03=Boleta
  "serie": "B001",
  "numero": "00000001",
  "fechaEmision": "2024-07-08",
  "cliente": {
    "tipoDocumento": "1", // 1=DNI, 6=RUC
    "numeroDocumento": "12345678",
    "razonSocial": "Juan Pérez"
  },
  "items": [...],
  "impuestos": {...}
}
```

### Reportes Automáticos
- **Diarios:** Ventas, ingresos, arqueos de caja
- **Mensuales:** Consolidados, inventarios, cobranzas
- **Personalizados:** Por fechas, productos, vendedores

### WhatsApp Integration
- **Recordatorios:** Citas de graduación
- **Promociones:** Ofertas especiales
- **Estados:** Pedidos listos para recoger
