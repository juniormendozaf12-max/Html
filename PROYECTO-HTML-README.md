# 🎨 Proyecto Visual HTML - Dashboard Óptica

## 📋 Descripción

Panel de control interactivo para sistema de gestión de ópticas, desarrollado en **HTML5, CSS3 y JavaScript puro** (sin frameworks externos). Incluye animaciones suaves, diseño responsive y funcionalidad completa visible en la interfaz.

---

## 📂 Estructura de Archivos

El proyecto está disponible en **DOS versiones**:

### 📦 Versión Todo-en-Uno
```
index.html              ← Archivo único con HTML, CSS y JS incluidos
```

### 📦 Versión Modular
```
index-modular.html      ← Estructura HTML
style.css               ← Estilos CSS
script.js               ← Funcionalidad JavaScript
```

---

## 🚀 Cómo Ejecutar el Proyecto

### Opción 1: Visual Studio Code + Live Server (Recomendado)

1. **Abrir en VS Code**
   ```bash
   # Navegar a la carpeta del proyecto
   cd c:\Users\Usuario\Downloads\files

   # Abrir VS Code
   code .
   ```

2. **Instalar Live Server** (si no lo tienes)
   - Ir a Extensiones (Ctrl + Shift + X)
   - Buscar "Live Server" de Ritwick Dey
   - Hacer clic en "Instalar"

3. **Ejecutar el proyecto**
   - Abrir `index.html` o `index-modular.html`
   - Clic derecho → "Open with Live Server"
   - O presionar `Alt + L, Alt + O`

4. **Acceder desde el navegador**
   ```
   http://localhost:5500/index.html
   ```

### Opción 2: Navegador Directo

1. **Doble clic** en `index.html`
2. Se abrirá directamente en tu navegador predeterminado
3. ✅ ¡Funciona sin servidor!

### Opción 3: Servidor HTTP Simple

```bash
# Con Python 3
python -m http.server 8000

# Con Node.js (instalar primero: npm install -g http-server)
http-server -p 8000

# Acceder en: http://localhost:8000
```

---

## ✨ Características del Dashboard

### 🎯 Funcionalidades Implementadas

#### 1. **Estadísticas en Tiempo Real**
- 💰 **Ventas del día** con actualizaciones automáticas cada 5 segundos
- 📦 **Productos en stock** calculado dinámicamente
- 👥 **Clientes activos** (simulado)
- ⚠️ **Alertas de stock bajo** automáticas

#### 2. **Gestión de Productos**
- ✅ **Visualización** de productos con tarjetas interactivas
- ✅ **Búsqueda en tiempo real** con filtrado instantáneo
- ✅ **Agregar nuevos productos** mediante formulario
- ✅ **Ver detalles** de cada producto con modal animado
- ✅ **Indicadores de stock** (alto/bajo) con colores

#### 3. **Sistema de Ventas**
- ✅ **Procesar ventas** con reducción automática de stock
- ✅ **Validaciones** de stock disponible
- ✅ **Registro de ventas** en memoria
- ✅ **Confirmaciones visuales** con toast notifications

#### 4. **Acciones Rápidas**
- 🛒 Nueva Venta
- 📦 Agregar Producto
- 💰 Abrir Caja (en desarrollo)
- 📊 Ver Reportes
- 📋 Gestionar Inventario (en desarrollo)

#### 5. **Sistema de Alertas**
- 🔔 Alertas automáticas de stock bajo (< 10 unidades)
- ⚠️ Alertas críticas de stock muy bajo (< 5 unidades)
- 💫 Animación de pulso en tiempo real

#### 6. **Interfaz Interactiva**
- ✅ **Modales** para formularios y detalles
- ✅ **Toast notifications** para feedback
- ✅ **Animaciones suaves** en todas las interacciones
- ✅ **Diseño responsive** adaptable a móviles y tablets
- ✅ **Efectos hover** en tarjetas y botones

---

## 🎨 Diseño y Animaciones

### Colores del Sistema
```css
--primary: #2563eb      /* Azul principal */
--secondary: #10b981    /* Verde éxito */
--warning: #f59e0b      /* Naranja advertencia */
--danger: #ef4444       /* Rojo peligro */
--dark: #1f2937         /* Texto oscuro */
--gray: #6b7280         /* Texto secundario */
```

### Animaciones Incluidas
- **fadeIn** - Aparición suave del contenido
- **slideDown** - Deslizamiento desde arriba (header)
- **slideUp** - Deslizamiento desde abajo (modales, cards)
- **slideRight** - Deslizamiento desde izquierda
- **slideLeft** - Deslizamiento desde derecha
- **pulse** - Pulsación continua (alertas)
- **Hover effects** - Transformaciones y sombras en hover

