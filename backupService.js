// ============================================
// SERVICIO: BACKUP AUTOMÁTICO DE BASE DE DATOS
// ============================================

const cron = require('node-cron');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const { sequelize } = require('../config/database');
const { QueryTypes } = require('sequelize');

class BackupService {
    constructor() {
        this.backupDir = process.env.BACKUP_DIR || './backups';
        this.backupSchedule = process.env.BACKUP_SCHEDULE || '0 2 * * *'; // 2 AM diario
        this.maxBackups = parseInt(process.env.MAX_BACKUPS) || 30; // Mantener 30 backups
        this.cronJob = null;

        // Crear directorio de backups si no existe
        this.ensureBackupDirectory();
    }

    // ============================================
    // INICIALIZACIÓN
    // ============================================

    ensureBackupDirectory() {
        if (!fs.existsSync(this.backupDir)) {
            fs.mkdirSync(this.backupDir, { recursive: true });
            console.log(`📁 Directorio de backups creado: ${this.backupDir}`);
        }
    }

    // ============================================
    // BACKUP MANUAL
    // ============================================

    async crearBackup(tipo = 'MANUAL') {
        return new Promise((resolve, reject) => {
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const filename = `backup_${tipo}_${timestamp}.sql`;
            const filepath = path.join(this.backupDir, filename);

            const dbConfig = {
                host: process.env.DB_HOST || 'localhost',
                port: process.env.DB_PORT || 3306,
                user: process.env.DB_USER || 'root',
                password: process.env.DB_PASSWORD || '',
                database: process.env.DB_NAME || 'opticas_db'
            };

            // Comando mysqldump
            const command = `mysqldump -h ${dbConfig.host} -P ${dbConfig.port} -u ${dbConfig.user} ${dbConfig.password ? `-p${dbConfig.password}` : ''} ${dbConfig.database} > "${filepath}"`;

            console.log(`🔄 Iniciando backup ${tipo}...`);

            exec(command, async (error, stdout, stderr) => {
                if (error) {
                    console.error(`❌ Error al crear backup: ${error.message}`);
                    await this.registrarBackup(filename, tipo, 'ERROR', error.message);
                    reject(error);
                    return;
                }

                if (stderr && !stderr.includes('Using a password')) {
                    console.warn(`⚠️ Advertencia: ${stderr}`);
                }

                // Comprimir el backup
                const compressedFile = await this.comprimirBackup(filepath);

                if (compressedFile) {
                    // Eliminar archivo sin comprimir
                    fs.unlinkSync(filepath);

                    const stats = fs.statSync(compressedFile);
                    const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);

                    console.log(`✅ Backup creado exitosamente: ${path.basename(compressedFile)} (${sizeMB} MB)`);

                    await this.registrarBackup(
                        path.basename(compressedFile),
                        tipo,
                        'COMPLETADO',
                        null,
                        stats.size
                    );

                    // Limpiar backups antiguos
                    await this.limpiarBackupsAntiguos();

                    resolve({
                        success: true,
                        filename: path.basename(compressedFile),
                        filepath: compressedFile,
                        size: stats.size,
                        sizeMB: sizeMB
                    });
                } else {
                    reject(new Error('Error al comprimir backup'));
                }
            });
        });
    }

    // ============================================
    // COMPRESIÓN
    // ============================================

    async comprimirBackup(filepath) {
        return new Promise((resolve, reject) => {
            const gzipFile = `${filepath}.gz`;
            const command = `gzip -c "${filepath}" > "${gzipFile}"`;

            exec(command, (error, stdout, stderr) => {
                if (error) {
                    console.error(`❌ Error al comprimir: ${error.message}`);
                    resolve(null);
                    return;
                }

                resolve(gzipFile);
            });
        });
    }

    // ============================================
    // RESTAURACIÓN
    // ============================================

    async restaurarBackup(filename) {
        return new Promise((resolve, reject) => {
            const filepath = path.join(this.backupDir, filename);

            if (!fs.existsSync(filepath)) {
                reject(new Error('Archivo de backup no encontrado'));
                return;
            }

            const dbConfig = {
                host: process.env.DB_HOST || 'localhost',
                port: process.env.DB_PORT || 3306,
                user: process.env.DB_USER || 'root',
                password: process.env.DB_PASSWORD || '',
                database: process.env.DB_NAME || 'opticas_db'
            };

            let command;

            // Si es archivo comprimido
            if (filename.endsWith('.gz')) {
                command = `gunzip < "${filepath}" | mysql -h ${dbConfig.host} -P ${dbConfig.port} -u ${dbConfig.user} ${dbConfig.password ? `-p${dbConfig.password}` : ''} ${dbConfig.database}`;
            } else {
                command = `mysql -h ${dbConfig.host} -P ${dbConfig.port} -u ${dbConfig.user} ${dbConfig.password ? `-p${dbConfig.password}` : ''} ${dbConfig.database} < "${filepath}"`;
            }

            console.log(`🔄 Restaurando backup: ${filename}...`);

            exec(command, async (error, stdout, stderr) => {
                if (error) {
                    console.error(`❌ Error al restaurar backup: ${error.message}`);
                    await this.registrarBackup(filename, 'RESTAURACION', 'ERROR', error.message);
                    reject(error);
                    return;
                }

                console.log(`✅ Backup restaurado exitosamente: ${filename}`);

                await this.registrarBackup(filename, 'RESTAURACION', 'COMPLETADO');

                resolve({
                    success: true,
                    filename: filename
                });
            });
        });
    }

    // ============================================
    // BACKUP AUTOMÁTICO
    // ============================================

    iniciarBackupAutomatico() {
        if (this.cronJob) {
            console.log('⚠️ Backup automático ya está activo');
            return;
        }

        console.log(`🔄 Iniciando backup automático con schedule: ${this.backupSchedule}`);

        this.cronJob = cron.schedule(this.backupSchedule, async () => {
            console.log('⏰ Ejecutando backup automático programado...');
            try {
                await this.crearBackup('AUTOMATICO');
            } catch (error) {
                console.error('❌ Error en backup automático:', error);
            }
        });

        // Ejecutar backup inmediatamente al iniciar
        setTimeout(async () => {
            console.log('🔄 Ejecutando backup inicial...');
            try {
                await this.crearBackup('INICIAL');
            } catch (error) {
                console.error('❌ Error en backup inicial:', error);
            }
        }, 5000); // 5 segundos después de iniciar
    }

    detenerBackupAutomatico() {
        if (this.cronJob) {
            this.cronJob.stop();
            this.cronJob = null;
            console.log('🛑 Backup automático detenido');
        }
    }

    // ============================================
    // GESTIÓN DE BACKUPS
    // ============================================

    async listarBackups() {
        try {
            const files = fs.readdirSync(this.backupDir);
            const backups = files
                .filter(file => file.startsWith('backup_') && (file.endsWith('.sql') || file.endsWith('.sql.gz')))
                .map(file => {
                    const filepath = path.join(this.backupDir, file);
                    const stats = fs.statSync(filepath);
                    return {
                        filename: file,
                        filepath: filepath,
                        size: stats.size,
                        sizeMB: (stats.size / (1024 * 1024)).toFixed(2),
                        created: stats.birthtime,
                        modified: stats.mtime
                    };
                })
                .sort((a, b) => b.created - a.created);

            return backups;
        } catch (error) {
            console.error('Error al listar backups:', error);
            return [];
        }
    }

    async limpiarBackupsAntiguos() {
        try {
            const backups = await this.listarBackups();

            if (backups.length > this.maxBackups) {
                const backupsAEliminar = backups.slice(this.maxBackups);

                console.log(`🗑️ Limpiando ${backupsAEliminar.length} backups antiguos...`);

                for (const backup of backupsAEliminar) {
                    fs.unlinkSync(backup.filepath);
                    console.log(`   Eliminado: ${backup.filename}`);
                }

                console.log(`✅ Limpieza completada. Manteniendo ${this.maxBackups} backups más recientes.`);
            }
        } catch (error) {
            console.error('Error al limpiar backups antiguos:', error);
        }
    }

    async eliminarBackup(filename) {
        try {
            const filepath = path.join(this.backupDir, filename);

            if (!fs.existsSync(filepath)) {
                return {
                    success: false,
                    error: 'Archivo no encontrado'
                };
            }

            fs.unlinkSync(filepath);

            console.log(`🗑️ Backup eliminado: ${filename}`);

            await this.registrarBackup(filename, 'ELIMINACION', 'COMPLETADO');

            return {
                success: true,
                filename: filename
            };
        } catch (error) {
            console.error('Error al eliminar backup:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // ============================================
    // REGISTRO EN BASE DE DATOS
    // ============================================

    async registrarBackup(filename, tipo, estado, error_mensaje = null, tamanio = null) {
        try {
            await sequelize.query(
                `INSERT INTO backups_bd (
                    filename, tipo, estado, tamanio_bytes, error_mensaje
                ) VALUES (
                    :filename, :tipo, :estado, :tamanio, :error_mensaje
                )`,
                {
                    replacements: {
                        filename,
                        tipo,
                        estado,
                        tamanio,
                        error_mensaje
                    },
                    type: QueryTypes.INSERT
                }
            );
        } catch (error) {
            console.error('Error al registrar backup en BD:', error);
        }
    }

    async obtenerHistorialBackups(limite = 50) {
        try {
            const historial = await sequelize.query(
                `SELECT
                    id,
                    filename,
                    tipo,
                    estado,
                    tamanio_bytes,
                    ROUND(tamanio_bytes / (1024 * 1024), 2) as tamanio_mb,
                    error_mensaje,
                    fecha_creacion
                FROM backups_bd
                ORDER BY fecha_creacion DESC
                LIMIT :limite`,
                {
                    replacements: { limite },
                    type: QueryTypes.SELECT
                }
            );

            return historial;
        } catch (error) {
            console.error('Error al obtener historial de backups:', error);
            return [];
        }
    }

    // ============================================
    // ESTADÍSTICAS
    // ============================================

    async obtenerEstadisticas() {
        try {
            const [stats] = await sequelize.query(
                `SELECT
                    COUNT(*) as total_backups,
                    SUM(CASE WHEN estado = 'COMPLETADO' THEN 1 ELSE 0 END) as exitosos,
                    SUM(CASE WHEN estado = 'ERROR' THEN 1 ELSE 0 END) as fallidos,
                    SUM(tamanio_bytes) as tamanio_total,
                    ROUND(SUM(tamanio_bytes) / (1024 * 1024 * 1024), 2) as tamanio_total_gb,
                    AVG(tamanio_bytes) as tamanio_promedio,
                    ROUND(AVG(tamanio_bytes) / (1024 * 1024), 2) as tamanio_promedio_mb,
                    MAX(fecha_creacion) as ultimo_backup
                FROM backups_bd
                WHERE tipo IN ('AUTOMATICO', 'MANUAL', 'INICIAL')`,
                { type: QueryTypes.SELECT }
            );

            const backupsEnDisco = await this.listarBackups();

            return {
                database: stats,
                disk: {
                    total_archivos: backupsEnDisco.length,
                    tamanio_total_mb: backupsEnDisco.reduce((sum, b) => sum + parseFloat(b.sizeMB), 0).toFixed(2),
                    mas_reciente: backupsEnDisco[0]?.created || null
                }
            };
        } catch (error) {
            console.error('Error al obtener estadísticas:', error);
            return null;
        }
    }

    // ============================================
    // VALIDACIÓN
    // ============================================

    async validarBackup(filename) {
        try {
            const filepath = path.join(this.backupDir, filename);

            if (!fs.existsSync(filepath)) {
                return {
                    valido: false,
                    error: 'Archivo no encontrado'
                };
            }

            const stats = fs.statSync(filepath);

            if (stats.size === 0) {
                return {
                    valido: false,
                    error: 'Archivo vacío'
                };
            }

            // Validar que es un archivo SQL válido (si no está comprimido)
            if (filename.endsWith('.sql')) {
                const content = fs.readFileSync(filepath, 'utf8');
                if (!content.includes('CREATE') && !content.includes('INSERT')) {
                    return {
                        valido: false,
                        error: 'El archivo no parece ser un backup SQL válido'
                    };
                }
            }

            return {
                valido: true,
                size: stats.size,
                created: stats.birthtime
            };
        } catch (error) {
            return {
                valido: false,
                error: error.message
            };
        }
    }
}

// ============================================
// CREAR TABLA SI NO EXISTE
// ============================================

async function crearTablaBackups() {
    try {
        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS backups_bd (
                id INT PRIMARY KEY AUTO_INCREMENT,
                filename VARCHAR(255) NOT NULL,
                tipo ENUM('MANUAL', 'AUTOMATICO', 'INICIAL', 'RESTAURACION', 'ELIMINACION') NOT NULL,
                estado ENUM('COMPLETADO', 'ERROR', 'EN_PROCESO') NOT NULL,
                tamanio_bytes BIGINT,
                error_mensaje TEXT,
                fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_fecha (fecha_creacion),
                INDEX idx_tipo (tipo),
                INDEX idx_estado (estado)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ Tabla backups_bd verificada/creada');
    } catch (error) {
        console.error('Error al crear tabla backups_bd:', error);
    }
}

// Crear tabla al inicializar
crearTablaBackups();

module.exports = new BackupService();
