-- ============================================
-- SCHEMA INICIAL - SISTEMA GESTIÓN ÓPTICAS
-- ============================================

CREATE DATABASE IF NOT EXISTS opticas_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE opticas_db;

-- ============================================
-- TABLA: ESTABLECIMIENTOS
-- ============================================
CREATE TABLE establecimientos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(10) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    direccion TEXT,
    telefono VARCHAR(20),
    email VARCHAR(100),
    ruc VARCHAR(11) UNIQUE NOT NULL,
    razon_social VARCHAR(200) NOT NULL,
    logo_path VARCHAR(255),
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- TABLA: USUARIOS
-- ============================================
CREATE TABLE usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(10) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    telefono VARCHAR(20),
    rol ENUM('ADMIN', 'VENDEDOR', 'OPTOMETRA', 'CAJERO', 'ALMACENERO') NOT NULL,
    establecimiento_id INT NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    ultimo_acceso TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (establecimiento_id) REFERENCES establecimientos(id)
);

-- ============================================
-- TABLA: CLIENTES
-- ============================================
CREATE TABLE clientes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(10) UNIQUE NOT NULL,
    tipo_documento ENUM('DNI', 'RUC', 'PASAPORTE', 'CE') DEFAULT 'DNI',
    numero_documento VARCHAR(20) UNIQUE NOT NULL,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100),
    razon_social VARCHAR(200),
    direccion TEXT,
    telefono VARCHAR(20),
    celular VARCHAR(20),
    email VARCHAR(100),
    fecha_nacimiento DATE,
    sexo ENUM('M', 'F', 'O') DEFAULT 'O',
    ocupacion VARCHAR(100),
    establecimiento_id INT NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (establecimiento_id) REFERENCES establecimientos(id),
    INDEX idx_numero_documento (numero_documento),
    INDEX idx_nombres (nombres),
    INDEX idx_apellidos (apellidos)
);

-- ============================================
-- TABLA: PROVEEDORES
-- ============================================
CREATE TABLE proveedores (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(10) UNIQUE NOT NULL,
    ruc VARCHAR(11) UNIQUE NOT NULL,
    razon_social VARCHAR(200) NOT NULL,
    nombre_comercial VARCHAR(200),
    direccion TEXT,
    telefono VARCHAR(20),
    email VARCHAR(100),
    contacto_nombre VARCHAR(100),
    contacto_telefono VARCHAR(20),
    contacto_email VARCHAR(100),
    condiciones_pago TEXT,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- TABLA: CATEGORÍAS DE PRODUCTOS
-- ============================================
CREATE TABLE categorias (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(10) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLA: PRODUCTOS
-- ============================================
CREATE TABLE productos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(20) UNIQUE NOT NULL,
    descripcion VARCHAR(500) NOT NULL,
    marca VARCHAR(100),
    modelo VARCHAR(100),
    categoria_id INT,
    tipo ENUM('MONTURA', 'SOLAR', 'LUNA', 'ACCESORIO', 'LENTE_CONTACTO') NOT NULL,
    precio_compra DECIMAL(10,2) DEFAULT 0.00,
    precio_venta DECIMAL(10,2) NOT NULL,
    stock_minimo INT DEFAULT 0,
    stock_actual INT DEFAULT 0,
    unidad_medida ENUM('UNI', 'PAR', 'SET', 'KG', 'LT') DEFAULT 'UNI',
    requiere_graduacion BOOLEAN DEFAULT FALSE,
    activo BOOLEAN DEFAULT TRUE,
    imagen_path VARCHAR(255),
    observaciones TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id),
    INDEX idx_codigo (codigo),
    INDEX idx_descripcion (descripcion),
    INDEX idx_marca (marca)
);

