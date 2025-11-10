-- ============================================
-- MÓDULO CAJA Y TESORERÍA - SCHEMA
-- ============================================

USE opticas_db;

-- ============================================
-- TABLA: CAJAS
-- ============================================
CREATE TABLE cajas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(10) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    establecimiento_id INT NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (establecimiento_id) REFERENCES establecimientos(id),
    INDEX idx_establecimiento (establecimiento_id)
);

-- ============================================
-- TABLA: SESIONES DE CAJA (Apertura/Cierre)
-- ============================================
CREATE TABLE sesiones_caja (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(15) UNIQUE NOT NULL,
    caja_id INT NOT NULL,
    usuario_id INT NOT NULL,
    establecimiento_id INT NOT NULL,

    fecha_apertura DATETIME NOT NULL,
    monto_apertura DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    usuario_apertura_id INT NOT NULL,

    fecha_cierre DATETIME NULL,
    monto_cierre DECIMAL(10,2) NULL,
    usuario_cierre_id INT NULL,

    -- TOTALES DE LA SESIÓN
    total_ingresos DECIMAL(10,2) DEFAULT 0.00,
    total_egresos DECIMAL(10,2) DEFAULT 0.00,
    total_transferencias_entrada DECIMAL(10,2) DEFAULT 0.00,
    total_transferencias_salida DECIMAL(10,2) DEFAULT 0.00,
    total_cobros DECIMAL(10,2) DEFAULT 0.00,
    total_pagos DECIMAL(10,2) DEFAULT 0.00,
    total_ventas DECIMAL(10,2) DEFAULT 0.00,

    -- SALDO CALCULADO
    saldo_esperado DECIMAL(10,2) DEFAULT 0.00,
    saldo_real DECIMAL(10,2) NULL,
    diferencia DECIMAL(10,2) NULL,

    estado ENUM('ABIERTA', 'CERRADA', 'CUADRADA', 'DESCUADRADA') DEFAULT 'ABIERTA',
    observaciones TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (caja_id) REFERENCES cajas(id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    FOREIGN KEY (establecimiento_id) REFERENCES establecimientos(id),
    FOREIGN KEY (usuario_apertura_id) REFERENCES usuarios(id),
    FOREIGN KEY (usuario_cierre_id) REFERENCES usuarios(id),

    INDEX idx_caja (caja_id),
    INDEX idx_fecha_apertura (fecha_apertura),
    INDEX idx_estado (estado)
);

-- ============================================
-- TABLA: MOVIMIENTOS DE TESORERÍA
-- ============================================
CREATE TABLE movimientos_tesoreria (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(15) UNIQUE NOT NULL,
    sesion_caja_id INT NOT NULL,

    tipo_movimiento ENUM(
        'INGRESO',              -- Ingreso general
        'EGRESO',               -- Egreso general
        'TRANSFERENCIA_SALIDA', -- Transferencia a otra caja
        'TRANSFERENCIA_ENTRADA',-- Recepción de transferencia
        'COBRO_VENTA',          -- Cobro de boleta/factura
        'PAGO_PROVEEDOR',       -- Pago a proveedor
        'VENTA_CONTADO'         -- Venta al contado
    ) NOT NULL,

    fecha_movimiento DATETIME NOT NULL,
    monto DECIMAL(10,2) NOT NULL,

    -- MEDIO DE PAGO
    medio_pago ENUM('EFECTIVO', 'TARJETA', 'TRANSFERENCIA', 'YAPE', 'PLIN', 'CHEQUE') DEFAULT 'EFECTIVO',
    referencia_pago VARCHAR(100),

    -- RELACIONES
    venta_id INT NULL,                    -- Si es cobro de venta
    compra_id INT NULL,                   -- Si es pago de compra
    proveedor_id INT NULL,                -- Si es pago a proveedor
    cliente_id INT NULL,                  -- Si es cobro a cliente
    movimiento_relacionado_id INT NULL,   -- Para transferencias
    caja_destino_id INT NULL,             -- Para transferencias

    concepto VARCHAR(500) NOT NULL,
    descripcion TEXT,
    documento_referencia VARCHAR(50),

    usuario_id INT NOT NULL,

    anulado BOOLEAN DEFAULT FALSE,
    fecha_anulacion DATETIME NULL,
    usuario_anulacion_id INT NULL,
    motivo_anulacion TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (sesion_caja_id) REFERENCES sesiones_caja(id),
    FOREIGN KEY (venta_id) REFERENCES ventas(id),
    FOREIGN KEY (proveedor_id) REFERENCES proveedores(id),
    FOREIGN KEY (cliente_id) REFERENCES clientes(id),
    FOREIGN KEY (movimiento_relacionado_id) REFERENCES movimientos_tesoreria(id),
    FOREIGN KEY (caja_destino_id) REFERENCES cajas(id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    FOREIGN KEY (usuario_anulacion_id) REFERENCES usuarios(id),

    INDEX idx_sesion (sesion_caja_id),
    INDEX idx_tipo_movimiento (tipo_movimiento),
    INDEX idx_fecha_movimiento (fecha_movimiento),
    INDEX idx_venta (venta_id),
    INDEX idx_anulado (anulado)
);

-- ============================================
-- TABLA: COMPRAS (Para gestión de pagos)
-- ============================================
CREATE TABLE compras (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(15) UNIQUE NOT NULL,
    tipo_documento ENUM('FACTURA', 'BOLETA', 'NOTA_DEBITO', 'NOTA_CREDITO') NOT NULL,
    serie VARCHAR(4) NOT NULL,
    numero VARCHAR(8) NOT NULL,
    fecha_emision DATE NOT NULL,
    fecha_vencimiento DATE,

    proveedor_id INT NOT NULL,
    establecimiento_id INT NOT NULL,
    usuario_id INT NOT NULL,

    subtotal DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    igv DECIMAL(10,2) DEFAULT 0.00,
    total DECIMAL(10,2) NOT NULL,

    estado_pago ENUM('PENDIENTE', 'PARCIAL', 'PAGADO', 'ANULADO') DEFAULT 'PENDIENTE',
    monto_pagado DECIMAL(10,2) DEFAULT 0.00,
    saldo_pendiente DECIMAL(10,2) NOT NULL,

    observaciones TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (proveedor_id) REFERENCES proveedores(id),
    FOREIGN KEY (establecimiento_id) REFERENCES establecimientos(id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),

    UNIQUE KEY uk_documento (tipo_documento, serie, numero),
    INDEX idx_proveedor (proveedor_id),
    INDEX idx_fecha_emision (fecha_emision),
    INDEX idx_estado_pago (estado_pago)
);

-- ============================================
-- TABLA: PAGOS A PROVEEDORES
-- ============================================
CREATE TABLE pagos_proveedores (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(15) UNIQUE NOT NULL,
    compra_id INT NOT NULL,
    movimiento_tesoreria_id INT NOT NULL,

    fecha_pago DATETIME NOT NULL,
    monto_pagado DECIMAL(10,2) NOT NULL,

    medio_pago ENUM('EFECTIVO', 'TARJETA', 'TRANSFERENCIA', 'YAPE', 'PLIN', 'CHEQUE') DEFAULT 'EFECTIVO',
    referencia_pago VARCHAR(100),

    observaciones TEXT,
    usuario_id INT NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (compra_id) REFERENCES compras(id),
    FOREIGN KEY (movimiento_tesoreria_id) REFERENCES movimientos_tesoreria(id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),

    INDEX idx_compra (compra_id),
    INDEX idx_fecha_pago (fecha_pago)
);

-- ============================================
-- TABLA: COBROS DE VENTAS
-- ============================================
CREATE TABLE cobros_ventas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(15) UNIQUE NOT NULL,
    venta_id INT NOT NULL,
    movimiento_tesoreria_id INT NOT NULL,

    fecha_cobro DATETIME NOT NULL,
    monto_cobrado DECIMAL(10,2) NOT NULL,

    medio_pago ENUM('EFECTIVO', 'TARJETA', 'TRANSFERENCIA', 'YAPE', 'PLIN', 'CHEQUE') DEFAULT 'EFECTIVO',
    referencia_pago VARCHAR(100),

    observaciones TEXT,
    usuario_id INT NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (venta_id) REFERENCES ventas(id),
    FOREIGN KEY (movimiento_tesoreria_id) REFERENCES movimientos_tesoreria(id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),

    INDEX idx_venta (venta_id),
    INDEX idx_fecha_cobro (fecha_cobro)
);

-- ============================================
-- DATOS INICIALES
-- ============================================

-- Crear caja principal
INSERT INTO cajas (codigo, nombre, descripcion, establecimiento_id) VALUES
('CAJ001', 'Caja Principal', 'Caja principal para operaciones generales', 1),
('CAJ002', 'Caja Secundaria', 'Caja secundaria para sucursal', 1);

-- ============================================
-- TRIGGERS PARA ACTUALIZACIÓN AUTOMÁTICA
-- ============================================

-- Trigger: Actualizar saldo esperado de sesión al insertar movimiento
DELIMITER $$

CREATE TRIGGER trg_actualizar_saldo_sesion_insert
AFTER INSERT ON movimientos_tesoreria
FOR EACH ROW
BEGIN
    IF NEW.anulado = FALSE THEN
        UPDATE sesiones_caja
        SET
            total_ingresos = total_ingresos + IF(NEW.tipo_movimiento = 'INGRESO', NEW.monto, 0),
            total_egresos = total_egresos + IF(NEW.tipo_movimiento = 'EGRESO', NEW.monto, 0),
            total_transferencias_entrada = total_transferencias_entrada + IF(NEW.tipo_movimiento = 'TRANSFERENCIA_ENTRADA', NEW.monto, 0),
            total_transferencias_salida = total_transferencias_salida + IF(NEW.tipo_movimiento = 'TRANSFERENCIA_SALIDA', NEW.monto, 0),
            total_cobros = total_cobros + IF(NEW.tipo_movimiento = 'COBRO_VENTA', NEW.monto, 0),
            total_pagos = total_pagos + IF(NEW.tipo_movimiento = 'PAGO_PROVEEDOR', NEW.monto, 0),
            total_ventas = total_ventas + IF(NEW.tipo_movimiento = 'VENTA_CONTADO', NEW.monto, 0),
            saldo_esperado = monto_apertura + total_ingresos - total_egresos + total_transferencias_entrada - total_transferencias_salida + total_cobros - total_pagos + total_ventas
        WHERE id = NEW.sesion_caja_id;
    END IF;
END$$

-- Trigger: Actualizar saldo esperado al anular movimiento
CREATE TRIGGER trg_actualizar_saldo_sesion_update
AFTER UPDATE ON movimientos_tesoreria
FOR EACH ROW
BEGIN
    IF NEW.anulado = TRUE AND OLD.anulado = FALSE THEN
        UPDATE sesiones_caja
        SET
            total_ingresos = total_ingresos - IF(OLD.tipo_movimiento = 'INGRESO', OLD.monto, 0),
            total_egresos = total_egresos - IF(OLD.tipo_movimiento = 'EGRESO', OLD.monto, 0),
            total_transferencias_entrada = total_transferencias_entrada - IF(OLD.tipo_movimiento = 'TRANSFERENCIA_ENTRADA', OLD.monto, 0),
            total_transferencias_salida = total_transferencias_salida - IF(OLD.tipo_movimiento = 'TRANSFERENCIA_SALIDA', OLD.monto, 0),
            total_cobros = total_cobros - IF(OLD.tipo_movimiento = 'COBRO_VENTA', OLD.monto, 0),
            total_pagos = total_pagos - IF(OLD.tipo_movimiento = 'PAGO_PROVEEDOR', OLD.monto, 0),
            total_ventas = total_ventas - IF(OLD.tipo_movimiento = 'VENTA_CONTADO', OLD.monto, 0),
            saldo_esperado = monto_apertura + total_ingresos - total_egresos + total_transferencias_entrada - total_transferencias_salida + total_cobros - total_pagos + total_ventas
        WHERE id = OLD.sesion_caja_id;
    END IF;
END$$

-- Trigger: Actualizar estado de pago de compras
CREATE TRIGGER trg_actualizar_estado_compra
AFTER INSERT ON pagos_proveedores
FOR EACH ROW
BEGIN
    DECLARE total_compra DECIMAL(10,2);
    DECLARE total_pagado DECIMAL(10,2);

    -- Obtener total de la compra
    SELECT total INTO total_compra FROM compras WHERE id = NEW.compra_id;

    -- Calcular total pagado
    SELECT COALESCE(SUM(monto_pagado), 0) INTO total_pagado
    FROM pagos_proveedores
    WHERE compra_id = NEW.compra_id;

    -- Actualizar estado
    UPDATE compras
    SET
        monto_pagado = total_pagado,
        saldo_pendiente = total_compra - total_pagado,
        estado_pago = CASE
            WHEN total_pagado >= total_compra THEN 'PAGADO'
            WHEN total_pagado > 0 THEN 'PARCIAL'
            ELSE 'PENDIENTE'
        END
    WHERE id = NEW.compra_id;
END$$

-- Trigger: Actualizar estado al cobrar venta
CREATE TRIGGER trg_actualizar_estado_venta_cobro
AFTER INSERT ON cobros_ventas
FOR EACH ROW
BEGIN
    UPDATE ventas
    SET estado = 'ENTREGADO'
    WHERE id = NEW.venta_id AND tipo_pago = 'CONTADO';
END$$

DELIMITER ;

-- ============================================
-- VISTAS ÚTILES
-- ============================================

-- Vista: Resumen de caja del día
CREATE OR REPLACE VIEW v_resumen_caja_dia AS
SELECT
    sc.id AS sesion_id,
    sc.codigo AS sesion_codigo,
    c.nombre AS caja,
    CONCAT(u.nombres, ' ', u.apellidos) AS cajero,
    sc.fecha_apertura,
    sc.fecha_cierre,
    sc.monto_apertura,
    sc.total_ingresos,
    sc.total_egresos,
    sc.total_cobros,
    sc.total_pagos,
    sc.total_ventas,
    sc.saldo_esperado,
    sc.saldo_real,
    sc.diferencia,
    sc.estado,
    e.nombre AS establecimiento
FROM sesiones_caja sc
INNER JOIN cajas c ON sc.caja_id = c.id
INNER JOIN usuarios u ON sc.usuario_id = u.id
INNER JOIN establecimientos e ON sc.establecimiento_id = e.id;

-- Vista: Movimientos detallados
CREATE OR REPLACE VIEW v_movimientos_detallados AS
SELECT
    mt.id,
    mt.codigo,
    mt.fecha_movimiento,
    mt.tipo_movimiento,
    mt.monto,
    mt.medio_pago,
    mt.concepto,
    mt.referencia_pago,
    sc.codigo AS sesion_codigo,
    c.nombre AS caja,
    CONCAT(u.nombres, ' ', u.apellidos) AS usuario,
    mt.anulado,
    CASE
        WHEN mt.venta_id IS NOT NULL THEN CONCAT('Venta: ', v.codigo)
        WHEN mt.proveedor_id IS NOT NULL THEN CONCAT('Proveedor: ', p.razon_social)
        WHEN mt.cliente_id IS NOT NULL THEN CONCAT('Cliente: ', cl.nombres, ' ', cl.apellidos)
        ELSE '-'
    END AS relacionado_con
FROM movimientos_tesoreria mt
INNER JOIN sesiones_caja sc ON mt.sesion_caja_id = sc.id
INNER JOIN cajas c ON sc.caja_id = c.id
INNER JOIN usuarios u ON mt.usuario_id = u.id
LEFT JOIN ventas v ON mt.venta_id = v.id
LEFT JOIN proveedores p ON mt.proveedor_id = p.id
LEFT JOIN clientes cl ON mt.cliente_id = cl.id;

-- ============================================
-- PROCEDIMIENTOS ALMACENADOS
-- ============================================

DELIMITER $$

-- Procedimiento: Obtener saldo actual de una sesión
CREATE PROCEDURE sp_obtener_saldo_sesion(IN p_sesion_id INT)
BEGIN
    SELECT
        monto_apertura,
        total_ingresos,
        total_egresos,
        total_cobros,
        total_pagos,
        total_ventas,
        saldo_esperado,
        saldo_real,
        diferencia,
        estado
    FROM sesiones_caja
    WHERE id = p_sesion_id;
END$$

-- Procedimiento: Reporte de movimientos por fecha
CREATE PROCEDURE sp_reporte_movimientos_fecha(
    IN p_fecha_inicio DATE,
    IN p_fecha_fin DATE,
    IN p_establecimiento_id INT
)
BEGIN
    SELECT
        mt.codigo,
        mt.fecha_movimiento,
        mt.tipo_movimiento,
        mt.monto,
        mt.medio_pago,
        mt.concepto,
        c.nombre AS caja,
        CONCAT(u.nombres, ' ', u.apellidos) AS usuario
    FROM movimientos_tesoreria mt
    INNER JOIN sesiones_caja sc ON mt.sesion_caja_id = sc.id
    INNER JOIN cajas c ON sc.caja_id = c.id
    INNER JOIN usuarios u ON mt.usuario_id = u.id
    WHERE DATE(mt.fecha_movimiento) BETWEEN p_fecha_inicio AND p_fecha_fin
    AND sc.establecimiento_id = p_establecimiento_id
    AND mt.anulado = FALSE
    ORDER BY mt.fecha_movimiento DESC;
END$$

DELIMITER ;
