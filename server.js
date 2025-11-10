// ============================================
// SERVIDOR PRINCIPAL - SISTEMA ÓPTICAS
// ============================================

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

// Importar configuraciones
const { sequelize } = require('./config/database');
const logger = require('./utils/logger');

// Importar rutas
const authRoutes = require('./routes/auth');
const clientesRoutes = require('./routes/clientes');
const productosRoutes = require('./routes/productos');
const ventasRoutes = require('./routes/ventas');
const graduacionesRoutes = require('./routes/graduaciones');
const reportesRoutes = require('./routes/reportes');
const configuracionRoutes = require('./routes/configuracion');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// MIDDLEWARES GENERALES
// ============================================

// Seguridad
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
}));

// CORS
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
    optionsSuccessStatus: 200
}));

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // máximo 100 requests por IP
    message: {
        error: 'Demasiadas peticiones desde esta IP, intente nuevamente en 15 minutos.'
    }
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Compresión
app.use(compression());

// Logging
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('combined', { 
        stream: { 
            write: (message) => logger.info(message.trim()) 
        }
    }));
} else {
    app.use(morgan('combined'));
}

// Archivos estáticos
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ============================================
// RUTAS API
// ============================================

app.use('/api/auth', authRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/ventas', ventasRoutes);
app.use('/api/graduaciones', graduacionesRoutes);
app.use('/api/reportes', reportesRoutes);
app.use('/api/configuracion', configuracionRoutes);

// ============================================
// RUTA DE ESTADO/HEALTH CHECK
// ============================================
app.get('/api/health', async (req, res) => {
    try {
        // Verificar conexión a base de datos
        await sequelize.authenticate();
        
        res.json({
            status: 'OK',
            message: 'API del Sistema de Ópticas funcionando correctamente',
            timestamp: new Date().toISOString(),
            version: '1.0.0',
            database: 'Conectado',
            environment: process.env.NODE_ENV || 'development'
        });
    } catch (error) {
        logger.error('Health check failed:', error);
        res.status(503).json({
            status: 'ERROR',
            message: 'Problema de conexión con la base de datos',
            timestamp: new Date().toISOString()
        });
    }
});

// ============================================
// MANEJO DE ERRORES
// ============================================

// Ruta no encontrada
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Ruta no encontrada',
        message: `La ruta ${req.originalUrl} no existe en este servidor`,
        timestamp: new Date().toISOString()
    });
});

// Middleware de manejo de errores
app.use((err, req, res, next) => {
    logger.error('Error no manejado:', {
        error: err.message,
        stack: err.stack,
        url: req.url,
        method: req.method,
        ip: req.ip,
        userAgent: req.get('User-Agent')
    });

    // Error de validación de Sequelize
    if (err.name === 'SequelizeValidationError') {
        return res.status(400).json({
            error: 'Error de validación',
            message: err.errors.map(e => e.message).join(', '),
            timestamp: new Date().toISOString()
        });
    }

    // Error de clave duplicada
    if (err.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({
            error: 'Conflicto de datos',
            message: 'El registro ya existe en la base de datos',
            timestamp: new Date().toISOString()
        });
    }

    // Error JWT
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
            error: 'Token inválido',
            message: 'Por favor, inicie sesión nuevamente',
            timestamp: new Date().toISOString()
        });
    }

    // Error JWT expirado
    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
            error: 'Sesión expirada',
            message: 'Su sesión ha expirado, por favor inicie sesión nuevamente',
            timestamp: new Date().toISOString()
        });
    }

    // Error genérico del servidor
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        error: statusCode === 500 ? 'Error interno del servidor' : err.message,
        message: statusCode === 500 ? 'Ocurrió un problema inesperado' : err.message,
        timestamp: new Date().toISOString(),
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// ============================================
// INICIO DEL SERVIDOR
// ============================================

async function startServer() {
    try {
        // Verificar conexión a la base de datos
        await sequelize.authenticate();
        logger.info('✅ Conexión a la base de datos establecida correctamente');

        // Sincronizar modelos (solo en desarrollo)
        if (process.env.NODE_ENV === 'development') {
            await sequelize.sync({ alter: false });
            logger.info('✅ Modelos de base de datos sincronizados');
        }

        // Iniciar servidor
        const server = app.listen(PORT, () => {
            logger.info(`🚀 Servidor de Ópticas API iniciado en puerto ${PORT}`);
            logger.info(`🌐 Ambiente: ${process.env.NODE_ENV || 'development'}`);
            logger.info(`📊 Health check: http://localhost:${PORT}/api/health`);
        });

        // Manejo graceful del cierre
        process.on('SIGTERM', () => {
            logger.info('SIGTERM recibido, cerrando servidor gracefully...');
            server.close(() => {
                logger.info('Servidor cerrado');
                process.exit(0);
            });
        });

        process.on('SIGINT', () => {
            logger.info('SIGINT recibido, cerrando servidor gracefully...');
            server.close(() => {
                logger.info('Servidor cerrado');
                process.exit(0);
            });
        });

    } catch (error) {
        logger.error('❌ Error al iniciar el servidor:', error);
        process.exit(1);
    }
}

// Iniciar el servidor
if (require.main === module) {
    startServer();
}

module.exports = app;
