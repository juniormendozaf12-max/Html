// ============================================
// SERVICIO: SINCRONIZACIÓN OFFLINE
// ============================================

const { sequelize } = require('../config/database');
const { QueryTypes } = require('sequelize');
const { v4: uuidv4 } = require('uuid');

class SincronizacionService {
    constructor() {
        this.sincronizandoInterval = null;
        this.intervaloDeSincronizacion = 30000; // 30 segundos
    }

    // ============================================
    // GESTIÓN DE COLA
    // ============================================

    async agregarALaCola(operacion) {
        try {
            const {
                tipo_operacion,
                tabla,
                datos,
                datos_anterior = null,
                usuario_id,
                establecimiento_id = null,
                dispositivo_id,
                prioridad = 0
            } = operacion;

            const uuid = uuidv4();

            await sequelize.query(
                `INSERT INTO cola_sincronizacion (
                    uuid, tipo_operacion, tabla, datos_json, datos_anterior_json,
                    usuario_id, establecimiento_id, dispositivo_id, prioridad
                ) VALUES (
                    :uuid, :tipo_operacion, :tabla, :datos_json, :datos_anterior_json,
                    :usuario_id, :establecimiento_id, :dispositivo_id, :prioridad
                )`,
                {
                    replacements: {
                        uuid,
                        tipo_operacion,
                        tabla,
                        datos_json: JSON.stringify(datos),
                        datos_anterior_json: datos_anterior ? JSON.stringify(datos_anterior) : null,
                        usuario_id,
                        establecimiento_id,
                        dispositivo_id,
                        prioridad
                    },
                    type: QueryTypes.INSERT
                }
            );

            return { success: true, uuid };
        } catch (error) {
            console.error('Error al agregar operación a la cola:', error);
            return { success: false, error: error.message };
        }
    }

    async obtenerOperacionesPendientes(dispositivo_id, limite = 50) {
        try {
            const operaciones = await sequelize.query(
                `SELECT
                    id,
                    uuid,
                    tipo_operacion,
                    tabla,
                    datos_json,
                    datos_anterior_json,
                    prioridad,
                    intentos,
                    fecha_creacion
                FROM cola_sincronizacion
                WHERE dispositivo_id = :dispositivo_id
                    AND estado = 'PENDIENTE'
                    AND intentos < max_intentos
                ORDER BY prioridad DESC, fecha_creacion ASC
                LIMIT :limite`,
                {
                    replacements: { dispositivo_id, limite },
                    type: QueryTypes.SELECT
                }
            );

            // Parsear JSON
            operaciones.forEach(op => {
                op.datos = JSON.parse(op.datos_json);
                if (op.datos_anterior_json) {
                    op.datos_anterior = JSON.parse(op.datos_anterior_json);
                }
                delete op.datos_json;
                delete op.datos_anterior_json;
            });

            return operaciones;
        } catch (error) {
            console.error('Error al obtener operaciones pendientes:', error);
            return [];
        }
    }

    async marcarComoProcessando(uuid) {
        try {
            await sequelize.query(
                `UPDATE cola_sincronizacion
                 SET estado = 'PROCESANDO',
                     intentos = intentos + 1
                 WHERE uuid = :uuid`,
                {
                    replacements: { uuid },
                    type: QueryTypes.UPDATE
                }
            );
            return true;
        } catch (error) {
            console.error('Error al marcar como procesando:', error);
            return false;
        }
    }

    async marcarComoCompletado(uuid) {
        try {
            await sequelize.query(
                `UPDATE cola_sincronizacion
                 SET estado = 'COMPLETADO',
                     fecha_procesamiento = NOW()
                 WHERE uuid = :uuid`,
                {
                    replacements: { uuid },
                    type: QueryTypes.UPDATE
                }
            );
            return true;
        } catch (error) {
            console.error('Error al marcar como completado:', error);
            return false;
        }
    }

    async marcarComoError(uuid, error_mensaje) {
        try {
            await sequelize.query(
                `UPDATE cola_sincronizacion
                 SET estado = 'ERROR',
                     error_mensaje = :error_mensaje
                 WHERE uuid = :uuid`,
                {
                    replacements: { uuid, error_mensaje },
                    type: QueryTypes.UPDATE
                }
            );
            return true;
        } catch (error) {
            console.error('Error al marcar como error:', error);
            return false;
        }
    }

    // ============================================
    // PROCESAMIENTO DE OPERACIONES
    // ============================================