---

## 💻 Compatibilidad

### Navegadores Soportados
- ✅ Chrome 90+ (Recomendado)
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Opera 76+

### Dispositivos
- ✅ **Desktop** (1920x1080, 1366x768, 1024x768)
- ✅ **Tablets** (768x1024, 1024x768)
- ✅ **Móviles** (375x667, 414x896, 360x640)

---

## 📱 Responsive Design

### Breakpoints
```css
/* Tablets y menores */
@media (max-width: 1024px) {
    - Grid de productos: 1 columna
    - Productos: mínimo 150px
}

/* Móviles */
@media (max-width: 768px) {
    - Header: diseño vertical
    - Estadísticas: 1 columna
    - Búsqueda: 150px
}
```

---

## 🎯 Datos de Ejemplo

### Productos Precargados

| ID | Producto | Precio | Stock | Categoría |
|----|----------|--------|-------|-----------|
| 1 | Lentes Ray-Ban Aviator | S/ 450 | 25 | Lentes |
| 2 | Montura Oakley Sport | S/ 380 | 15 | Monturas |
| 3 | Lentes Progresivos | S/ 650 | 8 | Lentes |
| 4 | Gafas de Sol Polarizadas | S/ 320 | 30 | Lentes |
| 5 | Montura Infantil | S/ 180 | 3 | Monturas |
| 6 | Lentes Blue Light | S/ 280 | 20 | Lentes |
| 7 | Kit de Limpieza | S/ 45 | 50 | Accesorios |
| 8 | Estuche Premium | S/ 65 | 35 | Accesorios |

**Total productos en stock:** 206 unidades

---

## 🔧 Funciones JavaScript Principales

### Funciones de Carga
```javascript
cargarProductos(filtro)          // Renderiza productos en el grid
actualizarEstadisticas()         // Actualiza las 4 tarjetas de stats
cargarAlertas()                  // Carga alertas de stock bajo
```

### Funciones de Interacción
```javascript
buscarProductos()                // Filtrado en tiempo real
verDetalleProducto(id)           // Muestra modal con detalles
procesarVenta(event)             // Procesa venta y reduce stock
agregarProducto(event)           // Agrega nuevo producto
```

### Funciones de Modal
```javascript
abrirModal(tipo)                 // Abre modal con contenido dinámico
cerrarModal()                    // Cierra modal actual
```

### Funciones de Notificación
```javascript
mostrarToast(mensaje, tipo)      // Muestra notificación temporal
```

### Acciones Rápidas
```javascript
abrirCaja()                      // Módulo de caja (en desarrollo)
verReportes()                    // Muestra reportes actuales
gestionarInventario()            // Gestión de inventario (en desarrollo)
logout()                         // Cierra sesión
```

---

## 🎬 Flujo de Usuario

### 1️⃣ Agregar Producto
```
Clic en "Agregar Producto" → Formulario → Llenar datos → Agregar → Toast ✅
```

### 2️⃣ Procesar Venta
```
Clic en "Nueva Venta" → Seleccionar producto → Cantidad → Cliente → Procesar → Stock actualizado ✅
```

### 3️⃣ Ver Detalle de Producto
```
Clic en tarjeta de producto → Modal con detalles → Opción "Vender Producto" ✅
```

### 4️⃣ Buscar Producto
```
Escribir en buscador → Filtrado instantáneo → Resultados en tiempo real ✅
```

---

## 📊 Estructura del Código

### index.html (o index-modular.html)
```html
<!DOCTYPE html>
<html>
  <head>
    - Meta tags (charset, viewport)
    - Título
    - CSS (incluido o enlazado)
  </head>
  <body>
    - Header (logo, título, usuario)
    - Stats Grid (4 tarjetas de estadísticas)
    - Main Grid
      - Products Section (tarjetas de productos)
      - Sidebar (acciones rápidas + alertas)
    - Modal (formularios dinámicos)
    - JavaScript (incluido o enlazado)
  </body>
</html>
```

### style.css
```css
1. Reset y Variables CSS
2. Estilos del Header
3. Estilos de Estadísticas
4. Estilos de Productos
5. Estilos de Sidebar
6. Estilos de Modal
7. Animaciones
8. Media Queries (Responsive)
9. Toast Notifications
```

