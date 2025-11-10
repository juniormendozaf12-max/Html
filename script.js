// ============================================
// DATOS DE EJEMPLO (Simulación de base de datos)
// ============================================
let productos = [
    { id: 1, nombre: 'Lentes Ray-Ban Aviator', precio: 450, stock: 25, categoria: 'Lentes', emoji: '🕶️' },
    { id: 2, nombre: 'Montura Oakley Sport', precio: 380, stock: 15, categoria: 'Monturas', emoji: '👓' },
    { id: 3, nombre: 'Lentes Progresivos', precio: 650, stock: 8, categoria: 'Lentes', emoji: '🔬' },
    { id: 4, nombre: 'Gafas de Sol Polarizadas', precio: 320, stock: 30, categoria: 'Lentes', emoji: '😎' },
    { id: 5, nombre: 'Montura Infantil', precio: 180, stock: 3, categoria: 'Monturas', emoji: '👶' },
    { id: 6, nombre: 'Lentes Blue Light', precio: 280, stock: 20, categoria: 'Lentes', emoji: '💻' },
    { id: 7, nombre: 'Kit de Limpieza', precio: 45, stock: 50, categoria: 'Accesorios', emoji: '🧼' },
    { id: 8, nombre: 'Estuche Premium', precio: 65, stock: 35, categoria: 'Accesorios', emoji: '👜' }
];

let ventas = [];
let alertasBajoStock = [];

// ============================================
// INICIALIZACIÓN
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    cargarProductos();
    actualizarEstadisticas();
    cargarAlertas();
    mostrarToast('¡Bienvenido al Sistema de Gestión Óptica!', 'success');
});

// ============================================
// CARGAR PRODUCTOS EN EL GRID
// ============================================
function cargarProductos(filtro = '') {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = '';

    const productosFiltrados = productos.filter(p =>
        p.nombre.toLowerCase().includes(filtro.toLowerCase())
    );

    productosFiltrados.forEach(producto => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.onclick = () => verDetalleProducto(producto.id);

        const stockClass = producto.stock < 10 ? 'low' : 'high';

        card.innerHTML = `
            <div class="product-image">${producto.emoji}</div>
            <div class="product-info">
                <h3>${producto.nombre}</h3>
                <div class="product-price">S/ ${producto.precio.toFixed(2)}</div>
                <div class="product-stock">
                    Stock: <span class="stock-badge ${stockClass}">${producto.stock} unid.</span>
                </div>
            </div>
        `;

        grid.appendChild(card);
    });
}

// ============================================
// BUSCAR PRODUCTOS
// ============================================
function buscarProductos() {
    const input = document.getElementById('searchInput');
    cargarProductos(input.value);
}

// ============================================
// ACTUALIZAR ESTADÍSTICAS
// ============================================
function actualizarEstadisticas() {
    // Calcular ventas del día (simulado)
    const ventasHoy = ventas.reduce((sum, v) => sum + v.total, 0);
    document.getElementById('ventasHoy').textContent = `S/ ${ventasHoy.toFixed(2)}`;

    // Total de productos
    const totalProductos = productos.reduce((sum, p) => sum + p.stock, 0);
    document.getElementById('productos').textContent = totalProductos;

    // Clientes activos (simulado)
    document.getElementById('clientes').textContent = '142';

    // Alertas de stock bajo
    alertasBajoStock = productos.filter(p => p.stock < 10);
    document.getElementById('alertas').textContent = alertasBajoStock.length;
}

// ============================================
// CARGAR ALERTAS
// ============================================
function cargarAlertas() {
    const container = document.getElementById('alertasContainer');
    container.innerHTML = '';

    if (alertasBajoStock.length === 0) {
        alertasBajoStock = productos.filter(p => p.stock < 10);
    }

    if (alertasBajoStock.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--gray);">No hay alertas pendientes</p>';
        return;
    }

    alertasBajoStock.forEach(producto => {
        const alert = document.createElement('div');
        alert.className = producto.stock < 5 ? 'alert-item danger' : 'alert-item warning';
        alert.innerHTML = `
            <span class="alert-icon">${producto.emoji}</span>
            <div class="alert-text">
                <strong>${producto.nombre}</strong><br>
                Stock bajo: ${producto.stock} unidades
            </div>
        `;
        container.appendChild(alert);
    });
}

