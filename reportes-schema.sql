-- ============================================
-- MÓDULO: REPORTES GENERALES
-- Base de Datos: opticas_db
-- Descripción: Vistas y procedimientos para reportes
-- ============================================

USE opticas_db;

-- ============================================
-- TABLA: Configuración de Reportes
-- ============================================

CREATE TABLE IF NOT EXISTS configuracion_reportes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tipo_reporte ENUM('VENTAS_DIARIAS', 'VENTAS_SEMANALES', 'VENTAS_MENSUALES', 'PRODUCTOS', 'COMISIONES', 'ESTADO_CUENTA') NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    frecuencia ENUM('DIARIA', 'SEMANAL', 'MENSUAL', 'MANUAL') DEFAULT 'MANUAL',
    hora_envio TIME DEFAULT '18:00:00',
    destinatarios TEXT COMMENT 'Emails separados por coma',
    formato ENUM('PDF', 'EXCEL', 'AMBOS') DEFAULT 'PDF',
    incluir_graficos BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: Historial de Reportes Generados
-- ============================================

CREATE TABLE IF NOT EXISTS historial_reportes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tipo_reporte VARCHAR(50) NOT NULL,
    periodo_inicio DATE NOT NULL,
    periodo_fin DATE NOT NULL,
    generado_por INT,
    fecha_generacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    formato ENUM('PDF', 'EXCEL') NOT NULL,
    ruta_archivo VARCHAR(255),
    enviado_por_email BOOLEAN DEFAULT FALSE,
    destinatarios TEXT,
    estado ENUM('GENERADO', 'ENVIADO', 'ERROR') DEFAULT 'GENERADO',
    parametros JSON COMMENT 'Filtros aplicados',
    FOREIGN KEY (generado_por) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- VISTA: Resumen de Ventas Diarias
-- ============================================

CREATE OR REPLACE VIEW v_ventas_diarias AS
SELECT
    DATE(v.fecha_emision) as fecha,
    e.id as establecimiento_id,
    e.nombre as establecimiento,
    u.id as vendedor_id,
    CONCAT(u.nombres, ' ', u.apellidos) as vendedor,
    COUNT(DISTINCT v.id) as total_documentos,
    SUM(v.cantidad) as total_items,
    SUM(v.subtotal) as subtotal,
    SUM(v.descuento) as descuento,
    SUM(v.igv) as igv,
    SUM(v.total) as total,
    SUM(CASE WHEN v.estado_pago = 'PAGADO' THEN v.total ELSE 0 END) as total_cobrado,
    SUM(CASE WHEN v.estado_pago = 'PENDIENTE' THEN v.total ELSE 0 END) as total_pendiente,
    SUM(CASE WHEN v.tipo_comprobante = 'BOLETA' THEN v.total ELSE 0 END) as total_boletas,
    SUM(CASE WHEN v.tipo_comprobante = 'FACTURA' THEN v.total ELSE 0 END) as total_facturas,
    COUNT(DISTINCT v.cliente_id) as clientes_atendidos
FROM ventas v
INNER JOIN usuarios u ON v.usuario_id = u.id
LEFT JOIN establecimientos e ON v.establecimiento_id = e.id
WHERE v.anulado = FALSE
GROUP BY DATE(v.fecha_emision), e.id, u.id;

-- ============================================
-- VISTA: Productos Más Vendidos
-- ============================================

CREATE OR REPLACE VIEW v_productos_vendidos AS
SELECT
    p.id as producto_id,
    p.codigo,
    p.descripcion,
    p.marca,
    c.nombre as categoria,
    COUNT(DISTINCT dv.venta_id) as numero_ventas,
    SUM(dv.cantidad) as cantidad_vendida,
    AVG(dv.precio_unitario) as precio_promedio,
    SUM(dv.subtotal) as subtotal,
    SUM(dv.descuento) as descuento_total,
    SUM(dv.total) as total_vendido,
    SUM(dv.cantidad * p.precio_compra) as costo_total,
    SUM(dv.total - (dv.cantidad * p.precio_compra)) as utilidad_bruta,
    ROUND(((SUM(dv.total) - SUM(dv.cantidad * p.precio_compra)) / SUM(dv.total)) * 100, 2) as margen_porcentaje,
    DATE(MAX(v.fecha_emision)) as ultima_venta
FROM detalle_ventas dv
INNER JOIN productos p ON dv.producto_id = p.id
INNER JOIN ventas v ON dv.venta_id = v.id
LEFT JOIN categorias c ON p.categoria_id = c.id
WHERE v.anulado = FALSE
GROUP BY p.id;

