// ============================================
// CONFIGURACIÓN DE BASE DE DATOS - SEQUELIZE
// ============================================

const { Sequelize } = require('sequelize');
const logger = require('../utils/logger');

// Configuración de la base de datos
const sequelize = new Sequelize(
    process.env.DB_NAME || 'opticas_db',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',
    {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        dialect: 'mysql',
        dialectOptions: {
            charset: 'utf8mb4',
            collate: 'utf8mb4_unicode_ci',
            timezone: '+00:00',
        },
        pool: {
            max: 10,
            min: 0,
            acquire: 30000,
            idle: 10000
        },
        logging: (msg) => {
            if (process.env.NODE_ENV === 'development') {
                logger.debug(`🗄️  ${msg}`);
            }
        },
        benchmark: true,
        define: {
            timestamps: true,
            underscored: true,
            freezeTableName: true,
            charset: 'utf8mb4',
            collate: 'utf8mb4_unicode_ci'
        }
    }
);

// Función para probar la conexión
const testConnection = async () => {
    try {
        await sequelize.authenticate();
        logger.info('✅ Conexión a MySQL establecida correctamente');
        return true;
    } catch (error) {
        logger.error('❌ No se pudo conectar a la base de datos:', error.message);
        return false;
    }
};

// Función para sincronizar modelos
const syncModels = async (force = false) => {
    try {
        await sequelize.sync({ force, alter: !force });
        logger.info(`✅ Modelos sincronizados ${force ? '(recreados)' : '(actualizados)'}`);
        return true;
    } catch (error) {
        logger.error('❌ Error al sincronizar modelos:', error.message);
        return false;
    }
};

// Función para cerrar la conexión
const closeConnection = async () => {
    try {
        await sequelize.close();
        logger.info('🔐 Conexión a la base de datos cerrada');
    } catch (error) {
        logger.error('❌ Error al cerrar la conexión:', error.message);
    }
};

// Configuración específica por ambiente
const config = {
    development: {
        database: process.env.DB_NAME || 'opticas_db',
        username: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        dialect: 'mysql',
        logging: console.log,
        pool: {
            max: 5,
            min: 0,
            acquire: 30000,
            idle: 10000
        }
    },
    production: {
        database: process.env.DB_NAME,
        username: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        host: process.env.DB_HOST,
        port: process.env.DB_PORT || 3306,
        dialect: 'mysql',
        logging: false,
        pool: {
            max: 20,
            min: 5,
            acquire: 30000,
            idle: 10000
        },
        dialectOptions: {
            ssl: process.env.DB_SSL === 'true' ? {
                require: true,
                rejectUnauthorized: false
            } : false
        }
    }
};

module.exports = {
    sequelize,
    testConnection,
    syncModels,
    closeConnection,
    config
};