// ============================================
// MODAL - ABRIR Y CERRAR
// ============================================
function abrirModal(tipo) {
    const modal = document.getElementById('modal');
    const title = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');

    let contenido = '';

    switch(tipo) {
        case 'nuevaVenta':
            title.textContent = '🛒 Nueva Venta';
            contenido = `
                <form onsubmit="procesarVenta(event)">
                    <div class="form-group">
                        <label>Producto</label>
                        <select id="productoVenta" required>
                            <option value="">Seleccionar producto...</option>
                            ${productos.map(p => `<option value="${p.id}">${p.nombre} - S/ ${p.precio}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Cantidad</label>
                        <input type="number" id="cantidadVenta" min="1" value="1" required>
                    </div>
                    <div class="form-group">
                        <label>Cliente</label>
                        <input type="text" id="clienteVenta" placeholder="Nombre del cliente" required>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%;">Procesar Venta</button>
                </form>
            `;
            break;

        case 'nuevoProducto':
            title.textContent = '📦 Agregar Producto';
            contenido = `
                <form onsubmit="agregarProducto(event)">
                    <div class="form-group">
                        <label>Nombre del Producto</label>
                        <input type="text" id="nombreProducto" required>
                    </div>
                    <div class="form-group">
                        <label>Precio (S/)</label>
                        <input type="number" id="precioProducto" step="0.01" required>
                    </div>
                    <div class="form-group">
                        <label>Stock Inicial</label>
                        <input type="number" id="stockProducto" required>
                    </div>
                    <div class="form-group">
                        <label>Categoría</label>
                        <select id="categoriaProducto" required>
                            <option value="Lentes">Lentes</option>
                            <option value="Monturas">Monturas</option>
                            <option value="Accesorios">Accesorios</option>
                        </select>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%;">Agregar Producto</button>
                </form>
            `;
            break;
    }

    body.innerHTML = contenido;
    modal.classList.add('active');
}

function cerrarModal() {
    const modal = document.getElementById('modal');
    modal.classList.remove('active');
}

// Cerrar modal al hacer clic fuera
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('modal').addEventListener('click', function(e) {
        if (e.target === this) {
            cerrarModal();
        }
    });
});

// ============================================
// PROCESAR VENTA
// ============================================
function procesarVenta(event) {
    event.preventDefault();

    const productoId = parseInt(document.getElementById('productoVenta').value);
    const cantidad = parseInt(document.getElementById('cantidadVenta').value);
    const cliente = document.getElementById('clienteVenta').value;

    const producto = productos.find(p => p.id === productoId);

    if (!producto) {
        mostrarToast('Producto no encontrado', 'error');
        return;
    }

    if (producto.stock < cantidad) {
        mostrarToast('Stock insuficiente', 'error');
        return;
    }

    // Reducir stock
    producto.stock -= cantidad;

    // Registrar venta
    const venta = {
        id: ventas.length + 1,
        producto: producto.nombre,
        cantidad: cantidad,
        precio_unitario: producto.precio,
        total: producto.precio * cantidad,
        cliente: cliente,
        fecha: new Date().toISOString()
    };
    ventas.push(venta);

    // Actualizar interfaz
    cargarProductos();
    actualizarEstadisticas();
    cargarAlertas();

    cerrarModal();
    mostrarToast(`Venta registrada: ${cantidad}x ${producto.nombre} - S/ ${venta.total.toFixed(2)}`, 'success');
}

// ============================================
// AGREGAR PRODUCTO
// ============================================
function agregarProducto(event) {
    event.preventDefault();

    const nombre = document.getElementById('nombreProducto').value;
    const precio = parseFloat(document.getElementById('precioProducto').value);
    const stock = parseInt(document.getElementById('stockProducto').value);
    const categoria = document.getElementById('categoriaProducto').value;

    const emojis = {
        'Lentes': '🕶️',
        'Monturas': '👓',
        'Accesorios': '🎁'
    };

    const nuevoProducto = {
        id: productos.length + 1,
        nombre: nombre,
        precio: precio,
        stock: stock,
        categoria: categoria,
        emoji: emojis[categoria] || '📦'
    };

    productos.push(nuevoProducto);

    cargarProductos();
    actualizarEstadisticas();
    cargarAlertas();

    cerrarModal();
    mostrarToast(`Producto agregado: ${nombre}`, 'success');
}

// ============================================
// VER DETALLE DE PRODUCTO
// ============================================
function verDetalleProducto(id) {
    const producto = productos.find(p => p.id === id);
    if (!producto) return;

    const modal = document.getElementById('modal');
    const title = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');

    title.textContent = `${producto.emoji} ${producto.nombre}`;
    body.innerHTML = `
        <div style="text-align: center;">
            <div style="font-size: 80px; margin-bottom: 20px;">${producto.emoji}</div>
            <h2 style="color: var(--dark); margin-bottom: 10px;">${producto.nombre}</h2>
            <div style="font-size: 32px; color: var(--primary); font-weight: 700; margin-bottom: 15px;">
                S/ ${producto.precio.toFixed(2)}
            </div>
            <div style="margin-bottom: 20px;">
                <span class="stock-badge ${producto.stock < 10 ? 'low' : 'high'}">
                    Stock: ${producto.stock} unidades
                </span>
            </div>
            <div style="padding: 15px; background: var(--light); border-radius: 10px; margin-bottom: 20px;">
                <p style="color: var(--gray); font-size: 14px; margin: 0;">Categoría: ${producto.categoria}</p>
            </div>
            <button class="btn btn-primary" onclick="venderProducto(${producto.id})" style="width: 100%;">
                🛒 Vender Producto
            </button>
        </div>
    `;

    modal.classList.add('active');
}

// ============================================
// VENDER PRODUCTO (DESDE DETALLE)
// ============================================
function venderProducto(id) {
    cerrarModal();
    setTimeout(() => {
        abrirModal('nuevaVenta');
        document.getElementById('productoVenta').value = id;
    }, 300);
}

// ============================================
// OTRAS ACCIONES
// ============================================
function abrirCaja() {
    mostrarToast('Abriendo módulo de Caja...', 'success');
    setTimeout(() => {
        alert('🏦 Módulo de Caja y Tesorería\n\nFuncionalidad en desarrollo...');
    }, 500);
}

function verReportes() {
    mostrarToast('Cargando reportes...', 'success');
    setTimeout(() => {
        const ventasTotal = ventas.reduce((sum, v) => sum + v.total, 0);
        alert(`📊 REPORTES DEL SISTEMA\n\n` +
              `Ventas totales: S/ ${ventasTotal.toFixed(2)}\n` +
              `Número de ventas: ${ventas.length}\n` +
              `Productos en stock: ${productos.reduce((sum, p) => sum + p.stock, 0)}\n` +
              `Alertas pendientes: ${alertasBajoStock.length}`);
    }, 500);
}

function gestionarInventario() {
    mostrarToast('Abriendo gestión de inventario...', 'success');
    setTimeout(() => {
        alert('📋 Gestión de Inventario\n\nFuncionalidad en desarrollo...');
    }, 500);
}

function logout() {
    if (confirm('¿Está seguro que desea cerrar sesión?')) {
        mostrarToast('Cerrando sesión...', 'success');
        setTimeout(() => {
            alert('👋 Sesión cerrada. ¡Hasta pronto!');
            location.reload();
        }, 1000);
    }
}

// ============================================
// SISTEMA DE NOTIFICACIONES TOAST
// ============================================
function mostrarToast(mensaje, tipo = 'success') {
    // Eliminar toast anterior si existe
    const toastAnterior = document.querySelector('.toast');
    if (toastAnterior) {
        toastAnterior.remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast ${tipo}`;

    const icon = tipo === 'success' ? '✅' : '❌';

    toast.innerHTML = `
        <span class="toast-icon">${icon}</span>
        <div class="toast-text">${mensaje}</div>
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideDown 0.3s ease-out reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ============================================
// SIMULACIÓN DE DATOS EN TIEMPO REAL
// ============================================
setInterval(() => {
    // Actualizar ventas del día con efecto de contador
    const ventasElement = document.getElementById('ventasHoy');
    const ventasActual = parseFloat(ventasElement.textContent.replace('S/ ', ''));
    const incremento = Math.random() * 50;
    ventasElement.textContent = `S/ ${(ventasActual + incremento).toFixed(2)}`;
}, 5000);
