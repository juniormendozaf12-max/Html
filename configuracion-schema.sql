-- ============================================
-- MÓDULO: CONFIGURACIÓN DEL SISTEMA
-- ============================================

USE opticas_db;

-- ============================================
-- TABLA: CONFIGURACIÓN DEL SISTEMA
-- ============================================
CREATE TABLE IF NOT EXISTS configuracion_sistema (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre_comercial VARCHAR(200) NOT NULL,
    razon_social VARCHAR(200) NOT NULL,
    ruc VARCHAR(20) NOT NULL UNIQUE,
    direccion TEXT NOT NULL,
    telefono VARCHAR(20),
    email VARCHAR(100),
    website VARCHAR(200),
    logo_url VARCHAR(500),
    -- Información tributaria
    regimen_tributario ENUM('RUS', 'RER', 'GENERAL', 'MYPE') DEFAULT 'GENERAL',
    igv_porcentaje DECIMAL(5,2) DEFAULT 18.00,
    -- Moneda por defecto
    moneda_codigo VARCHAR(3) DEFAULT 'PEN',
    moneda_simbolo VARCHAR(5) DEFAULT 'S/',
    -- Configuración de documentos
    serie_boleta VARCHAR(4) DEFAULT 'B001',
    serie_factura VARCHAR(4) DEFAULT 'F001',
    serie_nota_credito VARCHAR(4) DEFAULT 'NC01',
    serie_nota_debito VARCHAR(4) DEFAULT 'ND01',
    -- Seguridad
    clave_maestra VARCHAR(255) NOT NULL,
    sesion_timeout_minutos INT DEFAULT 60,
    intentos_login_max INT DEFAULT 3,
    -- Configuración de negocio
    alerta_stock_minimo BOOLEAN DEFAULT TRUE,
    alerta_stock_dias INT DEFAULT 30,
    descuento_maximo_porcentaje DECIMAL(5,2) DEFAULT 20.00,
    -- Metadatos
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    usuario_actualizacion_id INT,

    FOREIGN KEY (usuario_actualizacion_id) REFERENCES usuarios(id),
    INDEX idx_ruc (ruc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: CONFIGURACIÓN DE CORREO SMTP
-- ============================================
CREATE TABLE IF NOT EXISTS configuracion_correo (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    -- Configuración SMTP
    smtp_host VARCHAR(200) NOT NULL,
    smtp_port INT NOT NULL DEFAULT 587,
    smtp_secure BOOLEAN DEFAULT FALSE,
    smtp_user VARCHAR(200) NOT NULL,
    smtp_password VARCHAR(500) NOT NULL, -- Encriptado
    smtp_from_name VARCHAR(200),
    smtp_from_email VARCHAR(200),
    -- Configuración de envío
    envio_automatico_boletas BOOLEAN DEFAULT FALSE,
    envio_automatico_facturas BOOLEAN DEFAULT FALSE,
    envio_automatico_reportes BOOLEAN DEFAULT FALSE,
    -- Plantillas
    plantilla_boleta_asunto VARCHAR(500),
    plantilla_boleta_cuerpo TEXT,
    plantilla_factura_asunto VARCHAR(500),
    plantilla_factura_cuerpo TEXT,
    -- Estado
    activo BOOLEAN DEFAULT TRUE,
    verificado BOOLEAN DEFAULT FALSE,
    fecha_verificacion TIMESTAMP NULL,
    -- Metadatos
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_activo (activo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: CONFIGURACIÓN DE IMPRESORA
-- ============================================
CREATE TABLE IF NOT EXISTS configuracion_impresora (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    tipo ENUM('TERMICA', 'LASER', 'MATRICIAL') NOT NULL,
    -- Configuración de conexión
    metodo_conexion ENUM('USB', 'NETWORK', 'BLUETOOTH', 'SERIAL') DEFAULT 'USB',
    ip_address VARCHAR(45), -- Para conexión de red
    puerto INT, -- Para conexión de red o serial
    ruta_dispositivo VARCHAR(500), -- Para USB o SERIAL
    -- Configuración de impresión
    ancho_papel_mm INT DEFAULT 80, -- 58mm, 80mm, etc.
    auto_cut BOOLEAN DEFAULT TRUE,
    cantidad_copias INT DEFAULT 1,
    margen_superior_mm INT DEFAULT 0,
    margen_inferior_mm INT DEFAULT 0,
    margen_izquierdo_mm INT DEFAULT 0,
    margen_derecho_mm INT DEFAULT 0,
    -- Configuración de documentos
    impresora_boletas BOOLEAN DEFAULT FALSE,
    impresora_facturas BOOLEAN DEFAULT FALSE,
    impresora_tickets BOOLEAN DEFAULT FALSE,
    impresora_reportes BOOLEAN DEFAULT FALSE,
    -- Estado
    activo BOOLEAN DEFAULT TRUE,
    predeterminada BOOLEAN DEFAULT FALSE,
    -- Metadatos
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_activo (activo),
    INDEX idx_predeterminada (predeterminada)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: GRUPOS DE USUARIOS
-- ============================================
CREATE TABLE IF NOT EXISTS grupos_usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT,
    color VARCHAR(7) DEFAULT '#3B82F6', -- Color hex para UI
    nivel_jerarquia INT DEFAULT 0, -- Para ordenamiento
    -- Permisos generales
    acceso_total BOOLEAN DEFAULT FALSE,
    acceso_reportes BOOLEAN DEFAULT FALSE,
    acceso_configuracion BOOLEAN DEFAULT FALSE,
    -- Estado
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_activo (activo),
    INDEX idx_nivel (nivel_jerarquia)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: PERMISOS DETALLADOS
-- ============================================
CREATE TABLE IF NOT EXISTS permisos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    grupo_id INT NOT NULL,
    modulo VARCHAR(100) NOT NULL,
    accion VARCHAR(100) NOT NULL,
    permitido BOOLEAN DEFAULT FALSE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (grupo_id) REFERENCES grupos_usuarios(id) ON DELETE CASCADE,
    UNIQUE KEY unique_permiso (grupo_id, modulo, accion),
    INDEX idx_grupo_modulo (grupo_id, modulo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: CONFIGURACIÓN DE WHATSAPP
-- ============================================
CREATE TABLE IF NOT EXISTS configuracion_whatsapp (
    id INT PRIMARY KEY AUTO_INCREMENT,
    -- Configuración de API
    api_provider ENUM('TWILIO', 'WHATSAPP_BUSINESS_API', 'ULTRAMSG', 'WAPI', 'OTRO') DEFAULT 'TWILIO',
    api_key VARCHAR(500) NOT NULL, -- Encriptado
    api_secret VARCHAR(500), -- Encriptado
    phone_number_id VARCHAR(100),
    business_account_id VARCHAR(100),
    numero_whatsapp VARCHAR(20) NOT NULL,
    -- Configuración de envío
    envio_automatico BOOLEAN DEFAULT FALSE,
    envio_post_venta BOOLEAN DEFAULT TRUE,
    envio_recordatorio_cita BOOLEAN DEFAULT FALSE,
    envio_promociones BOOLEAN DEFAULT FALSE,
    -- Plantillas de mensajes
    plantilla_agradecimiento TEXT,
    plantilla_recordatorio TEXT,
    plantilla_promocion TEXT,
    -- Variables disponibles: {cliente}, {total}, {fecha}, {productos}, {establecimiento}
    -- Estado
    activo BOOLEAN DEFAULT TRUE,
    verificado BOOLEAN DEFAULT FALSE,
    fecha_verificacion TIMESTAMP NULL,
    -- Metadatos
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_activo (activo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: HISTORIAL DE MENSAJES WHATSAPP
-- ============================================
CREATE TABLE IF NOT EXISTS historial_whatsapp (
    id INT PRIMARY KEY AUTO_INCREMENT,
    configuracion_id INT NOT NULL,
    destinatario VARCHAR(20) NOT NULL,
    tipo_mensaje ENUM('AGRADECIMIENTO', 'RECORDATORIO', 'PROMOCION', 'OTRO') NOT NULL,
    mensaje TEXT NOT NULL,
    -- Referencia
    venta_id INT NULL,
    cliente_id INT NULL,
    -- Estado de envío
    estado ENUM('PENDIENTE', 'ENVIADO', 'ENTREGADO', 'LEIDO', 'FALLIDO') DEFAULT 'PENDIENTE',
    mensaje_id_externo VARCHAR(200), -- ID del proveedor
    error_mensaje TEXT,
    intentos_envio INT DEFAULT 0,
    fecha_envio TIMESTAMP NULL,
    fecha_entrega TIMESTAMP NULL,
    fecha_lectura TIMESTAMP NULL,
    -- Metadatos
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (configuracion_id) REFERENCES configuracion_whatsapp(id),
    FOREIGN KEY (venta_id) REFERENCES ventas(id),
    FOREIGN KEY (cliente_id) REFERENCES clientes(id),
    INDEX idx_estado (estado),
    INDEX idx_fecha_creacion (fecha_creacion),
    INDEX idx_venta (venta_id),
    INDEX idx_cliente (cliente_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: COLA DE SINCRONIZACIÓN OFFLINE
-- ============================================
CREATE TABLE IF NOT EXISTS cola_sincronizacion (
    id INT PRIMARY KEY AUTO_INCREMENT,
    -- Identificación
    uuid VARCHAR(36) NOT NULL UNIQUE, -- UUID para identificación única
    tipo_operacion ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    tabla VARCHAR(100) NOT NULL,
    -- Datos
    datos_json TEXT NOT NULL, -- JSON con los datos de la operación
    datos_anterior_json TEXT, -- Para UPDATE/DELETE, estado anterior
    -- Usuario y establecimiento
    usuario_id INT NOT NULL,
    establecimiento_id INT,
    dispositivo_id VARCHAR(100), -- Identificador del dispositivo
    -- Estado
    estado ENUM('PENDIENTE', 'PROCESANDO', 'COMPLETADO', 'ERROR') DEFAULT 'PENDIENTE',
    prioridad INT DEFAULT 0, -- Mayor número = mayor prioridad
    intentos INT DEFAULT 0,
    max_intentos INT DEFAULT 3,
    error_mensaje TEXT,
    fecha_procesamiento TIMESTAMP NULL,
    -- Metadatos
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    FOREIGN KEY (establecimiento_id) REFERENCES establecimientos(id),
    INDEX idx_estado (estado),
    INDEX idx_usuario (usuario_id),
    INDEX idx_fecha_creacion (fecha_creacion),
    INDEX idx_prioridad (prioridad DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: LOGS DE SINCRONIZACIÓN
-- ============================================
CREATE TABLE IF NOT EXISTS logs_sincronizacion (
    id INT PRIMARY KEY AUTO_INCREMENT,
    dispositivo_id VARCHAR(100) NOT NULL,
    usuario_id INT NOT NULL,
    -- Estadísticas
    operaciones_pendientes INT DEFAULT 0,
    operaciones_procesadas INT DEFAULT 0,
    operaciones_fallidas INT DEFAULT 0,
    tiempo_sincronizacion_segundos INT,
    -- Conexión
    tipo_conexion ENUM('WIFI', '4G', '3G', 'ETHERNET', 'OTRO'),
    ip_address VARCHAR(45),
    -- Metadatos
    fecha_inicio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_fin TIMESTAMP NULL,

    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    INDEX idx_dispositivo (dispositivo_id),
    INDEX idx_usuario (usuario_id),
    INDEX idx_fecha_inicio (fecha_inicio)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: CONFIGURACIÓN DE MÓDULOS
-- ============================================
CREATE TABLE IF NOT EXISTS configuracion_modulos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    modulo VARCHAR(100) NOT NULL UNIQUE,
    habilitado BOOLEAN DEFAULT TRUE,
    configuracion_json TEXT, -- JSON con configuración específica del módulo
    fecha_activacion TIMESTAMP NULL,
    fecha_desactivacion TIMESTAMP NULL,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_habilitado (habilitado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- DATOS INICIALES
-- ============================================

-- Insertar configuración del sistema por defecto
INSERT INTO configuracion_sistema (
    nombre_comercial, razon_social, ruc, direccion,
    clave_maestra, activo
) VALUES (
    'Óptica Vision',
    'Óptica Vision S.A.C.',
    '20123456789',
    'Av. Principal 123, Lima, Perú',
    '$2b$10$abcdefghijklmnopqrstuvwxyz', -- Hash de 'admin123'
    TRUE
) ON DUPLICATE KEY UPDATE nombre_comercial = nombre_comercial;

-- Insertar grupos de usuarios por defecto
INSERT INTO grupos_usuarios (nombre, descripcion, nivel_jerarquia, acceso_total, color) VALUES
('ADMINISTRADOR', 'Acceso completo al sistema', 100, TRUE, '#EF4444'),
('GERENTE', 'Acceso a reportes y gestión', 80, FALSE, '#F59E0B'),
('SUPERVISOR', 'Supervisión de operaciones', 60, FALSE, '#3B82F6'),
('VENDEDOR', 'Registro de ventas', 40, FALSE, '#10B981'),
('ALMACENERO', 'Gestión de inventario', 40, FALSE, '#8B5CF6'),
('CAJERO', 'Operaciones de caja', 30, FALSE, '#06B6D4')
ON DUPLICATE KEY UPDATE nombre = nombre;

-- Insertar permisos para VENDEDOR
INSERT INTO permisos (grupo_id, modulo, accion, permitido)
SELECT id, 'VENTAS', 'CREAR', TRUE FROM grupos_usuarios WHERE nombre = 'VENDEDOR'
UNION ALL
SELECT id, 'VENTAS', 'VER', TRUE FROM grupos_usuarios WHERE nombre = 'VENDEDOR'
UNION ALL
SELECT id, 'CLIENTES', 'CREAR', TRUE FROM grupos_usuarios WHERE nombre = 'VENDEDOR'
UNION ALL
SELECT id, 'CLIENTES', 'VER', TRUE FROM grupos_usuarios WHERE nombre = 'VENDEDOR'
UNION ALL
SELECT id, 'PRODUCTOS', 'VER', TRUE FROM grupos_usuarios WHERE nombre = 'VENDEDOR'
ON DUPLICATE KEY UPDATE permitido = permitido;

-- Insertar permisos para ALMACENERO
INSERT INTO permisos (grupo_id, modulo, accion, permitido)
SELECT id, 'ALMACEN', 'CREAR', TRUE FROM grupos_usuarios WHERE nombre = 'ALMACENERO'
UNION ALL
SELECT id, 'ALMACEN', 'VER', TRUE FROM grupos_usuarios WHERE nombre = 'ALMACENERO'
UNION ALL
SELECT id, 'ALMACEN', 'EDITAR', TRUE FROM grupos_usuarios WHERE nombre = 'ALMACENERO'
UNION ALL
SELECT id, 'PRODUCTOS', 'VER', TRUE FROM grupos_usuarios WHERE nombre = 'ALMACENERO'
ON DUPLICATE KEY UPDATE permitido = permitido;

-- Insertar permisos para CAJERO
INSERT INTO permisos (grupo_id, modulo, accion, permitido)
SELECT id, 'CAJA', 'CREAR', TRUE FROM grupos_usuarios WHERE nombre = 'CAJERO'
UNION ALL
SELECT id, 'CAJA', 'VER', TRUE FROM grupos_usuarios WHERE nombre = 'CAJERO'
UNION ALL
SELECT id, 'VENTAS', 'VER', TRUE FROM grupos_usuarios WHERE nombre = 'CAJERO'
ON DUPLICATE KEY UPDATE permitido = permitido;

-- Insertar módulos del sistema
INSERT INTO configuracion_modulos (modulo, habilitado) VALUES
('VENTAS', TRUE),
('CLIENTES', TRUE),
('PRODUCTOS', TRUE),
('ALMACEN', TRUE),
('CAJA', TRUE),
('REPORTES', TRUE),
('CONFIGURACION', TRUE),
('WHATSAPP', FALSE)
ON DUPLICATE KEY UPDATE modulo = modulo;

-- ============================================
-- VISTAS ÚTILES
-- ============================================

-- Vista de configuración completa del sistema
CREATE OR REPLACE VIEW v_configuracion_sistema AS
SELECT
    cs.*,
    CONCAT(u.nombres, ' ', u.apellidos) as ultimo_actualizador,
    (SELECT COUNT(*) FROM usuarios WHERE activo = TRUE) as total_usuarios_activos,
    (SELECT COUNT(*) FROM establecimientos WHERE activo = TRUE) as total_establecimientos_activos
FROM configuracion_sistema cs
LEFT JOIN usuarios u ON cs.usuario_actualizacion_id = u.id
WHERE cs.activo = TRUE;

-- Vista de estado de sincronización
CREATE OR REPLACE VIEW v_estado_sincronizacion AS
SELECT
    dispositivo_id,
    COUNT(*) as total_operaciones,
    SUM(CASE WHEN estado = 'PENDIENTE' THEN 1 ELSE 0 END) as pendientes,
    SUM(CASE WHEN estado = 'COMPLETADO' THEN 1 ELSE 0 END) as completados,
    SUM(CASE WHEN estado = 'ERROR' THEN 1 ELSE 0 END) as errores,
    MAX(fecha_creacion) as ultima_operacion,
    AVG(intentos) as promedio_intentos
FROM cola_sincronizacion
GROUP BY dispositivo_id;

-- Vista de permisos por grupo
CREATE OR REPLACE VIEW v_permisos_grupos AS
SELECT
    g.id as grupo_id,
    g.nombre as grupo_nombre,
    g.descripcion,
    g.acceso_total,
    p.modulo,
    p.accion,
    p.permitido
FROM grupos_usuarios g
LEFT JOIN permisos p ON g.id = p.grupo_id
WHERE g.activo = TRUE
ORDER BY g.nivel_jerarquia DESC, p.modulo, p.accion;

-- Vista de estadísticas de WhatsApp
CREATE OR REPLACE VIEW v_estadisticas_whatsapp AS
SELECT
    DATE(fecha_creacion) as fecha,
    tipo_mensaje,
    COUNT(*) as total_enviados,
    SUM(CASE WHEN estado = 'ENTREGADO' THEN 1 ELSE 0 END) as entregados,
    SUM(CASE WHEN estado = 'LEIDO' THEN 1 ELSE 0 END) as leidos,
    SUM(CASE WHEN estado = 'FALLIDO' THEN 1 ELSE 0 END) as fallidos,
    ROUND(SUM(CASE WHEN estado IN ('ENTREGADO', 'LEIDO') THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) as tasa_exito
FROM historial_whatsapp
WHERE fecha_creacion >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
GROUP BY DATE(fecha_creacion), tipo_mensaje
ORDER BY fecha DESC;

-- ============================================
-- PROCEDIMIENTOS ALMACENADOS
-- ============================================

DELIMITER //

-- Procedimiento para obtener permisos de un usuario
CREATE PROCEDURE sp_obtener_permisos_usuario(
    IN p_usuario_id INT
)
BEGIN
    SELECT
        u.id as usuario_id,
        u.nombres,
        u.apellidos,
        u.rol,
        g.nombre as grupo_nombre,
        g.acceso_total,
        p.modulo,
        p.accion,
        p.permitido
    FROM usuarios u
    LEFT JOIN grupos_usuarios g ON u.grupo_id = g.id
    LEFT JOIN permisos p ON g.id = p.grupo_id
    WHERE u.id = p_usuario_id
        AND u.activo = TRUE
        AND (g.activo = TRUE OR g.id IS NULL);
END //

-- Procedimiento para procesar cola de sincronización
CREATE PROCEDURE sp_procesar_cola_sincronizacion(
    IN p_dispositivo_id VARCHAR(100),
    IN p_limite INT
)
BEGIN
    DECLARE v_log_id INT;

    -- Crear log de sincronización
    INSERT INTO logs_sincronizacion (dispositivo_id, usuario_id, fecha_inicio)
    SELECT p_dispositivo_id, usuario_id, NOW()
    FROM cola_sincronizacion
    WHERE dispositivo_id = p_dispositivo_id
    LIMIT 1;

    SET v_log_id = LAST_INSERT_ID();

    -- Obtener operaciones pendientes
    SELECT
        id,
        uuid,
        tipo_operacion,
        tabla,
        datos_json,
        prioridad,
        intentos
    FROM cola_sincronizacion
    WHERE dispositivo_id = p_dispositivo_id
        AND estado = 'PENDIENTE'
        AND intentos < max_intentos
    ORDER BY prioridad DESC, fecha_creacion ASC
    LIMIT p_limite;

    -- Actualizar log
    UPDATE logs_sincronizacion
    SET operaciones_pendientes = (
        SELECT COUNT(*)
        FROM cola_sincronizacion
        WHERE dispositivo_id = p_dispositivo_id AND estado = 'PENDIENTE'
    )
    WHERE id = v_log_id;
END //

-- Procedimiento para verificar configuración de correo
CREATE PROCEDURE sp_verificar_configuracion_correo(
    IN p_config_id INT
)
BEGIN
    SELECT
        id,
        nombre,
        smtp_host,
        smtp_port,
        smtp_user,
        smtp_from_email,
        activo,
        verificado,
        fecha_verificacion
    FROM configuracion_correo
    WHERE id = p_config_id;
END //

-- Procedimiento para obtener configuración activa de WhatsApp
CREATE PROCEDURE sp_obtener_config_whatsapp_activa()
BEGIN
    SELECT
        id,
        api_provider,
        numero_whatsapp,
        envio_automatico,
        envio_post_venta,
        plantilla_agradecimiento,
        verificado
    FROM configuracion_whatsapp
    WHERE activo = TRUE
    ORDER BY fecha_actualizacion DESC
    LIMIT 1;
END //

DELIMITER ;

-- ============================================
-- ÍNDICES ADICIONALES PARA PERFORMANCE
-- ============================================

ALTER TABLE cola_sincronizacion
    ADD INDEX idx_dispositivo_estado (dispositivo_id, estado),
    ADD INDEX idx_tabla_operacion (tabla, tipo_operacion);

ALTER TABLE historial_whatsapp
    ADD INDEX idx_estado_fecha (estado, fecha_creacion);

-- ============================================
-- FIN DEL SCHEMA DE CONFIGURACIÓN
-- ============================================