-- ============================================
-- VISTA: Margen de Contribución por Producto
-- ============================================

CREATE OR REPLACE VIEW v_margen_contribucion AS
SELECT
    p.id as producto_id,
    p.codigo,
    p.descripcion,
    p.categoria_id,
    c.nombre as categoria,
    p.precio_venta,
    p.precio_compra,
    (p.precio_venta - p.precio_compra) as utilidad_unitaria,
    ROUND(((p.precio_venta - p.precio_compra) / p.precio_venta) * 100, 2) as margen_porcentaje,
    p.stock_actual,
    (p.precio_venta - p.precio_compra) * p.stock_actual as utilidad_potencial,
    COALESCE(pv.cantidad_vendida, 0) as unidades_vendidas_periodo,
    COALESCE(pv.total_vendido, 0) as ingresos_periodo,
    COALESCE(pv.utilidad_bruta, 0) as utilidad_periodo
FROM productos p
LEFT JOIN categorias c ON p.categoria_id = c.id
LEFT JOIN v_productos_vendidos pv ON p.id = pv.producto_id
WHERE p.activo = TRUE;

-- ============================================
-- VISTA: Comisiones por Vendedor
-- ============================================

CREATE OR REPLACE VIEW v_comisiones_vendedor AS
SELECT
    u.id as vendedor_id,
    CONCAT(u.nombres, ' ', u.apellidos) as vendedor,
    DATE_FORMAT(v.fecha_emision, '%Y-%m') as periodo,
    COUNT(DISTINCT v.id) as total_ventas,
    SUM(v.total) as monto_vendido,
    SUM(v.cantidad) as items_vendidos,
    -- Comisión escalonada
    CASE
        WHEN SUM(v.total) >= 50000 THEN SUM(v.total) * 0.05 -- 5% si vende más de S/50,000
        WHEN SUM(v.total) >= 30000 THEN SUM(v.total) * 0.03 -- 3% si vende más de S/30,000
        WHEN SUM(v.total) >= 15000 THEN SUM(v.total) * 0.02 -- 2% si vende más de S/15,000
        ELSE SUM(v.total) * 0.01 -- 1% base
    END as comision_calculada,
    CASE
        WHEN SUM(v.total) >= 50000 THEN 5.00
        WHEN SUM(v.total) >= 30000 THEN 3.00
        WHEN SUM(v.total) >= 15000 THEN 2.00
        ELSE 1.00
    END as porcentaje_comision,
    AVG(v.total) as ticket_promedio,
    MAX(v.total) as venta_maxima,
    MIN(v.total) as venta_minima
FROM ventas v
INNER JOIN usuarios u ON v.usuario_id = u.id
WHERE v.anulado = FALSE
  AND v.estado_pago = 'PAGADO'
GROUP BY u.id, DATE_FORMAT(v.fecha_emision, '%Y-%m');

-- ============================================
-- VISTA: Estado de Cuenta de Clientes
-- ============================================

CREATE OR REPLACE VIEW v_estado_cuenta_clientes AS
SELECT
    c.id as cliente_id,
    c.tipo_documento,
    c.numero_documento,
    CASE
        WHEN c.tipo_cliente = 'PERSONA' THEN CONCAT(c.nombres, ' ', c.apellidos)
        ELSE c.razon_social
    END as cliente,
    c.email,
    c.telefono,
    c.limite_credito,
    COUNT(DISTINCT v.id) as total_compras,
    SUM(CASE WHEN v.estado_pago = 'PAGADO' THEN v.total ELSE 0 END) as total_pagado,
    SUM(CASE WHEN v.estado_pago = 'PENDIENTE' THEN v.total ELSE 0 END) as saldo_pendiente,
    SUM(v.total) as total_general,
    DATE(MAX(v.fecha_emision)) as ultima_compra,
    DATE(MIN(v.fecha_vencimiento)) as fecha_vencimiento_proximo,
    DATEDIFF(CURDATE(), MIN(v.fecha_vencimiento)) as dias_vencidos,
    CASE
        WHEN MIN(v.fecha_vencimiento) < CURDATE() THEN 'VENCIDO'
        WHEN DATEDIFF(MIN(v.fecha_vencimiento), CURDATE()) <= 7 THEN 'POR_VENCER'
        WHEN SUM(CASE WHEN v.estado_pago = 'PENDIENTE' THEN v.total ELSE 0 END) = 0 THEN 'AL_DIA'
        ELSE 'PENDIENTE'
    END as estado_cuenta
