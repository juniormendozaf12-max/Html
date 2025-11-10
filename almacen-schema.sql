-- ============================================
-- MÓDULO ALMACÉN Y STOCK - SCHEMA
-- ============================================

USE opticas_db;

-- ============================================
-- TABLA: ALMACENES
-- ============================================
CREATE TABLE IF NOT EXISTS almacenes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(10) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    direccion TEXT,
    establecimiento_id INT NOT NULL,
    es_principal BOOLEAN DEFAULT FALSE,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (establecimiento_id) REFERENCES establecimientos(id),
    INDEX idx_establecimiento (establecimiento_id)
);

-- ============================================
-- TABLA: MOVIMIENTOS DE ALMACÉN
-- ============================================
CREATE TABLE movimientos_almacen (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(15) UNIQUE NOT NULL,

    tipo_movimiento ENUM(
        'ENTRADA_COMPRA',           -- Ingreso por compra
        'ENTRADA_DEVOLUCION',       -- Devolución de cliente
        'ENTRADA_AJUSTE',           -- Ajuste de inventario (incremento)
        'ENTRADA_TRANSFERENCIA',    -- Recepción de transferencia
        'SALIDA_VENTA',            -- Salida por venta
        'SALIDA_DEVOLUCION',       -- Devolución a proveedor
        'SALIDA_AJUSTE',           -- Ajuste de inventario (decremento)
        'SALIDA_TRANSFERENCIA',    -- Envío de transferencia
        'SALIDA_MERMA'             -- Pérdida/merma
    ) NOT NULL,

    fecha_movimiento DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    producto_id INT NOT NULL,
    almacen_id INT NOT NULL,

    cantidad DECIMAL(10,2) NOT NULL,
    precio_unitario DECIMAL(10,2) DEFAULT 0.00,
    costo_total DECIMAL(10,2) DEFAULT 0.00,

    -- Stock antes y después del movimiento (para auditoría)
    stock_anterior DECIMAL(10,2) DEFAULT 0.00,
    stock_posterior DECIMAL(10,2) DEFAULT 0.00,

    -- Referencias opcionales
    venta_id INT NULL,
    compra_id INT NULL,
    almacen_destino_id INT NULL,        -- Para transferencias
    movimiento_relacionado_id INT NULL, -- Para vincular transferencias

    -- Motivo y autorización
    motivo VARCHAR(500),
    observaciones TEXT,
    requiere_autorizacion BOOLEAN DEFAULT FALSE,
    autorizado_por INT NULL,
    fecha_autorizacion DATETIME NULL,

    usuario_id INT NOT NULL,

    anulado BOOLEAN DEFAULT FALSE,
    fecha_anulacion DATETIME NULL,
    usuario_anulacion_id INT NULL,
    motivo_anulacion TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (producto_id) REFERENCES productos(id),
    FOREIGN KEY (almacen_id) REFERENCES almacenes(id),
    FOREIGN KEY (venta_id) REFERENCES ventas(id),
    FOREIGN KEY (compra_id) REFERENCES compras(id),
    FOREIGN KEY (almacen_destino_id) REFERENCES almacenes(id),
    FOREIGN KEY (movimiento_relacionado_id) REFERENCES movimientos_almacen(id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    FOREIGN KEY (autorizado_por) REFERENCES usuarios(id),
    FOREIGN KEY (usuario_anulacion_id) REFERENCES usuarios(id),

    INDEX idx_producto (producto_id),
    INDEX idx_almacen (almacen_id),
    INDEX idx_fecha (fecha_movimiento),
    INDEX idx_tipo (tipo_movimiento),
    INDEX idx_anulado (anulado)
);

-- ============================================
-- TABLA: STOCK POR ALMACÉN
-- ============================================
CREATE TABLE stock_almacen (
    id INT PRIMARY KEY AUTO_INCREMENT,
    producto_id INT NOT NULL,
    almacen_id INT NOT NULL,
    cantidad_actual DECIMAL(10,2) DEFAULT 0.00,
    cantidad_reservada DECIMAL(10,2) DEFAULT 0.00,
    cantidad_disponible DECIMAL(10,2) GENERATED ALWAYS AS (cantidad_actual - cantidad_reservada) STORED,
    stock_minimo DECIMAL(10,2) DEFAULT 0.00,
    stock_maximo DECIMAL(10,2) DEFAULT 0.00,
    punto_reorden DECIMAL(10,2) DEFAULT 0.00,
    ultima_entrada DATETIME NULL,
    ultima_salida DATETIME NULL,
    costo_promedio DECIMAL(10,2) DEFAULT 0.00,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (producto_id) REFERENCES productos(id),
    FOREIGN KEY (almacen_id) REFERENCES almacenes(id),

    UNIQUE KEY uk_producto_almacen (producto_id, almacen_id),
    INDEX idx_producto (producto_id),
    INDEX idx_almacen (almacen_id),
    INDEX idx_cantidad (cantidad_actual)
);

-- ============================================
-- TABLA: AJUSTES DE INVENTARIO
-- ============================================
CREATE TABLE ajustes_inventario (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(15) UNIQUE NOT NULL,
    fecha_ajuste DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    tipo_ajuste ENUM('INCREMENTO', 'DECREMENTO') NOT NULL,
    motivo ENUM(
        'CONTEO_FISICO',
        'DIFERENCIA_INVENTARIO',
        'PRODUCTO_DANADO',
        'VENCIMIENTO',
        'ROBO_PERDIDA',
        'ERROR_REGISTRO',
        'OTRO'
    ) NOT NULL,

    almacen_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad_anterior DECIMAL(10,2) NOT NULL,
    cantidad_ajuste DECIMAL(10,2) NOT NULL,
    cantidad_nueva DECIMAL(10,2) NOT NULL,

    descripcion TEXT,

    usuario_registro_id INT NOT NULL,
    usuario_autorizacion_id INT NULL,
    estado ENUM('PENDIENTE', 'AUTORIZADO', 'RECHAZADO') DEFAULT 'PENDIENTE',
    fecha_autorizacion DATETIME NULL,
    comentario_autorizacion TEXT,

    movimiento_almacen_id INT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (almacen_id) REFERENCES almacenes(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id),
    FOREIGN KEY (usuario_registro_id) REFERENCES usuarios(id),
    FOREIGN KEY (usuario_autorizacion_id) REFERENCES usuarios(id),
    FOREIGN KEY (movimiento_almacen_id) REFERENCES movimientos_almacen(id),

    INDEX idx_fecha (fecha_ajuste),
    INDEX idx_estado (estado),
    INDEX idx_producto (producto_id)
);

-- ============================================
-- TABLA: ALERTAS DE STOCK
-- ============================================
CREATE TABLE alertas_stock (
    id INT PRIMARY KEY AUTO_INCREMENT,
    producto_id INT NOT NULL,
    almacen_id INT NOT NULL,

    tipo_alerta ENUM(
        'STOCK_MINIMO',
        'STOCK_CRITICO',
        'SIN_STOCK',
        'SOBRE_STOCK'
    ) NOT NULL,

    cantidad_actual DECIMAL(10,2) NOT NULL,
    cantidad_minima DECIMAL(10,2) NOT NULL,
    nivel_criticidad ENUM('BAJA', 'MEDIA', 'ALTA') DEFAULT 'MEDIA',

    fecha_generacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    leida BOOLEAN DEFAULT FALSE,
    fecha_lectura DATETIME NULL,
    usuario_lectura_id INT NULL,

    resuelta BOOLEAN DEFAULT FALSE,
    fecha_resolucion DATETIME NULL,
    comentario_resolucion TEXT,

    FOREIGN KEY (producto_id) REFERENCES productos(id),
    FOREIGN KEY (almacen_id) REFERENCES almacenes(id),
    FOREIGN KEY (usuario_lectura_id) REFERENCES usuarios(id),

    INDEX idx_producto (producto_id),
    INDEX idx_tipo (tipo_alerta),
    INDEX idx_leida (leida),
    INDEX idx_resuelta (resuelta),
    INDEX idx_fecha (fecha_generacion)
);

-- ============================================
-- TABLA: TRANSFERENCIAS ENTRE ALMACENES
-- ============================================
CREATE TABLE transferencias_almacen (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(15) UNIQUE NOT NULL,

    almacen_origen_id INT NOT NULL,
    almacen_destino_id INT NOT NULL,

    fecha_solicitud DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_envio DATETIME NULL,
    fecha_recepcion DATETIME NULL,

    estado ENUM('SOLICITADA', 'EN_TRANSITO', 'RECIBIDA', 'CANCELADA') DEFAULT 'SOLICITADA',

    usuario_solicita_id INT NOT NULL,
    usuario_envia_id INT NULL,
    usuario_recibe_id INT NULL,

    observaciones TEXT,
    motivo_cancelacion TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (almacen_origen_id) REFERENCES almacenes(id),
    FOREIGN KEY (almacen_destino_id) REFERENCES almacenes(id),
    FOREIGN KEY (usuario_solicita_id) REFERENCES usuarios(id),
    FOREIGN KEY (usuario_envia_id) REFERENCES usuarios(id),
    FOREIGN KEY (usuario_recibe_id) REFERENCES usuarios(id),

    INDEX idx_origen (almacen_origen_id),
    INDEX idx_destino (almacen_destino_id),
    INDEX idx_estado (estado),
    INDEX idx_fecha (fecha_solicitud)
);

-- ============================================
-- TABLA: DETALLE DE TRANSFERENCIAS
-- ============================================
CREATE TABLE transferencias_detalle (
    id INT PRIMARY KEY AUTO_INCREMENT,
    transferencia_id INT NOT NULL,
    producto_id INT NOT NULL,

    cantidad_solicitada DECIMAL(10,2) NOT NULL,
    cantidad_enviada DECIMAL(10,2) NULL,
    cantidad_recibida DECIMAL(10,2) NULL,

    movimiento_salida_id INT NULL,
    movimiento_entrada_id INT NULL,

    observaciones TEXT,

    FOREIGN KEY (transferencia_id) REFERENCES transferencias_almacen(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id),
    FOREIGN KEY (movimiento_salida_id) REFERENCES movimientos_almacen(id),
    FOREIGN KEY (movimiento_entrada_id) REFERENCES movimientos_almacen(id),

    INDEX idx_transferencia (transferencia_id),
    INDEX idx_producto (producto_id)
);

-- ============================================
-- TRIGGERS AUTOMÁTICOS
-- ============================================

DELIMITER $$

-- Trigger: Actualizar stock al insertar movimiento
CREATE TRIGGER trg_actualizar_stock_insert
AFTER INSERT ON movimientos_almacen
FOR EACH ROW
BEGIN
    DECLARE stock_actual DECIMAL(10,2);
    DECLARE nuevo_stock DECIMAL(10,2);

    IF NEW.anulado = FALSE THEN
        -- Obtener stock actual
        SELECT COALESCE(cantidad_actual, 0) INTO stock_actual
        FROM stock_almacen
        WHERE producto_id = NEW.producto_id AND almacen_id = NEW.almacen_id;

        -- Calcular nuevo stock según tipo de movimiento
        IF NEW.tipo_movimiento IN ('ENTRADA_COMPRA', 'ENTRADA_DEVOLUCION', 'ENTRADA_AJUSTE', 'ENTRADA_TRANSFERENCIA') THEN
            SET nuevo_stock = stock_actual + NEW.cantidad;
        ELSE
            SET nuevo_stock = stock_actual - NEW.cantidad;
        END IF;

        -- Actualizar o insertar en stock_almacen
        INSERT INTO stock_almacen (producto_id, almacen_id, cantidad_actual, ultima_entrada, ultima_salida)
        VALUES (
            NEW.producto_id,
            NEW.almacen_id,
            nuevo_stock,
            IF(NEW.tipo_movimiento LIKE 'ENTRADA%', NEW.fecha_movimiento, NULL),
            IF(NEW.tipo_movimiento LIKE 'SALIDA%', NEW.fecha_movimiento, NULL)
        )
        ON DUPLICATE KEY UPDATE
            cantidad_actual = nuevo_stock,
            ultima_entrada = IF(NEW.tipo_movimiento LIKE 'ENTRADA%', NEW.fecha_movimiento, ultima_entrada),
            ultima_salida = IF(NEW.tipo_movimiento LIKE 'SALIDA%', NEW.fecha_movimiento, ultima_salida);

        -- Actualizar stock en tabla productos (stock_actual)
        UPDATE productos
        SET stock_actual = (
            SELECT COALESCE(SUM(cantidad_actual), 0)
            FROM stock_almacen
            WHERE producto_id = NEW.producto_id
        )
        WHERE id = NEW.producto_id;

        -- Generar alertas si es necesario
        CALL sp_verificar_stock_minimo(NEW.producto_id, NEW.almacen_id);
    END IF;
END$$

-- Trigger: Actualizar stock al anular movimiento
CREATE TRIGGER trg_actualizar_stock_anular
AFTER UPDATE ON movimientos_almacen
FOR EACH ROW
BEGIN
    DECLARE stock_actual DECIMAL(10,2);
    DECLARE nuevo_stock DECIMAL(10,2);

    IF NEW.anulado = TRUE AND OLD.anulado = FALSE THEN
        -- Obtener stock actual
        SELECT COALESCE(cantidad_actual, 0) INTO stock_actual
        FROM stock_almacen
        WHERE producto_id = OLD.producto_id AND almacen_id = OLD.almacen_id;

        -- Revertir el movimiento
        IF OLD.tipo_movimiento IN ('ENTRADA_COMPRA', 'ENTRADA_DEVOLUCION', 'ENTRADA_AJUSTE', 'ENTRADA_TRANSFERENCIA') THEN
            SET nuevo_stock = stock_actual - OLD.cantidad;
        ELSE
            SET nuevo_stock = stock_actual + OLD.cantidad;
        END IF;

        -- Actualizar stock
        UPDATE stock_almacen
        SET cantidad_actual = nuevo_stock
        WHERE producto_id = OLD.producto_id AND almacen_id = OLD.almacen_id;

        -- Actualizar stock en productos
        UPDATE productos
        SET stock_actual = (
            SELECT COALESCE(SUM(cantidad_actual), 0)
            FROM stock_almacen
            WHERE producto_id = OLD.producto_id
        )
        WHERE id = OLD.producto_id;
    END IF;
END$$

DELIMITER ;

-- ============================================
-- PROCEDIMIENTOS ALMACENADOS
-- ============================================

DELIMITER $$

-- Procedimiento: Verificar stock mínimo y generar alertas
CREATE PROCEDURE sp_verificar_stock_minimo(
    IN p_producto_id INT,
    IN p_almacen_id INT
)
BEGIN
    DECLARE v_cantidad_actual DECIMAL(10,2);
    DECLARE v_stock_minimo DECIMAL(10,2);
    DECLARE v_tipo_alerta VARCHAR(20);
    DECLARE v_criticidad VARCHAR(10);

    -- Obtener datos de stock
    SELECT cantidad_actual INTO v_cantidad_actual
    FROM stock_almacen
    WHERE producto_id = p_producto_id AND almacen_id = p_almacen_id;

    SELECT stock_minimo INTO v_stock_minimo
    FROM productos
    WHERE id = p_producto_id;

    -- Determinar tipo de alerta
    IF v_cantidad_actual = 0 THEN
        SET v_tipo_alerta = 'SIN_STOCK';
        SET v_criticidad = 'ALTA';
    ELSEIF v_cantidad_actual <= (v_stock_minimo * 0.5) THEN
        SET v_tipo_alerta = 'STOCK_CRITICO';
        SET v_criticidad = 'ALTA';
    ELSEIF v_cantidad_actual <= v_stock_minimo THEN
        SET v_tipo_alerta = 'STOCK_MINIMO';
        SET v_criticidad = 'MEDIA';
    ELSE
        SET v_tipo_alerta = NULL;
    END IF;

    -- Insertar alerta si es necesario
    IF v_tipo_alerta IS NOT NULL THEN
        -- Verificar si ya existe una alerta no resuelta
        IF NOT EXISTS (
            SELECT 1 FROM alertas_stock
            WHERE producto_id = p_producto_id
            AND almacen_id = p_almacen_id
            AND resuelta = FALSE
            AND tipo_alerta = v_tipo_alerta
        ) THEN
            INSERT INTO alertas_stock (
                producto_id,
                almacen_id,
                tipo_alerta,
                cantidad_actual,
                cantidad_minima,
                nivel_criticidad
            ) VALUES (
                p_producto_id,
                p_almacen_id,
                v_tipo_alerta,
                v_cantidad_actual,
                v_stock_minimo,
                v_criticidad
            );
        END IF;
    ELSE
        -- Resolver alertas si el stock se normalizó
        UPDATE alertas_stock
        SET resuelta = TRUE,
            fecha_resolucion = NOW(),
            comentario_resolucion = 'Stock normalizado automáticamente'
        WHERE producto_id = p_producto_id
        AND almacen_id = p_almacen_id
        AND resuelta = FALSE;
    END IF;
END$$

-- Procedimiento: Obtener Kardex de un producto
CREATE PROCEDURE sp_kardex_producto(
    IN p_producto_id INT,
    IN p_almacen_id INT,
    IN p_fecha_inicio DATE,
    IN p_fecha_fin DATE
)
BEGIN
    SELECT
        ma.codigo,
        ma.fecha_movimiento,
        ma.tipo_movimiento,
        ma.cantidad,
        ma.precio_unitario,
        ma.costo_total,
        ma.stock_anterior,
        ma.stock_posterior,
        ma.motivo,
        ma.observaciones,
        CONCAT(u.nombres, ' ', u.apellidos) AS usuario,
        ma.anulado
    FROM movimientos_almacen ma
    INNER JOIN usuarios u ON ma.usuario_id = u.id
    WHERE ma.producto_id = p_producto_id
    AND ma.almacen_id = p_almacen_id
    AND DATE(ma.fecha_movimiento) BETWEEN p_fecha_inicio AND p_fecha_fin
    ORDER BY ma.fecha_movimiento ASC, ma.id ASC;
END$$

DELIMITER ;

-- ============================================
-- VISTAS ÚTILES
-- ============================================

-- Vista: Stock consolidado por producto
CREATE OR REPLACE VIEW v_stock_consolidado AS
SELECT
    p.id AS producto_id,
    p.codigo,
    p.descripcion,
    p.marca,
    p.tipo,
    c.nombre AS categoria,
    SUM(sa.cantidad_actual) AS stock_total,
    SUM(sa.cantidad_reservada) AS stock_reservado,
    SUM(sa.cantidad_disponible) AS stock_disponible,
    p.stock_minimo,
    p.precio_venta,
    CASE
        WHEN SUM(sa.cantidad_actual) = 0 THEN 'SIN_STOCK'
        WHEN SUM(sa.cantidad_actual) <= (p.stock_minimo * 0.5) THEN 'CRITICO'
        WHEN SUM(sa.cantidad_actual) <= p.stock_minimo THEN 'BAJO'
        ELSE 'NORMAL'
    END AS estado_stock
FROM productos p
LEFT JOIN categorias c ON p.categoria_id = c.id
LEFT JOIN stock_almacen sa ON p.id = sa.producto_id
WHERE p.activo = TRUE
GROUP BY p.id, p.codigo, p.descripcion, p.marca, p.tipo, c.nombre, p.stock_minimo, p.precio_venta;

-- Vista: Movimientos recientes
CREATE OR REPLACE VIEW v_movimientos_recientes AS
SELECT
    ma.id,
    ma.codigo,
    ma.fecha_movimiento,
    ma.tipo_movimiento,
    p.codigo AS producto_codigo,
    p.descripcion AS producto_descripcion,
    ma.cantidad,
    ma.precio_unitario,
    a.nombre AS almacen,
    CONCAT(u.nombres, ' ', u.apellidos) AS usuario,
    ma.anulado
FROM movimientos_almacen ma
INNER JOIN productos p ON ma.producto_id = p.id
INNER JOIN almacenes a ON ma.almacen_id = a.id
INNER JOIN usuarios u ON ma.usuario_id = u.id
ORDER BY ma.fecha_movimiento DESC
LIMIT 100;

-- Vista: Alertas activas
CREATE OR REPLACE VIEW v_alertas_activas AS
SELECT
    a.id,
    p.codigo AS producto_codigo,
    p.descripcion AS producto_descripcion,
    alm.nombre AS almacen,
    a.tipo_alerta,
    a.cantidad_actual,
    a.cantidad_minima,
    a.nivel_criticidad,
    a.fecha_generacion,
    a.leida
FROM alertas_stock a
INNER JOIN productos p ON a.producto_id = p.id
INNER JOIN almacenes alm ON a.almacen_id = alm.id
WHERE a.resuelta = FALSE
ORDER BY
    CASE a.nivel_criticidad
        WHEN 'ALTA' THEN 1
        WHEN 'MEDIA' THEN 2
        WHEN 'BAJA' THEN 3
    END,
    a.fecha_generacion DESC;

-- ============================================
-- DATOS INICIALES
-- ============================================

-- Crear almacén principal
INSERT INTO almacenes (codigo, nombre, descripcion, establecimiento_id, es_principal) VALUES
('ALM001', 'Almacén Principal', 'Almacén central de productos', 1, TRUE),
('ALM002', 'Almacén Sucursal', 'Almacén de sucursal', 1, FALSE);

-- Inicializar stock para productos existentes
INSERT INTO stock_almacen (producto_id, almacen_id, cantidad_actual, stock_minimo)
SELECT id, 1, stock_actual, stock_minimo
FROM productos
WHERE activo = TRUE
ON DUPLICATE KEY UPDATE cantidad_actual = VALUES(cantidad_actual);
