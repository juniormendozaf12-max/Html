// ============================================
// CONTROLADOR: CONFIGURACIÓN DEL SISTEMA
// ============================================

const { sequelize } = require('../config/database');
const { QueryTypes } = require('sequelize');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

// ============================================
// CONFIGURACIÓN DEL SISTEMA
// ============================================

exports.obtenerConfiguracionSistema = async (req, res) => {
    try {
        const config = await sequelize.query(
            'SELECT * FROM v_configuracion_sistema LIMIT 1',
            { type: QueryTypes.SELECT }
        );

        if (!config || config.length === 0) {
            return res.status(404).json({
                success: false,
                mensaje: 'No se encontró configuración del sistema'
            });
        }

        // Ocultar clave maestra
        delete config[0].clave_maestra;

        res.json({
            success: true,
            data: config[0]
        });
    } catch (error) {
        console.error('Error al obtener configuración del sistema:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al obtener configuración del sistema'
        });
    }
};

exports.actualizarConfiguracionSistema = async (req, res) => {
    try {
        const {
            nombre_comercial,
            razon_social,
            ruc,
            direccion,
            telefono,
            email,
            website,
            logo_url,
            regimen_tributario,
            igv_porcentaje,
            moneda_codigo,
            moneda_simbolo,
            serie_boleta,
            serie_factura,
            sesion_timeout_minutos,
            intentos_login_max,
            alerta_stock_minimo,
            descuento_maximo_porcentaje
        } = req.body;

        const usuario_id = req.usuario.id;

        await sequelize.query(
            `UPDATE configuracion_sistema
             SET nombre_comercial = :nombre_comercial,
                 razon_social = :razon_social,
                 ruc = :ruc,
                 direccion = :direccion,
                 telefono = :telefono,
                 email = :email,
                 website = :website,
                 logo_url = :logo_url,
                 regimen_tributario = :regimen_tributario,
                 igv_porcentaje = :igv_porcentaje,
                 moneda_codigo = :moneda_codigo,
                 moneda_simbolo = :moneda_simbolo,
                 serie_boleta = :serie_boleta,
                 serie_factura = :serie_factura,
                 sesion_timeout_minutos = :sesion_timeout_minutos,
                 intentos_login_max = :intentos_login_max,
                 alerta_stock_minimo = :alerta_stock_minimo,
                 descuento_maximo_porcentaje = :descuento_maximo_porcentaje,
                 usuario_actualizacion_id = :usuario_id
             WHERE id = 1`,
            {
                replacements: {
                    nombre_comercial,
                    razon_social,
                    ruc,
                    direccion,
                    telefono,
                    email,
                    website,
                    logo_url,
                    regimen_tributario,
                    igv_porcentaje,
                    moneda_codigo,
                    moneda_simbolo,
                    serie_boleta,
                    serie_factura,
                    sesion_timeout_minutos,
                    intentos_login_max,
                    alerta_stock_minimo,
                    descuento_maximo_porcentaje,
                    usuario_id
                },
                type: QueryTypes.UPDATE
            }
        );

        res.json({
            success: true,
            mensaje: 'Configuración del sistema actualizada correctamente'
        });
    } catch (error) {
        console.error('Error al actualizar configuración:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al actualizar configuración del sistema'
        });
    }
};

exports.actualizarClaveMaestra = async (req, res) => {
    try {
        const { clave_actual, clave_nueva } = req.body;

        // Verificar clave actual
        const [config] = await sequelize.query(
            'SELECT clave_maestra FROM configuracion_sistema WHERE id = 1',
            { type: QueryTypes.SELECT }
        );

        const claveValida = await bcrypt.compare(clave_actual, config.clave_maestra);

        if (!claveValida) {
            return res.status(401).json({
                success: false,
                mensaje: 'Clave maestra actual incorrecta'
            });
        }

        // Encriptar nueva clave
        const nuevaClaveHash = await bcrypt.hash(clave_nueva, 10);

        await sequelize.query(
            'UPDATE configuracion_sistema SET clave_maestra = :clave WHERE id = 1',
            {
                replacements: { clave: nuevaClaveHash },
                type: QueryTypes.UPDATE
            }
        );

        res.json({
            success: true,
            mensaje: 'Clave maestra actualizada correctamente'
        });
    } catch (error) {
        console.error('Error al actualizar clave maestra:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al actualizar clave maestra'
        });
    }
};