FROM clientes c
LEFT JOIN ventas v ON c.id = v.cliente_id AND v.anulado = FALSE
GROUP BY c.id
HAVING total_compras > 0;

-- ============================================
-- VISTA: Resumen Ejecutivo (Dashboard)
-- ============================================

CREATE OR REPLACE VIEW v_resumen_ejecutivo AS
SELECT
    DATE(v.fecha_emision) as fecha,
    COUNT(DISTINCT v.id) as total_ventas,
    SUM(v.total) as ingresos_totales,
    SUM(v.total - (v.cantidad * (SELECT AVG(precio_compra) FROM productos))) as utilidad_estimada,
    COUNT(DISTINCT v.cliente_id) as clientes_unicos,
    COUNT(DISTINCT v.usuario_id) as vendedores_activos,
    AVG(v.total) as ticket_promedio,
    SUM(v.cantidad) as items_vendidos,
    SUM(CASE WHEN v.estado_pago = 'PAGADO' THEN v.total ELSE 0 END) as cobrado,
    SUM(CASE WHEN v.estado_pago = 'PENDIENTE' THEN v.total ELSE 0 END) as por_cobrar
FROM ventas v
WHERE v.anulado = FALSE
GROUP BY DATE(v.fecha_emision);

-- ============================================
-- PROCEDIMIENTO: Reporte de Ventas por Periodo
-- ============================================

DELIMITER //

CREATE PROCEDURE sp_reporte_ventas_periodo(
    IN p_fecha_inicio DATE,
    IN p_fecha_fin DATE,
    IN p_establecimiento_id INT,
    IN p_vendedor_id INT
)
BEGIN
    SELECT
        v.id,
        v.codigo,
        v.tipo_comprobante,
        v.serie,
        v.numero,
        v.fecha_emision,
        CASE
            WHEN cl.tipo_cliente = 'PERSONA' THEN CONCAT(cl.nombres, ' ', cl.apellidos)
            ELSE cl.razon_social
        END as cliente,
        cl.numero_documento,
        CONCAT(u.nombres, ' ', u.apellidos) as vendedor,
        e.nombre as establecimiento,
        v.cantidad as items,
        v.subtotal,
        v.descuento,
        v.igv,
        v.total,
        v.estado_pago,
        v.metodo_pago,
        -- Calcular utilidad
        (v.total - (
            SELECT SUM(dv.cantidad * p.precio_compra)
            FROM detalle_ventas dv
            INNER JOIN productos p ON dv.producto_id = p.id
            WHERE dv.venta_id = v.id
        )) as utilidad_estimada
    FROM ventas v
    INNER JOIN clientes cl ON v.cliente_id = cl.id
    INNER JOIN usuarios u ON v.usuario_id = u.id
    LEFT JOIN establecimientos e ON v.establecimiento_id = e.id
    WHERE v.anulado = FALSE
      AND DATE(v.fecha_emision) BETWEEN p_fecha_inicio AND p_fecha_fin
      AND (p_establecimiento_id IS NULL OR v.establecimiento_id = p_establecimiento_id)
      AND (p_vendedor_id IS NULL OR v.usuario_id = p_vendedor_id)
    ORDER BY v.fecha_emision DESC;
END //

DELIMITER ;

-- ============================================
-- PROCEDIMIENTO: Top Productos del Periodo
-- ============================================

DELIMITER //

CREATE PROCEDURE sp_top_productos(
    IN p_fecha_inicio DATE,
    IN p_fecha_fin DATE,
    IN p_categoria_id INT,
    IN p_limite INT
)
BEGIN
    SELECT
        p.id,
        p.codigo,
        p.descripcion,
        p.marca,
        c.nombre as categoria,
        SUM(dv.cantidad) as cantidad_vendida,
        COUNT(DISTINCT dv.venta_id) as numero_ventas,
        SUM(dv.total) as total_vendido,
        AVG(dv.precio_unitario) as precio_promedio,
        -- Calcular utilidad
        (SUM(dv.total) - SUM(dv.cantidad * p.precio_compra)) as utilidad,
        ROUND(((SUM(dv.total) - SUM(dv.cantidad * p.precio_compra)) / SUM(dv.total)) * 100, 2) as margen_porcentaje
    FROM detalle_ventas dv
    INNER JOIN productos p ON dv.producto_id = p.id
    INNER JOIN ventas v ON dv.venta_id = v.id
    LEFT JOIN categorias c ON p.categoria_id = c.id
    WHERE v.anulado = FALSE
      AND DATE(v.fecha_emision) BETWEEN p_fecha_inicio AND p_fecha_fin
      AND (p_categoria_id IS NULL OR p.categoria_id = p_categoria_id)
    GROUP BY p.id
    ORDER BY cantidad_vendida DESC
    LIMIT p_limite;