    async procesarOperacion(operacion) {
        try {
            const { tipo_operacion, tabla, datos, datos_anterior } = operacion;

            switch (tipo_operacion) {
                case 'INSERT':
                    return await this.procesarInsert(tabla, datos);
                case 'UPDATE':
                    return await this.procesarUpdate(tabla, datos, datos_anterior);
                case 'DELETE':
                    return await this.procesarDelete(tabla, datos);
                default:
                    throw new Error(`Tipo de operación desconocido: ${tipo_operacion}`);
            }
        } catch (error) {
            console.error('Error al procesar operación:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async procesarInsert(tabla, datos) {
        try {
            // Construir query de INSERT dinámicamente
            const campos = Object.keys(datos);
            const valores = Object.values(datos);
            const placeholders = campos.map(() => '?').join(', ');

            const query = `
                INSERT INTO ${tabla} (${campos.join(', ')})
                VALUES (${placeholders})
            `;

            const [result] = await sequelize.query(query, {
                replacements: valores,
                type: QueryTypes.INSERT
            });

            return {
                success: true,
                id: result
            };
        } catch (error) {
            // Si es error de duplicado, puede ser que ya se haya sincronizado
            if (error.original?.code === 'ER_DUP_ENTRY') {
                return {
                    success: true,
                    message: 'Registro ya existe'
                };
            }
            throw error;
        }
    }

    async procesarUpdate(tabla, datos, datos_anterior) {
        try {
            // Construir query de UPDATE dinámicamente
            const campos = Object.keys(datos).filter(k => k !== 'id');
            const sets = campos.map(c => `${c} = ?`).join(', ');
            const valores = campos.map(c => datos[c]);
            valores.push(datos.id);

            const query = `
                UPDATE ${tabla}
                SET ${sets}
                WHERE id = ?
            `;

            await sequelize.query(query, {
                replacements: valores,
                type: QueryTypes.UPDATE
            });

            return { success: true };
        } catch (error) {
            throw error;
        }
    }

    async procesarDelete(tabla, datos) {
        try {
            const query = `
                UPDATE ${tabla}
                SET activo = FALSE, eliminado = TRUE
                WHERE id = ?
            `;

            await sequelize.query(query, {
                replacements: [datos.id],
                type: QueryTypes.UPDATE
            });

            return { success: true };
        } catch (error) {
            throw error;
        }
    }

    // ============================================
    // SINCRONIZACIÓN AUTOMÁTICA
    // ============================================

    async sincronizar(dispositivo_id) {
        try {
            console.log(`🔄 Iniciando sincronización para dispositivo: ${dispositivo_id}`);

            // Crear log de sincronización
            const log_id = await this.iniciarLogSincronizacion(dispositivo_id);

            // Obtener operaciones pendientes
            const operaciones = await this.obtenerOperacionesPendientes(dispositivo_id, 100);

            if (operaciones.length === 0) {
                console.log('✅ No hay operaciones pendientes');
                await this.finalizarLogSincronizacion(log_id, 0, 0, 0);
                return {
                    success: true,
                    message: 'No hay operaciones pendientes',
                    procesadas: 0,
                    fallidas: 0
                };
            }

            console.log(`📋 ${operaciones.length} operaciones pendientes`);

            let procesadas = 0;
            let fallidas = 0;

            // Procesar cada operación
            for (const operacion of operaciones) {
                await this.marcarComoProcessando(operacion.uuid);

                const resultado = await this.procesarOperacion(operacion);

                if (resultado.success) {
                    await this.marcarComoCompletado(operacion.uuid);
                    procesadas++;
                    console.log(`✅ Operación ${operacion.uuid} completada`);
                } else {
                    await this.marcarComoError(operacion.uuid, resultado.error);
                    fallidas++;
                    console.error(`❌ Operación ${operacion.uuid} falló: ${resultado.error}`);
                }
            }

            // Finalizar log
            await this.finalizarLogSincronizacion(log_id, operaciones.length, procesadas, fallidas);

            console.log(`🎉 Sincronización completada: ${procesadas} exitosas, ${fallidas} fallidas`);

            return {
                success: true,
                total: operaciones.length,
                procesadas,
                fallidas
            };
        } catch (error) {
            console.error('Error en sincronización:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    iniciarSincronizacionAutomatica(dispositivo_id) {
        if (this.sincronizandoInterval) {
            console.log('⚠️ Sincronización automática ya está activa');
            return;
        }

        console.log(`🔄 Iniciando sincronización automática para dispositivo: ${dispositivo_id}`);

        // Sincronizar inmediatamente
        this.sincronizar(dispositivo_id);

        // Configurar sincronización periódica
        this.sincronizandoInterval = setInterval(() => {
            this.sincronizar(dispositivo_id);
        }, this.intervaloDeSincronizacion);
    }

    detenerSincronizacionAutomatica() {
        if (this.sincronizandoInterval) {
            clearInterval(this.sincronizandoInterval);
            this.sincronizandoInterval = null;
            console.log('🛑 Sincronización automática detenida');
        }
    }

    // ============================================
    // LOGS DE SINCRONIZACIÓN
    // ============================================

    async iniciarLogSincronizacion(dispositivo_id) {
        try {
            // Obtener usuario del dispositivo (primera operación)
            const [operacion] = await sequelize.query(
                `SELECT usuario_id FROM cola_sincronizacion
                 WHERE dispositivo_id = :dispositivo_id
                 LIMIT 1`,
                {
                    replacements: { dispositivo_id },
                    type: QueryTypes.SELECT
                }
            );

            if (!operacion) {
                return null;
            }

            const [result] = await sequelize.query(
                `INSERT INTO logs_sincronizacion (
                    dispositivo_id, usuario_id, fecha_inicio
                ) VALUES (
                    :dispositivo_id, :usuario_id, NOW()
                )`,
                {
                    replacements: {
                        dispositivo_id,
                        usuario_id: operacion.usuario_id
                    },
                    type: QueryTypes.INSERT
                }
            );

            return result;
        } catch (error) {
            console.error('Error al iniciar log de sincronización:', error);
            return null;
        }
    }

    async finalizarLogSincronizacion(log_id, total, procesadas, fallidas) {
        try {
            if (!log_id) return;

            await sequelize.query(
                `UPDATE logs_sincronizacion
                 SET operaciones_pendientes = :total,
                     operaciones_procesadas = :procesadas,
                     operaciones_fallidas = :fallidas,
                     fecha_fin = NOW(),
                     tiempo_sincronizacion_segundos = TIMESTAMPDIFF(SECOND, fecha_inicio, NOW())
                 WHERE id = :log_id`,
                {
                    replacements: {
                        log_id,
                        total,
                        procesadas,
                        fallidas
                    },
                    type: QueryTypes.UPDATE
                }
            );
        } catch (error) {
            console.error('Error al finalizar log de sincronización:', error);
        }
    }

    async obtenerHistorialSincronizacion(dispositivo_id, limite = 20) {
        try {
            const historial = await sequelize.query(
                `SELECT
                    ls.*,
                    CONCAT(u.nombres, ' ', u.apellidos) as usuario
                FROM logs_sincronizacion ls
                LEFT JOIN usuarios u ON ls.usuario_id = u.id
                WHERE ls.dispositivo_id = :dispositivo_id
                ORDER BY ls.fecha_inicio DESC
                LIMIT :limite`,
                {
                    replacements: { dispositivo_id, limite },
                    type: QueryTypes.SELECT
                }
            );

            return historial;
        } catch (error) {
            console.error('Error al obtener historial de sincronización:', error);
            return [];
        }
    }

    // ============================================
    // ESTADO Y ESTADÍSTICAS
    // ============================================

    async obtenerEstado(dispositivo_id) {
        try {
            const [estado] = await sequelize.query(
                `SELECT * FROM v_estado_sincronizacion
                 WHERE dispositivo_id = :dispositivo_id`,
                {
                    replacements: { dispositivo_id },
                    type: QueryTypes.SELECT
                }
            );

            return estado || {
                dispositivo_id,
                total_operaciones: 0,
                pendientes: 0,
                completados: 0,
                errores: 0,
                ultima_operacion: null,
                promedio_intentos: 0
            };
        } catch (error) {
            console.error('Error al obtener estado de sincronización:', error);
            return null;
        }
    }

    async limpiarOperacionesCompletadas(dispositivo_id, dias = 7) {
        try {
            const result = await sequelize.query(
                `DELETE FROM cola_sincronizacion
                 WHERE dispositivo_id = :dispositivo_id
                   AND estado = 'COMPLETADO'
                   AND fecha_procesamiento < DATE_SUB(NOW(), INTERVAL :dias DAY)`,
                {
                    replacements: { dispositivo_id, dias },
                    type: QueryTypes.DELETE
                }
            );

            return {
                success: true,
                eliminadas: result[0].affectedRows || 0
            };
        } catch (error) {
            console.error('Error al limpiar operaciones completadas:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async reintentarOperacionesFallidas(dispositivo_id) {
        try {
            await sequelize.query(
                `UPDATE cola_sincronizacion
                 SET estado = 'PENDIENTE',
                     intentos = 0,
                     error_mensaje = NULL
                 WHERE dispositivo_id = :dispositivo_id
                   AND estado = 'ERROR'
                   AND intentos < max_intentos`,
                {
                    replacements: { dispositivo_id },
                    type: QueryTypes.UPDATE
                }
            );

            return { success: true };
        } catch (error) {
            console.error('Error al reintentar operaciones fallidas:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // ============================================
    // UTILIDADES
    // ============================================

    getTablasSincronizables() {
        return [
            'ventas',
            'ventas_detalle',
            'clientes',
            'productos',
            'inventario',
            'sesiones_caja',
            'movimientos_tesoreria',
            'movimientos_almacen'
        ];
    }

    validarOperacion(operacion) {
        const { tipo_operacion, tabla, datos } = operacion;

        // Validar tipo de operación
        if (!['INSERT', 'UPDATE', 'DELETE'].includes(tipo_operacion)) {
            return {
                valido: false,
                error: 'Tipo de operación inválido'
            };
        }

        // Validar tabla
        if (!this.getTablasSincronizables().includes(tabla)) {
            return {
                valido: false,
                error: 'Tabla no sincronizable'
            };
        }

        // Validar datos
        if (!datos || typeof datos !== 'object') {
            return {
                valido: false,
                error: 'Datos inválidos'
            };
        }

        return { valido: true };
    }
}

module.exports = new SincronizacionService();