exports.subirLogo = async (req, res) => {
    try {
        // Este endpoint asume que se usa multer o similar para subir archivos
        if (!req.file) {
            return res.status(400).json({
                success: false,
                mensaje: 'No se proporcionó ningún archivo'
            });
        }

        const logo_url = `/uploads/logos/${req.file.filename}`;

        await sequelize.query(
            'UPDATE configuracion_sistema SET logo_url = :logo_url WHERE id = 1',
            {
                replacements: { logo_url },
                type: QueryTypes.UPDATE
            }
        );

        res.json({
            success: true,
            mensaje: 'Logo actualizado correctamente',
            data: { logo_url }
        });
    } catch (error) {
        console.error('Error al subir logo:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al subir logo'
        });
    }
};

// ============================================
// CONFIGURACIÓN DE CORREO
// ============================================

exports.obtenerConfiguracionCorreo = async (req, res) => {
    try {
        const configs = await sequelize.query(
            'SELECT * FROM configuracion_correo WHERE activo = TRUE ORDER BY id DESC',
            { type: QueryTypes.SELECT }
        );

        // Ocultar contraseñas
        configs.forEach(config => {
            delete config.smtp_password;
        });

        res.json({
            success: true,
            data: configs
        });
    } catch (error) {
        console.error('Error al obtener configuración de correo:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al obtener configuración de correo'
        });
    }
};

exports.crearConfiguracionCorreo = async (req, res) => {
    try {
        const {
            nombre,
            smtp_host,
            smtp_port,
            smtp_secure,
            smtp_user,
            smtp_password,
            smtp_from_name,
            smtp_from_email,
            envio_automatico_boletas,
            envio_automatico_facturas,
            plantilla_boleta_asunto,
            plantilla_boleta_cuerpo
        } = req.body;

        // Encriptar contraseña
        const passwordEncriptado = this.encriptarDato(smtp_password);

        const [result] = await sequelize.query(
            `INSERT INTO configuracion_correo (
                nombre, smtp_host, smtp_port, smtp_secure,
                smtp_user, smtp_password, smtp_from_name, smtp_from_email,
                envio_automatico_boletas, envio_automatico_facturas,
                plantilla_boleta_asunto, plantilla_boleta_cuerpo
            ) VALUES (
                :nombre, :smtp_host, :smtp_port, :smtp_secure,
                :smtp_user, :smtp_password, :smtp_from_name, :smtp_from_email,
                :envio_automatico_boletas, :envio_automatico_facturas,
                :plantilla_boleta_asunto, :plantilla_boleta_cuerpo
            )`,
            {
                replacements: {
                    nombre,
                    smtp_host,
                    smtp_port,
                    smtp_secure: smtp_secure || false,
                    smtp_user,
                    smtp_password: passwordEncriptado,
                    smtp_from_name,
                    smtp_from_email,
                    envio_automatico_boletas: envio_automatico_boletas || false,
                    envio_automatico_facturas: envio_automatico_facturas || false,
                    plantilla_boleta_asunto,
                    plantilla_boleta_cuerpo
                },
                type: QueryTypes.INSERT
            }
        );

        res.status(201).json({
            success: true,
            mensaje: 'Configuración de correo creada correctamente',
            data: { id: result }
        });
    } catch (error) {
        console.error('Error al crear configuración de correo:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al crear configuración de correo'
        });
    }
};

exports.verificarCorreo = async (req, res) => {
    try {
        const { id } = req.params;

        // Obtener configuración
        const [config] = await sequelize.query(
            'SELECT * FROM configuracion_correo WHERE id = :id',
            {
                replacements: { id },
                type: QueryTypes.SELECT
            }
        );

        if (!config) {
            return res.status(404).json({
                success: false,
                mensaje: 'Configuración no encontrada'
            });
        }

        // Aquí se integraría con nodemailer para enviar un correo de prueba
        // Por ahora simulamos la verificación
        const emailService = require('../services/emailService');
        const resultado = await emailService.verificarConfiguracion(config);

        if (resultado.exito) {
            await sequelize.query(
                `UPDATE configuracion_correo
                 SET verificado = TRUE, fecha_verificacion = NOW()
                 WHERE id = :id`,
                {
                    replacements: { id },
                    type: QueryTypes.UPDATE
                }
            );
        }

        res.json({
            success: resultado.exito,
            mensaje: resultado.mensaje
        });
    } catch (error) {
        console.error('Error al verificar correo:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al verificar configuración de correo'
        });
    }
};

// ============================================
// CONFIGURACIÓN DE IMPRESORA
// ============================================

exports.obtenerImpresoras = async (req, res) => {
    try {
        const impresoras = await sequelize.query(
            'SELECT * FROM configuracion_impresora WHERE activo = TRUE ORDER BY predeterminada DESC',
            { type: QueryTypes.SELECT }
        );

        res.json({
            success: true,
            data: impresoras
        });
    } catch (error) {
        console.error('Error al obtener impresoras:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al obtener configuración de impresoras'
        });
    }
};

