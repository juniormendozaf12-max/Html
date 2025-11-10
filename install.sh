#!/bin/bash

# ============================================
# SCRIPT DE INSTALACIÓN - SISTEMA ÓPTICAS
# ============================================

echo "╔══════════════════════════════════════════╗"
echo "║   INSTALACIÓN SISTEMA GESTIÓN ÓPTICAS   ║"
echo "║              Versión 4.0.0               ║"
echo "╚══════════════════════════════════════════╝"
echo ""

# Colores para output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# ============================================
# 1. VERIFICAR REQUISITOS
# ============================================

echo -e "${BLUE}[1/10]${NC} Verificando requisitos del sistema..."

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js no está instalado${NC}"
    echo "   Instala Node.js desde: https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo -e "${RED}❌ Node.js versión 16+ requerida (actual: $(node -v))${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Node.js $(node -v)${NC}"

# Verificar npm
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm no está instalado${NC}"
    exit 1
fi
echo -e "${GREEN}✅ npm $(npm -v)${NC}"

# Verificar MySQL
if ! command -v mysql &> /dev/null; then
    echo -e "${RED}❌ MySQL no está instalado${NC}"
    echo "   Instala MySQL desde: https://dev.mysql.com/downloads/"
    exit 1
fi
echo -e "${GREEN}✅ MySQL encontrado${NC}"

# Verificar mysqldump (para backups)
if ! command -v mysqldump &> /dev/null; then
    echo -e "${YELLOW}⚠️  mysqldump no encontrado - backups automáticos no funcionarán${NC}"
fi

# Verificar Git (opcional)
if command -v git &> /dev/null; then
    echo -e "${GREEN}✅ Git $(git --version | cut -d' ' -f3)${NC}"
fi

echo ""

# ============================================
# 2. CONFIGURACIÓN DE BASE DE DATOS
# ============================================

echo -e "${BLUE}[2/10]${NC} Configuración de base de datos..."
echo ""

read -p "Nombre de la base de datos [opticas_db]: " DB_NAME
DB_NAME=${DB_NAME:-opticas_db}

read -p "Usuario MySQL [root]: " DB_USER
DB_USER=${DB_USER:-root}

read -sp "Contraseña MySQL: " DB_PASSWORD
echo ""

read -p "Host MySQL [localhost]: " DB_HOST
DB_HOST=${DB_HOST:-localhost}

read -p "Puerto MySQL [3306]: " DB_PORT
DB_PORT=${DB_PORT:-3306}

# Probar conexión
echo ""
echo "Probando conexión a MySQL..."
mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASSWORD" -e "SELECT 1" > /dev/null 2>&1

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Conexión exitosa${NC}"
else
    echo -e "${RED}❌ Error al conectar a MySQL${NC}"
    echo "   Verifica las credenciales y vuelve a intentar"
    exit 1
fi

echo ""

# ============================================
# 3. CREAR BASE DE DATOS
# ============================================

echo -e "${BLUE}[3/10]${NC} Creando base de datos..."

mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASSWORD" <<EOF
CREATE DATABASE IF NOT EXISTS $DB_NAME CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE $DB_NAME;
EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Base de datos creada: $DB_NAME${NC}"
else
    echo -e "${RED}❌ Error al crear base de datos${NC}"
    exit 1
fi

echo ""

# ============================================
# 4. INSTALAR DEPENDENCIAS BACKEND
# ============================================

echo -e "${BLUE}[4/10]${NC} Instalando dependencias del backend..."
cd backend

npm install

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Dependencias backend instaladas${NC}"
else
    echo -e "${RED}❌ Error al instalar dependencias backend${NC}"
    exit 1
fi

cd ..
echo ""

# ============================================
# 5. INSTALAR DEPENDENCIAS FRONTEND
# ============================================

echo -e "${BLUE}[5/10]${NC} Instalando dependencias del frontend..."
cd frontend

npm install

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Dependencias frontend instaladas${NC}"
else
    echo -e "${RED}❌ Error al instalar dependencias frontend${NC}"
    exit 1
fi

cd ..
echo ""

# ============================================
# 6. CONFIGURAR VARIABLES DE ENTORNO
# ============================================

echo -e "${BLUE}[6/10]${NC} Configurando variables de entorno..."

# Backend .env
cat > backend/.env <<EOF
# Base de Datos
DB_HOST=$DB_HOST
DB_PORT=$DB_PORT
DB_USER=$DB_USER
DB_PASSWORD=$DB_PASSWORD
DB_NAME=$DB_NAME

# JWT
JWT_SECRET=$(openssl rand -base64 32)
JWT_EXPIRATION=24h

# Servidor
PORT=3000
NODE_ENV=production

# Encriptación
ENCRYPTION_KEY=$(openssl rand -base64 32)

# Backups
BACKUP_DIR=./backups
BACKUP_SCHEDULE=0 2 * * *
MAX_BACKUPS=30

# SMTP (Opcional - configurar después)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=

# WhatsApp (Opcional - configurar después)
WHATSAPP_VERIFY_TOKEN=$(openssl rand -base64 16)
EOF

echo -e "${GREEN}✅ Variables de entorno configuradas${NC}"
echo ""

# ============================================
# 7. EJECUTAR SCRIPTS SQL
# ============================================

echo -e "${BLUE}[7/10]${NC} Ejecutando scripts SQL..."

# Array de scripts SQL en orden
SQL_SCRIPTS=(
    "caja-tesoreria-schema.sql"
    "almacen-schema.sql"
    "reportes-schema.sql"
    "configuracion-schema.sql"
)

for script in "${SQL_SCRIPTS[@]}"; do
    if [ -f "database/$script" ]; then
        echo "   Ejecutando: $script"
        mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" < "database/$script"

        if [ $? -eq 0 ]; then
            echo -e "   ${GREEN}✅ $script${NC}"
        else
            echo -e "   ${RED}❌ Error en $script${NC}"
        fi
    else
        echo -e "   ${YELLOW}⚠️  $script no encontrado${NC}"
    fi
done

echo ""

# ============================================
# 8. CREAR DIRECTORIOS NECESARIOS
# ============================================

echo -e "${BLUE}[8/10]${NC} Creando directorios necesarios..."

mkdir -p backend/uploads/logos
mkdir -p backend/backups
mkdir -p backend/logs

echo -e "${GREEN}✅ Directorios creados${NC}"
echo ""

# ============================================
# 9. CREAR USUARIO ADMINISTRADOR
# ============================================

echo -e "${BLUE}[9/10]${NC} Crear usuario administrador..."
echo ""

read -p "Email del administrador: " ADMIN_EMAIL
read -p "Nombre del administrador: " ADMIN_NAME
read -sp "Contraseña del administrador: " ADMIN_PASSWORD
echo ""

# Hash de la contraseña (usando bcrypt con Node.js)
ADMIN_PASSWORD_HASH=$(node -e "const bcrypt = require('bcrypt'); console.log(bcrypt.hashSync('$ADMIN_PASSWORD', 10))")

mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" <<EOF
INSERT INTO usuarios (
    nombres, apellidos, email, username, password,
    rol, grupo_id, activo, email_verificado
) VALUES (
    '$ADMIN_NAME', 'Admin', '$ADMIN_EMAIL', 'admin',
    '$ADMIN_PASSWORD_HASH', 'ADMIN',
    (SELECT id FROM grupos_usuarios WHERE nombre = 'ADMINISTRADOR' LIMIT 1),
    TRUE, TRUE
) ON DUPLICATE KEY UPDATE email = '$ADMIN_EMAIL';
EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Usuario administrador creado${NC}"
else
    echo -e "${YELLOW}⚠️  Usuario administrador podría ya existir${NC}"
fi

echo ""

# ============================================
# 10. RESUMEN E INSTRUCCIONES
# ============================================

echo -e "${BLUE}[10/10]${NC} Instalación completada"
echo ""
echo "╔══════════════════════════════════════════╗"
echo "║         INSTALACIÓN EXITOSA ✅           ║"
echo "╚══════════════════════════════════════════╝"
echo ""
echo -e "${GREEN}Sistema instalado correctamente${NC}"
echo ""
echo "PRÓXIMOS PASOS:"
echo ""
echo "1. Iniciar el backend:"
echo -e "   ${YELLOW}cd backend && npm start${NC}"
echo ""
echo "2. Iniciar el frontend (en otra terminal):"
echo -e "   ${YELLOW}cd frontend && npm start${NC}"
echo ""
echo "3. Acceder a la aplicación:"
echo -e "   ${BLUE}http://localhost:3001${NC}"
echo ""
echo "4. Credenciales de acceso:"
echo "   Usuario: admin"
echo "   Contraseña: [la que configuraste]"
echo ""
echo "CONFIGURACIONES PENDIENTES:"
echo ""
echo "• SMTP para envío de correos (backend/.env)"
echo "• WhatsApp para notificaciones (Configuración → WhatsApp)"
echo "• Logo de la empresa (Configuración → Sistema)"
echo ""
echo "DOCUMENTACIÓN:"
echo "• Módulo Caja: MODULO-CAJA-TESORERIA-README.md"
echo "• Módulo Almacén: MODULO-ALMACEN-RESUMEN.md"
echo "• Módulo Reportes: MODULO-REPORTES-README.md"
echo "• Módulo Configuración: MODULO-CONFIGURACION-README.md"
echo ""
echo -e "${GREEN}¡Gracias por usar el Sistema de Gestión Ópticas!${NC}"
echo ""