-- ============================================
-- TABLA: GRADUACIONES / EXÁMENES
-- ============================================
CREATE TABLE graduaciones (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(15) UNIQUE NOT NULL,
    cliente_id INT NOT NULL,
    optometra_usuario_id INT NOT NULL,
    fecha_examen DATE NOT NULL,
    tipo_examen ENUM('PROPIO', 'EXTERNO') DEFAULT 'PROPIO',
    clinica_externa VARCHAR(200),
    
    -- OJO DERECHO - VISIÓN LEJANA
    od_lejos_esferico DECIMAL(4,2),
    od_lejos_cilindro DECIMAL(4,2),
    od_lejos_eje INT,
    od_lejos_av VARCHAR(10),
    od_lejos_dp DECIMAL(4,1),
    od_lejos_prisma DECIMAL(4,2),
    od_lejos_adicion DECIMAL(4,2),
    od_lejos_np DECIMAL(4,1),
    
    -- OJO IZQUIERDO - VISIÓN LEJANA
    oi_lejos_esferico DECIMAL(4,2),
    oi_lejos_cilindro DECIMAL(4,2),
    oi_lejos_eje INT,
    oi_lejos_av VARCHAR(10),
    oi_lejos_dp DECIMAL(4,1),
    oi_lejos_prisma DECIMAL(4,2),
    oi_lejos_adicion DECIMAL(4,2),
    oi_lejos_np DECIMAL(4,1),
    
    -- OJO DERECHO - VISIÓN CERCANA
    od_cerca_esferico DECIMAL(4,2),
    od_cerca_cilindro DECIMAL(4,2),
    od_cerca_eje INT,
    od_cerca_av VARCHAR(10),
    od_cerca_dp DECIMAL(4,1),
    od_cerca_prisma DECIMAL(4,2),
    od_cerca_np DECIMAL(4,1),
    
    -- OJO IZQUIERDO - VISIÓN CERCANA
    oi_cerca_esferico DECIMAL(4,2),
    oi_cerca_cilindro DECIMAL(4,2),
    oi_cerca_eje INT,
    oi_cerca_av VARCHAR(10),
    oi_cerca_dp DECIMAL(4,1),
    oi_cerca_prisma DECIMAL(4,2),
    oi_cerca_np DECIMAL(4,1),
    
    -- QUERATOMETRÍA
    od_cb DECIMAL(4,2),
    od_contacto DECIMAL(4,2),
    od_diametro DECIMAL(4,1),
    oi_cb DECIMAL(4,2),
    oi_contacto DECIMAL(4,2),
    oi_diametro DECIMAL(4,1),
    
    notas TEXT,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (cliente_id) REFERENCES clientes(id),
    FOREIGN KEY (optometra_usuario_id) REFERENCES usuarios(id),
    INDEX idx_cliente (cliente_id),
    INDEX idx_fecha_examen (fecha_examen)
);

-- ============================================
-- TABLA: VENTAS
-- ============================================
CREATE TABLE ventas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(15) UNIQUE NOT NULL,
    tipo_documento ENUM('TICKET', 'BOLETA', 'FACTURA') NOT NULL,
    serie VARCHAR(4) NOT NULL,
    numero VARCHAR(8) NOT NULL,
    fecha_emision DATE NOT NULL,
    fecha_entrega DATE,
    hora_entrega TIME,
    cliente_id INT NOT NULL,
    vendedor_usuario_id INT NOT NULL,
    establecimiento_id INT NOT NULL,
    
    subtotal DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    descuento_monto DECIMAL(10,2) DEFAULT 0.00,
    igv DECIMAL(10,2) DEFAULT 0.00,
    total DECIMAL(10,2) NOT NULL,
    
    tipo_pago ENUM('CONTADO', 'CREDITO') DEFAULT 'CONTADO',
    estado ENUM('PENDIENTE', 'ENTREGADO', 'ANULADO') DEFAULT 'PENDIENTE',
    
    observaciones TEXT,
    graduacion_id INT,
    
    -- CAMPOS SUNAT
    hash_cpe VARCHAR(100),
    xml_firmado LONGTEXT,
    pdf_path VARCHAR(255),
    codigo_respuesta_sunat VARCHAR(10),
    mensaje_respuesta_sunat TEXT,
    fecha_envio_sunat TIMESTAMP NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (cliente_id) REFERENCES clientes(id),
    FOREIGN KEY (vendedor_usuario_id) REFERENCES usuarios(id),
    FOREIGN KEY (establecimiento_id) REFERENCES establecimientos(id),
    FOREIGN KEY (graduacion_id) REFERENCES graduaciones(id),
    
    UNIQUE KEY uk_documento (tipo_documento, serie, numero),
    INDEX idx_fecha_emision (fecha_emision),
    INDEX idx_cliente (cliente_id),
    INDEX idx_estado (estado)
);