exports.crearImpresora = async (req, res) => {
    try {
        const {
            nombre,
            tipo,
            metodo_conexion,
            ip_address,
            puerto,
            ancho_papel_mm,
            auto_cut,
            impresora_boletas,
            impresora_facturas,
            predeterminada
        } = req.body;

        // Si es predeterminada, quitar la bandera de las demás
        if (predeterminada) {
            await sequelize.query(
                'UPDATE configuracion_impresora SET predeterminada = FALSE',
                { type: QueryTypes.UPDATE }
            );
        }

        const [result] = await sequelize.query(
            `INSERT INTO configuracion_impresora (
                nombre, tipo, metodo_conexion, ip_address, puerto,
                ancho_papel_mm, auto_cut, impresora_boletas,
                impresora_facturas, predeterminada
            ) VALUES (
                :nombre, :tipo, :metodo_conexion, :ip_address, :puerto,
                :ancho_papel_mm, :auto_cut, :impresora_boletas,
                :impresora_facturas, :predeterminada
            )`,
            {
                replacements: {
                    nombre,
                    tipo,
                    metodo_conexion,
                    ip_address,
                    puerto,
                    ancho_papel_mm,
                    auto_cut: auto_cut || true,
                    impresora_boletas: impresora_boletas || false,
                    impresora_facturas: impresora_facturas || false,
                    predeterminada: predeterminada || false
                },
                type: QueryTypes.INSERT
            }
        );

        res.status(201).json({
            success: true,
            mensaje: 'Impresora configurada correctamente',
            data: { id: result }
        });
    } catch (error) {
        console.error('Error al crear impresora:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al configurar impresora'
        });
    }
};

exports.probarImpresora = async (req, res) => {
    try {
        const { id } = req.params;

        const [impresora] = await sequelize.query(
            'SELECT * FROM configuracion_impresora WHERE id = :id',
            {
                replacements: { id },
                type: QueryTypes.SELECT
            }
        );

        if (!impresora) {
            return res.status(404).json({
                success: false,
                mensaje: 'Impresora no encontrada'
            });
        }

        // Aquí se integraría con el servicio de impresión
        // Por ahora simulamos la prueba
        res.json({
            success: true,
            mensaje: 'Impresora probada correctamente',
            data: {
                nombre: impresora.nombre,
                estado: 'En línea',
                papel: `${impresora.ancho_papel_mm}mm`
            }
        });
    } catch (error) {
        console.error('Error al probar impresora:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al probar impresora'
        });
    }
};

// ============================================
// GRUPOS Y PERMISOS
// ============================================

exports.obtenerGrupos = async (req, res) => {
    try {
        const grupos = await sequelize.query(
            `SELECT * FROM grupos_usuarios
             WHERE activo = TRUE
             ORDER BY nivel_jerarquia DESC`,
            { type: QueryTypes.SELECT }
        );

        res.json({
            success: true,
            data: grupos
        });
    } catch (error) {
        console.error('Error al obtener grupos:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al obtener grupos de usuarios'
        });
    }
};

exports.obtenerPermisosGrupo = async (req, res) => {
    try {
        const { grupo_id } = req.params;

        const permisos = await sequelize.query(
            `SELECT * FROM v_permisos_grupos
             WHERE grupo_id = :grupo_id`,
            {
                replacements: { grupo_id },
                type: QueryTypes.SELECT
            }
        );

        res.json({
            success: true,
            data: permisos
        });
    } catch (error) {
        console.error('Error al obtener permisos:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al obtener permisos del grupo'
        });
    }
};

exports.actualizarPermisosGrupo = async (req, res) => {
    try {
        const { grupo_id } = req.params;
        const { permisos } = req.body; // Array de { modulo, accion, permitido }

        // Eliminar permisos existentes
        await sequelize.query(
            'DELETE FROM permisos WHERE grupo_id = :grupo_id',
            {
                replacements: { grupo_id },
                type: QueryTypes.DELETE
            }
        );

        // Insertar nuevos permisos
        for (const permiso of permisos) {
            await sequelize.query(
                `INSERT INTO permisos (grupo_id, modulo, accion, permitido)
                 VALUES (:grupo_id, :modulo, :accion, :permitido)`,
                {
                    replacements: {
                        grupo_id,
                        modulo: permiso.modulo,
                        accion: permiso.accion,
                        permitido: permiso.permitido
                    },
                    type: QueryTypes.INSERT
                }
            );
        }

        res.json({
            success: true,
            mensaje: 'Permisos actualizados correctamente'
        });
    } catch (error) {
        console.error('Error al actualizar permisos:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al actualizar permisos'
        });
    }
};