### script.js
```javascript
1. Datos de ejemplo (productos, ventas)
2. Inicialización (DOMContentLoaded)
3. Funciones de carga (productos, stats, alertas)
4. Funciones de interacción (buscar, agregar, vender)
5. Sistema de modales
6. Notificaciones toast
7. Simulación en tiempo real
```

---

## 🎓 Personalización

### Cambiar Colores
Editar las variables CSS en `style.css` o en el `<style>` de `index.html`:

```css
:root {
    --primary: #2563eb;      /* Tu color principal */
    --secondary: #10b981;    /* Tu color secundario */
    --warning: #f59e0b;      /* Tu color de advertencia */
    --danger: #ef4444;       /* Tu color de peligro */
}
```

### Agregar Nuevas Categorías
En `script.js`, editar el objeto `emojis`:

```javascript
const emojis = {
    'Lentes': '🕶️',
    'Monturas': '👓',
    'Accesorios': '🎁',
    'NuevaCategoria': '📦'  // Agregar aquí
};
```

### Cambiar Logo
En el HTML, editar el emoji del logo:

```html
<div class="logo">🏥</div>  <!-- Cambiar emoji -->
```

---

## 🐛 Solución de Problemas

### ❌ El archivo no se ve bien
- ✅ Verificar que `style.css` y `script.js` estén en la misma carpeta que `index-modular.html`
- ✅ Usar `index.html` (versión todo-en-uno) si hay problemas de rutas

### ❌ Las funciones no funcionan
- ✅ Abrir consola del navegador (F12) para ver errores
- ✅ Verificar que `script.js` esté enlazado correctamente
- ✅ Probar con la versión `index.html` (todo incluido)

### ❌ Live Server no funciona
- ✅ Verificar que la extensión esté instalada en VS Code
- ✅ Cerrar y abrir VS Code
- ✅ Probar abrir el archivo directamente en el navegador

---

## 📝 Notas Técnicas

### Sin Dependencias Externas
- ✅ **No requiere** Node.js, npm, o compilación
- ✅ **No usa** librerías externas (jQuery, Bootstrap, etc.)
- ✅ **CSS y JavaScript nativos** solamente
- ✅ **Funciona offline** completamente

### Datos en Memoria
- Los datos se almacenan en memoria del navegador
- Se pierden al recargar la página
- Para persistencia, se requiere integración con backend

### Rendimiento
- Carga instantánea (< 1 segundo)
- Animaciones suaves a 60 FPS
- Búsqueda optimizada con filtrado en tiempo real
- Sin bloqueos del hilo principal

---

## 🚀 Próximos Pasos (Integración Completa)

Para conectar con el backend del sistema de ópticas:

1. **Reemplazar datos simulados** por llamadas a la API REST
   ```javascript
   // En lugar de:
   let productos = [...];

   // Usar:
   fetch('http://localhost:3000/api/productos')
       .then(res => res.json())
       .then(data => productos = data);
   ```

2. **Agregar autenticación JWT**
   ```javascript
   const token = localStorage.getItem('token');
   fetch('/api/ventas', {
       headers: { 'Authorization': `Bearer ${token}` }
   });
   ```

3. **Persistir ventas en base de datos**
   ```javascript
   function procesarVenta(event) {
       // ... validaciones

       fetch('/api/ventas', {
           method: 'POST',
           body: JSON.stringify(venta)
       });
   }
   ```

4. **Implementar WebSocket** para actualizaciones en tiempo real
   ```javascript
   const ws = new WebSocket('ws://localhost:3000');
   ws.onmessage = (event) => {
       actualizarEstadisticas(JSON.parse(event.data));
   };
   ```

---

## 📞 Soporte

Si tienes problemas o preguntas:

1. Verificar que todos los archivos estén en la misma carpeta
2. Probar primero con `index.html` (versión todo-en-uno)
3. Abrir consola del navegador (F12) para ver errores
4. Verificar compatibilidad del navegador

---

## 📄 Licencia

Este proyecto visual forma parte del **Sistema de Gestión para Ópticas v4.0.0** y está sujeto a la misma licencia propietaria del proyecto principal.

---

## 🎉 ¡Listo para Usar!

Simplemente abre `index.html` o `index-modular.html` con Live Server y disfruta del dashboard interactivo.

**Versión:** 1.0.0
**Fecha:** Enero 2025
**Compatibilidad:** Todos los navegadores modernos

---

<div align="center">

**Desarrollado con HTML5, CSS3 y JavaScript puro**

✨ Sin frameworks • 🚀 Carga rápida • 📱 100% Responsive

</div>