END //

DELIMITER ;

-- ============================================
-- PROCEDIMIENTO: Reporte de Comisiones
-- ============================================

DELIMITER //

CREATE PROCEDURE sp_reporte_comisiones(
    IN p_periodo VARCHAR(7) -- Formato: YYYY-MM
)
BEGIN
    SELECT
        v.vendedor_id,
        v.vendedor,
        v.periodo,
        v.total_ventas,
        v.monto_vendido,
        v.items_vendidos,
        v.comision_calculada,
        v.porcentaje_comision,
        v.ticket_promedio,
        v.venta_maxima,
        v.venta_minima,
        -- Datos adicionales del vendedor
        u.email,
        u.telefono,
        e.nombre as establecimiento
    FROM v_comisiones_vendedor v
    INNER JOIN usuarios u ON v.vendedor_id = u.id
    LEFT JOIN establecimientos e ON u.establecimiento_id = e.id
    WHERE v.periodo = p_periodo
    ORDER BY v.monto_vendido DESC;
END //

DELIMITER ;

-- ============================================
-- PROCEDIMIENTO: Estado de Cuenta Detallado
-- ============================================

DELIMITER //

CREATE PROCEDURE sp_estado_cuenta_cliente(
    IN p_cliente_id INT
)
BEGIN
    -- Resumen general
    SELECT * FROM v_estado_cuenta_clientes
    WHERE cliente_id = p_cliente_id;

    -- Detalle de documentos pendientes
    SELECT
        v.id,
        v.codigo,
        v.tipo_comprobante,
        v.serie,
        v.numero,
        v.fecha_emision,
        v.fecha_vencimiento,
        DATEDIFF(CURDATE(), v.fecha_vencimiento) as dias_vencidos,
        v.total,
        v.estado_pago,
        CASE
            WHEN v.fecha_vencimiento < CURDATE() THEN 'VENCIDO'
            WHEN DATEDIFF(v.fecha_vencimiento, CURDATE()) <= 7 THEN 'POR_VENCER'
            ELSE 'VIGENTE'
        END as estado_documento
    FROM ventas v
    WHERE v.cliente_id = p_cliente_id
      AND v.anulado = FALSE
      AND v.estado_pago = 'PENDIENTE'
    ORDER BY v.fecha_vencimiento ASC;
END //

DELIMITER ;

-- ============================================
-- DATOS INICIALES
-- ============================================

-- Configuración de reportes automáticos
INSERT INTO configuracion_reportes (tipo_reporte, activo, frecuencia, hora_envio, destinatarios, formato, incluir_graficos) VALUES
('VENTAS_DIARIAS', TRUE, 'DIARIA', '18:00:00', 'admin@optica.com,gerencia@optica.com', 'PDF', TRUE),
('VENTAS_SEMANALES', TRUE, 'SEMANAL', '09:00:00', 'gerencia@optica.com', 'AMBOS', TRUE),
('VENTAS_MENSUALES', TRUE, 'MENSUAL', '08:00:00', 'gerencia@optica.com,contabilidad@optica.com', 'AMBOS', TRUE),
('COMISIONES', TRUE, 'MENSUAL', '10:00:00', 'rrhh@optica.com,gerencia@optica.com', 'EXCEL', FALSE);

-- ============================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- ============================================

CREATE INDEX idx_ventas_fecha ON ventas(fecha_emision);
CREATE INDEX idx_ventas_estado ON ventas(estado_pago);
CREATE INDEX idx_ventas_vendedor ON ventas(usuario_id);
CREATE INDEX idx_ventas_cliente ON ventas(cliente_id);
CREATE INDEX idx_detalle_producto ON detalle_ventas(producto_id);
CREATE INDEX idx_historial_tipo ON historial_reportes(tipo_reporte);
CREATE INDEX idx_historial_fecha ON historial_reportes(fecha_generacion);

-- ============================================
-- VERIFICACIÓN
-- ============================================

SELECT 'Schema de Reportes creado exitosamente' as mensaje;
SELECT COUNT(*) as total_vistas FROM information_schema.VIEWS
WHERE TABLE_SCHEMA = 'opticas_db'
  AND TABLE_NAME LIKE 'v_%';