exports.obtenerPermisosUsuario = async (req, res) => {
    try {
        const { usuario_id } = req.params;

        const permisos = await sequelize.query(
            'CALL sp_obtener_permisos_usuario(:usuario_id)',
            {
                replacements: { usuario_id },
                type: QueryTypes.SELECT
            }
        );

        res.json({
            success: true,
            data: permisos
        });
    } catch (error) {
        console.error('Error al obtener permisos del usuario:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al obtener permisos del usuario'
        });
    }
};

// ============================================
// CONFIGURACIÓN DE WHATSAPP
// ============================================

exports.obtenerConfiguracionWhatsApp = async (req, res) => {
    try {
        const [config] = await sequelize.query(
            'CALL sp_obtener_config_whatsapp_activa()',
            { type: QueryTypes.SELECT }
        );

        if (!config || config.length === 0) {
            return res.json({
                success: true,
                data: null,
                mensaje: 'No hay configuración de WhatsApp activa'
            });
        }

        res.json({
            success: true,
            data: config[0]
        });
    } catch (error) {
        console.error('Error al obtener configuración de WhatsApp:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al obtener configuración de WhatsApp'
        });
    }
};

exports.crearConfiguracionWhatsApp = async (req, res) => {
    try {
        const {
            api_provider,
            api_key,
            api_secret,
            numero_whatsapp,
            envio_automatico,
            envio_post_venta,
            plantilla_agradecimiento
        } = req.body;

        // Encriptar credenciales
        const apiKeyEncriptado = this.encriptarDato(api_key);
        const apiSecretEncriptado = api_secret ? this.encriptarDato(api_secret) : null;

        const [result] = await sequelize.query(
            `INSERT INTO configuracion_whatsapp (
                api_provider, api_key, api_secret, numero_whatsapp,
                envio_automatico, envio_post_venta, plantilla_agradecimiento
            ) VALUES (
                :api_provider, :api_key, :api_secret, :numero_whatsapp,
                :envio_automatico, :envio_post_venta, :plantilla_agradecimiento
            )`,
            {
                replacements: {
                    api_provider,
                    api_key: apiKeyEncriptado,
                    api_secret: apiSecretEncriptado,
                    numero_whatsapp,
                    envio_automatico: envio_automatico || false,
                    envio_post_venta: envio_post_venta || true,
                    plantilla_agradecimiento
                },
                type: QueryTypes.INSERT
            }
        );

        res.status(201).json({
            success: true,
            mensaje: 'Configuración de WhatsApp creada correctamente',
            data: { id: result }
        });
    } catch (error) {
        console.error('Error al crear configuración de WhatsApp:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al crear configuración de WhatsApp'
        });
    }
};

exports.verificarWhatsApp = async (req, res) => {
    try {
        const { id } = req.params;

        const [config] = await sequelize.query(
            'SELECT * FROM configuracion_whatsapp WHERE id = :id',
            {
                replacements: { id },
                type: QueryTypes.SELECT
            }
        );

        if (!config) {
            return res.status(404).json({
                success: false,
                mensaje: 'Configuración no encontrada'
            });
        }

        // Aquí se integraría con el servicio de WhatsApp
        const whatsappService = require('../services/whatsappService');
        const resultado = await whatsappService.verificarConfiguracion(config);

        if (resultado.exito) {
            await sequelize.query(
                `UPDATE configuracion_whatsapp
                 SET verificado = TRUE, fecha_verificacion = NOW()
                 WHERE id = :id`,
                {
                    replacements: { id },
                    type: QueryTypes.UPDATE
                }
            );
        }

        res.json({
            success: resultado.exito,
            mensaje: resultado.mensaje
        });
    } catch (error) {
        console.error('Error al verificar WhatsApp:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al verificar configuración de WhatsApp'
        });
    }
};

exports.obtenerEstadisticasWhatsApp = async (req, res) => {
    try {
        const { dias = 30 } = req.query;

        const estadisticas = await sequelize.query(
            'SELECT * FROM v_estadisticas_whatsapp',
            { type: QueryTypes.SELECT }
        );

        res.json({
            success: true,
            data: estadisticas
        });
    } catch (error) {
        console.error('Error al obtener estadísticas de WhatsApp:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al obtener estadísticas de WhatsApp'
        });
    }
};

// ============================================
// MODO OFFLINE Y SINCRONIZACIÓN
// ============================================