-- ============================================
-- TABLA: DETALLES DE VENTA
-- ============================================
CREATE TABLE venta_detalles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    venta_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad DECIMAL(10,2) NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    descuento_porcentaje DECIMAL(5,2) DEFAULT 0.00,
    descuento_monto DECIMAL(10,2) DEFAULT 0.00,
    subtotal DECIMAL(10,2) NOT NULL,
    observaciones VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (venta_id) REFERENCES ventas(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id),
    INDEX idx_venta (venta_id),
    INDEX idx_producto (producto_id)
);

-- ============================================
-- INSERTAR DATOS INICIALES
-- ============================================

-- Establecimiento principal
INSERT INTO establecimientos (codigo, nombre, direccion, telefono, email, ruc, razon_social) VALUES
('EST001', 'Instituto Oftalmológico Wong', 'AV. GUARDIA CIVIL 554 - SAN ISIDRO', '01-4567890', 'contacto@opticaswong.com', '20123456789', 'INSTITUTO OFTALMOLOGICO WONG S.A.C.');

-- Categorías
INSERT INTO categorias (codigo, nombre, descripcion) VALUES
('CAT001', 'MONTURAS', 'Monturas para lentes oftálmicos'),
('CAT002', 'SOLARES', 'Lentes de sol y solares'),
('CAT003', 'LUNAS', 'Lunas oftálmicas y cristales'),
('CAT004', 'ACCESORIOS', 'Estuches, paños y accesorios'),
('CAT005', 'LENTES_CONTACTO', 'Lentes de contacto blandos y rígidos');

-- Usuario administrador por defecto
INSERT INTO usuarios (codigo, username, password_hash, nombres, apellidos, email, rol, establecimiento_id) VALUES
('USR001', 'admin', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Administrador', 'Sistema', 'admin@opticas.com', 'ADMIN', 1);
-- Contraseña por defecto: "admin123"

-- Productos de ejemplo
INSERT INTO productos (codigo, descripcion, marca, modelo, categoria_id, tipo, precio_compra, precio_venta, stock_actual) VALUES
('MON001', 'MONTURA ADULTO INFINIT - MAX BM DK WOOD-135', 'INFINIT', 'MAX BM DK WOOD-135', 1, 'MONTURA', 200.00, 400.00, 8),
('SOL001', 'SOLARES INFINIT - HAPPINESS', 'INFINIT', 'HAPPINESS', 2, 'SOLAR', 125.00, 250.00, 12),
('LUN001', 'LUNA MONOFOCAL RESINAS', 'ESSILOR', 'MONOFOCAL', 3, 'LUNA', 250.00, 500.00, 50),
('ACC001', 'ESTUCHE SOLAR TRANSITION', 'GENERIC', 'STANDARD', 4, 'ACCESORIO', 50.00, 100.00, 100);

-- Cliente de ejemplo
INSERT INTO clientes (codigo, tipo_documento, numero_documento, nombres, apellidos, direccion, telefono, email, establecimiento_id) VALUES
('CLI001', 'DNI', '12345678', 'CARLOS', 'MEZA PAREDES', 'Av. Los Pinos 123', '987654321', 'carlos@email.com', 1);
