# 👓 Sistema de Gestión para Ópticas

<div align="center">

![Version](https://img.shields.io/badge/version-4.0.0-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen.svg)
![MySQL](https://img.shields.io/badge/mysql-8.0-orange.svg)
![React](https://img.shields.io/badge/react-18.0-61DAFB.svg)
![License](https://img.shields.io/badge/license-Proprietary-red.svg)

Sistema empresarial completo para la gestión integral de ópticas con módulos de Caja, Almacén, Reportes y Configuración.

[Documentación](#-documentación) •
[Instalación](#-instalación-rápida) •
[Características](#-características) •
[Demo](#-demo)

</div>

---

## 📋 Tabla de Contenidos

- [Características](#-características)
- [Requisitos](#-requisitos)
- [Instalación Rápida](#-instalación-rápida)
- [Módulos](#-módulos)
- [Tecnologías](#-tecnologías)
- [Documentación](#-documentación)
- [Screenshots](#-screenshots)
- [Roadmap](#-roadmap)
- [Contribuir](#-contribuir)
- [Licencia](#-licencia)

---

## ✨ Características

### 💰 Caja y Tesorería
- ✅ Apertura y cierre de caja con cuadre automático
- ✅ Control de movimientos (ingresos, egresos, transferencias)
- ✅ Cobros de ventas y pagos a proveedores
- ✅ Reportes diarios en PDF
- ✅ Auditoría completa con triggers

### 📦 Almacén y Stock
- ✅ Control de inventario en tiempo real
- ✅ 9 tipos de movimientos (entradas, salidas, ajustes, transferencias)
- ✅ Kardex detallado por producto
- ✅ Alertas automáticas de stock bajo
- ✅ Importación masiva desde Excel
- ✅ Sistema de autorización de ajustes

### 📊 Reportes y Análisis
- ✅ Reportes de ventas (diario, semanal, mensual)
- ✅ Análisis de productos más vendidos
- ✅ Márgenes de contribución
- ✅ Comisiones escalonadas por vendedor
- ✅ Gráficos interactivos con Recharts
- ✅ Exportación a PDF y Excel
- ✅ Envío automático por email
- ✅ 6 tareas programadas con cron

### ⚙️ Configuración Avanzada
- ✅ Información de la empresa y parámetros tributarios
- ✅ Configuración SMTP para envío de correos
- ✅ Gestión de impresoras (térmica, láser, matricial)
- ✅ Sistema de permisos granular (RBAC)
- ✅ Integración con WhatsApp (4 proveedores soportados)
- ✅ Modo offline con sincronización automática
- ✅ **Backups automáticos de base de datos** ⭐

### 🔒 Seguridad
- ✅ Autenticación JWT
- ✅ Encriptación AES-256-CBC para datos sensibles
- ✅ Control de acceso basado en roles
- ✅ Clave maestra de seguridad
- ✅ Auditoría completa de operaciones
- ✅ Validación exhaustiva de datos

---

## 📦 Requisitos

### Software Requerido

- **Node.js** 16.0.0 o superior
- **MySQL** 8.0 o superior
- **npm** 7.0.0 o superior

### Recomendado

- **Docker** y **Docker Compose** (para despliegue fácil)
- **Git** (para control de versiones)

### Recursos Mínimos

- **RAM:** 2 GB mínimo, 4 GB recomendado
- **Disco:** 5 GB disponibles
- **CPU:** 2 cores mínimo

---

## 🚀 Instalación Rápida

### Opción 1: Script Automatizado (Recomendado)

```bash
# Clonar repositorio
git clone https://github.com/tu-usuario/opticas-system.git
cd opticas-system

# Ejecutar instalación automática
chmod +x install.sh
./install.sh
```

El script instalará automáticamente:
- Base de datos con todas las tablas
- Dependencias del backend y frontend
- Variables de entorno configuradas
- Usuario administrador
- Directorios necesarios

### Opción 2: Docker Compose

```bash
# Crear archivo .env
cp .env.example .env

# Editar variables (opcional)
nano .env

# Iniciar contenedores
docker-compose up -d

# Acceder a: http://localhost
```

### Opción 3: Manual

Ver [INTEGRACION-FINAL-README.md](docs/INTEGRACION-FINAL-README.md) para instalación manual paso a paso.

---

## 📂 Módulos

### 1. Módulo de Caja y Tesorería
**22 archivos | 13 endpoints API | 11 componentes React**

Gestión completa de caja con apertura, cierre, movimientos y reportes.

[📖 Ver documentación completa](docs/MODULO-CAJA-TESORERIA-README.md)

### 2. Módulo de Almacén y Stock
**12 archivos | 10+ endpoints API | 7 componentes React**

Control de inventario con Kardex, alertas y importación Excel.

[📖 Ver documentación completa](docs/MODULO-ALMACEN-RESUMEN.md)

### 3. Módulo de Reportes Generales
**14 archivos | 8 endpoints API | 6 componentes React**

Reportes avanzados con gráficos, exportación y envío automático.

[📖 Ver documentación completa](docs/MODULO-REPORTES-README.md)

### 4. Módulo de Configuración
**6 archivos | 25+ endpoints API | Configuración completa**

Centro de control con SMTP, impresoras, permisos, WhatsApp y backups.

[📖 Ver documentación completa](docs/MODULO-CONFIGURACION-README.md)

---

## 🛠️ Tecnologías

### Backend
- **Node.js** - Entorno de ejecución
- **Express** - Framework web
- **MySQL** - Base de datos
- **Sequelize** - ORM
- **JWT** - Autenticación
- **bcrypt** - Encriptación de contraseñas
- **PDFKit** - Generación de PDFs
- **ExcelJS** - Exportación a Excel
- **Nodemailer** - Envío de correos
- **node-cron** - Tareas programadas
- **Axios** - Cliente HTTP

### Frontend
- **React** 18 - Framework UI
- **TailwindCSS** - Estilos
- **Recharts** - Gráficos interactivos
- **Axios** - Peticiones HTTP
- **React Router** - Navegación
- **Context API** - Estado global

### DevOps
- **Docker** - Contenedorización
- **Docker Compose** - Orquestación
- **Nginx** - Reverse proxy
- **MySQL** - Base de datos en contenedor

---

## 📚 Documentación

### Documentación de Módulos
- [Módulo Caja y Tesorería](docs/MODULO-CAJA-TESORERIA-README.md)
- [Módulo Almacén y Stock](docs/MODULO-ALMACEN-RESUMEN.md)
- [Módulo de Reportes](docs/MODULO-REPORTES-README.md)
- [Módulo de Configuración](docs/MODULO-CONFIGURACION-README.md)

### Guías de Integración
- [Integración Final](docs/INTEGRACION-FINAL-README.md) - Guía completa de instalación y despliegue
- [Guía de Integración Almacén](docs/MODULO-ALMACEN-GUIA-INTEGRACION.md)

### API
- [Documentación de API](#) - Próximamente
- [Colección Postman](#) - Próximamente

---

## 🖼️ Screenshots

### Dashboard Principal
<img src="docs/screenshots/dashboard.png" alt="Dashboard" width="800">

### Módulo de Caja
<img src="docs/screenshots/caja.png" alt="Caja" width="800">

### Reportes con Gráficos
<img src="docs/screenshots/reportes.png" alt="Reportes" width="800">

---

## 📊 Estadísticas del Proyecto

```
📦 Módulos:               4 módulos empresariales
📁 Archivos:              57 archivos
💻 Líneas de código:      ~17,000 líneas
🔌 Endpoints API:         65+ endpoints
⚛️  Componentes React:     30+ componentes
🗄️  Tablas BD:            38 tablas
📖 Documentación:         6 documentos completos
```

---

## 🗺️ Roadmap

### Versión 4.0 (Actual) ✅
- [x] Módulo de Caja y Tesorería
- [x] Módulo de Almacén y Stock
- [x] Módulo de Reportes
- [x] Módulo de Configuración
- [x] Integración completa
- [x] Backups automáticos
- [x] Docker Compose

### Versión 4.1 (Próximamente)
- [ ] Dashboard mejorado con widgets personalizables
- [ ] App móvil con React Native
- [ ] Sistema de notificaciones push
- [ ] Módulo de Clientes CRM
- [ ] Módulo de Graduaciones y Recetas

### Versión 4.2 (Futuro)
- [ ] Inteligencia Artificial para predicción de stock
- [ ] Integración con SUNAT (facturación electrónica)
- [ ] Multi-tenant (múltiples empresas)
- [ ] API pública con documentación Swagger
- [ ] PWA (Progressive Web App)

---

## 🤝 Contribuir

¡Las contribuciones son bienvenidas!

### Cómo Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

### Reporte de Bugs

Si encuentras un bug, por favor abre un [issue](https://github.com/tu-usuario/opticas-system/issues) con:
- Descripción del problema
- Pasos para reproducir
- Comportamiento esperado vs actual
- Screenshots si es posible
- Información del sistema

---

## 📄 Licencia

Este proyecto es propietario y confidencial. Todos los derechos reservados.

```
Copyright (c) 2025 Sistema de Gestión Ópticas
Todos los derechos reservados.

El uso, copia, modificación o distribución de este software
está estrictamente prohibido sin autorización previa por escrito.
```

---

## 👥 Equipo

**Desarrollado por:**
- Sistema desarrollado con Inteligencia Artificial
- Arquitectura y diseño: IA
- Implementación: IA
- Documentación: IA

---

## 📞 Soporte

¿Necesitas ayuda?

- 📧 Email: soporte@opticassystem.com
- 💬 Discord: [Únete a nuestro servidor](#)
- 📚 Wiki: [Documentación completa](#)
- 🐛 Issues: [Reportar bug](https://github.com/tu-usuario/opticas-system/issues)

---

## 🙏 Agradecimientos

- A la comunidad de Node.js
- A los desarrolladores de React
- A todos los que contribuyen con librerías open source

---

<div align="center">

**[⬆ Volver arriba](#-sistema-de-gestión-para-ópticas)**

Hecho con ❤️ para ópticas modernas

**Versión 4.0.0** | **Enero 2025**

</div>