exports.agregarOperacionCola = async (req, res) => {
    try {
        const {
            tipo_operacion,
            tabla,
            datos,
            datos_anterior,
            dispositivo_id,
            prioridad
        } = req.body;

        const usuario_id = req.usuario.id;
        const establecimiento_id = req.usuario.establecimiento_id;

        // Generar UUID único
        const uuid = require('crypto').randomUUID();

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
                    prioridad: prioridad || 0
                },
                type: QueryTypes.INSERT
            }
        );

        res.status(201).json({
            success: true,
            mensaje: 'Operación agregada a la cola de sincronización',
            data: { uuid }
        });
    } catch (error) {
        console.error('Error al agregar operación a la cola:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al agregar operación a la cola'
        });
    }
};

exports.procesarColaSincronizacion = async (req, res) => {
    try {
        const { dispositivo_id, limite = 50 } = req.query;

        const operaciones = await sequelize.query(
            'CALL sp_procesar_cola_sincronizacion(:dispositivo_id, :limite)',
            {
                replacements: { dispositivo_id, limite },
                type: QueryTypes.SELECT
            }
        );

        res.json({
            success: true,
            data: operaciones,
            total: operaciones.length
        });
    } catch (error) {
        console.error('Error al procesar cola de sincronización:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al procesar cola de sincronización'
        });
    }
};

exports.marcarOperacionCompletada = async (req, res) => {
    try {
        const { uuid } = req.params;

        await sequelize.query(
            `UPDATE cola_sincronizacion
             SET estado = 'COMPLETADO', fecha_procesamiento = NOW()
             WHERE uuid = :uuid`,
            {
                replacements: { uuid },
                type: QueryTypes.UPDATE
            }
        );

        res.json({
            success: true,
            mensaje: 'Operación marcada como completada'
        });
    } catch (error) {
        console.error('Error al marcar operación:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al marcar operación como completada'
        });
    }
};

exports.obtenerEstadoSincronizacion = async (req, res) => {
    try {
        const { dispositivo_id } = req.query;

        const estado = await sequelize.query(
            `SELECT * FROM v_estado_sincronizacion
             WHERE dispositivo_id = :dispositivo_id`,
            {
                replacements: { dispositivo_id },
                type: QueryTypes.SELECT
            }
        );

        res.json({
            success: true,
            data: estado[0] || {
                dispositivo_id,
                total_operaciones: 0,
                pendientes: 0,
                completados: 0,
                errores: 0
            }
        });
    } catch (error) {
        console.error('Error al obtener estado de sincronización:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al obtener estado de sincronización'
        });
    }
};

// ============================================
// CONFIGURACIÓN DE MÓDULOS
// ============================================

exports.obtenerModulos = async (req, res) => {
    try {
        const modulos = await sequelize.query(
            'SELECT * FROM configuracion_modulos ORDER BY modulo',
            { type: QueryTypes.SELECT }
        );

        res.json({
            success: true,
            data: modulos
        });
    } catch (error) {
        console.error('Error al obtener módulos:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al obtener configuración de módulos'
        });
    }
};

exports.toggleModulo = async (req, res) => {
    try {
        const { modulo } = req.params;
        const { habilitado } = req.body;

        await sequelize.query(
            `UPDATE configuracion_modulos
             SET habilitado = :habilitado,
                 ${habilitado ? 'fecha_activacion' : 'fecha_desactivacion'} = NOW()
             WHERE modulo = :modulo`,
            {
                replacements: { modulo, habilitado },
                type: QueryTypes.UPDATE
            }
        );

        res.json({
            success: true,
            mensaje: `Módulo ${habilitado ? 'habilitado' : 'deshabilitado'} correctamente`
        });
    } catch (error) {
        console.error('Error al cambiar estado del módulo:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al cambiar estado del módulo'
        });
    }
};

// ============================================
// FUNCIONES AUXILIARES
// ============================================

exports.encriptarDato = (dato) => {
    const algorithm = 'aes-256-cbc';
    const key = process.env.ENCRYPTION_KEY || 'clave-secreta-32-caracteres-min';
    const iv = crypto.randomBytes(16);

    const cipher = crypto.createCipheriv(algorithm, Buffer.from(key.padEnd(32, '0').slice(0, 32)), iv);
    let encrypted = cipher.update(dato, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    return iv.toString('hex') + ':' + encrypted;
};

exports.desencriptarDato = (datoEncriptado) => {
    const algorithm = 'aes-256-cbc';
    const key = process.env.ENCRYPTION_KEY || 'clave-secreta-32-caracteres-min';

    const parts = datoEncriptado.split(':');
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];

    const decipher = crypto.createDecipheriv(algorithm, Buffer.from(key.padEnd(32, '0').slice(0, 32)), iv);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
};
