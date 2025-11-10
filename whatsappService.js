// ============================================
// SERVICIO: INTEGRACIÓN CON WHATSAPP
// ============================================

const axios = require('axios');
const { sequelize } = require('../config/database');
const { QueryTypes } = require('sequelize');
const crypto = require('crypto');

class WhatsAppService {
    constructor() {
        this.config = null;
        this.proveedores = {
            TWILIO: this.enviarConTwilio.bind(this),
            ULTRAMSG: this.enviarConUltramsg.bind(this),
            WHATSAPP_BUSINESS_API: this.enviarConBusinessAPI.bind(this),
            WAPI: this.enviarConWapi.bind(this)
        };
    }

    // ============================================
    // CONFIGURACIÓN
    // ============================================

    async cargarConfiguracion() {
        try {
            const [config] = await sequelize.query(
                'CALL sp_obtener_config_whatsapp_activa()',
                { type: QueryTypes.SELECT }
            );

            if (config && config.length > 0) {
                this.config = config[0];
                // Desencriptar credenciales
                this.config.api_key_decrypted = this.desencriptarDato(this.config.api_key);
                if (this.config.api_secret) {
                    this.config.api_secret_decrypted = this.desencriptarDato(this.config.api_secret);
                }
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error al cargar configuración de WhatsApp:', error);
            return false;
        }
    }

    async verificarConfiguracion(config) {
        try {
            // Validar que tenga todos los campos necesarios
            if (!config.api_provider || !config.api_key || !config.numero_whatsapp) {
                return {
                    exito: false,
                    mensaje: 'Configuración incompleta'
                };
            }

            // Intentar enviar un mensaje de prueba al mismo número
            const resultado = await this.enviarMensaje(
                config.numero_whatsapp,
                '✅ Verificación exitosa de WhatsApp. Tu configuración está funcionando correctamente.',
                'OTRO',
                null,
                null,
                config
            );

            return {
                exito: resultado.exito,
                mensaje: resultado.exito
                    ? 'Configuración verificada correctamente'
                    : 'Error al verificar configuración: ' + resultado.error
            };
        } catch (error) {
            return {
                exito: false,
                mensaje: 'Error al verificar configuración: ' + error.message
            };
        }
    }

    // ============================================
    // ENVÍO DE MENSAJES
    // ============================================

    async enviarMensaje(destinatario, mensaje, tipo, venta_id = null, cliente_id = null, configOverride = null) {
        try {
            const config = configOverride || this.config;

            if (!config) {
                const cargado = await this.cargarConfiguracion();
                if (!cargado) {
                    return {
                        exito: false,
                        error: 'No hay configuración de WhatsApp activa'
                    };
                }
            }

            // Validar número de destino
            const numeroLimpio = this.limpiarNumeroTelefono(destinatario);
            if (!numeroLimpio) {
                return {
                    exito: false,
                    error: 'Número de teléfono inválido'
                };
            }

            // Guardar en historial como PENDIENTE
            const historial_id = await this.guardarEnHistorial(
                config.id,
                numeroLimpio,
                tipo,
                mensaje,
                venta_id,
                cliente_id
            );

            // Seleccionar proveedor y enviar
            const proveedor = this.proveedores[config.api_provider];
            if (!proveedor) {
                throw new Error(`Proveedor ${config.api_provider} no soportado`);
            }

            const resultado = await proveedor(numeroLimpio, mensaje, config);

            // Actualizar historial
            await this.actualizarHistorial(historial_id, resultado);

            return resultado;
        } catch (error) {
            console.error('Error al enviar mensaje de WhatsApp:', error);
            return {
                exito: false,
                error: error.message
            };
        }
    }

    async enviarMensajePostVenta(venta_id) {
        try {
            // Obtener información de la venta
            const [venta] = await sequelize.query(
                `SELECT
                    v.id,
                    v.total,
                    v.fecha_emision,
                    v.codigo,
                    c.id as cliente_id,
                    CASE
                        WHEN c.tipo_cliente = 'PERSONA'
                        THEN CONCAT(c.nombres, ' ', c.apellidos)
                        ELSE c.razon_social
                    END as cliente_nombre,
                    c.telefono,
                    e.nombre as establecimiento
                FROM ventas v
                INNER JOIN clientes c ON v.cliente_id = c.id
                INNER JOIN establecimientos e ON v.establecimiento_id = e.id
                WHERE v.id = :venta_id`,
                {
                    replacements: { venta_id },
                    type: QueryTypes.SELECT
                }
            );

            if (!venta || !venta.telefono) {
                return {
                    exito: false,
                    error: 'Cliente no tiene teléfono registrado'
                };
            }

            // Cargar configuración y plantilla
            if (!this.config) {
                const cargado = await this.cargarConfiguracion();
                if (!cargado || !this.config.envio_post_venta) {
                    return {
                        exito: false,
                        error: 'Envío post venta no habilitado'
                    };
                }
            }

            // Reemplazar variables en la plantilla
            let mensaje = this.config.plantilla_agradecimiento || this.getPlantillaDefault();
            mensaje = this.reemplazarVariables(mensaje, {
                cliente: venta.cliente_nombre,
                total: this.formatearMoneda(venta.total),
                fecha: this.formatearFecha(venta.fecha_emision),
                codigo: venta.codigo,
                establecimiento: venta.establecimiento
            });

            // Enviar mensaje
            return await this.enviarMensaje(
                venta.telefono,
                mensaje,
                'AGRADECIMIENTO',
                venta.id,
                venta.cliente_id
            );
        } catch (error) {
            console.error('Error al enviar mensaje post venta:', error);
            return {
                exito: false,
                error: error.message
            };
        }
    }

    // ============================================
    // PROVEEDORES DE API
    // ============================================

    async enviarConTwilio(numero, mensaje, config) {
        try {
            const accountSid = config.api_key_decrypted;
            const authToken = config.api_secret_decrypted;
            const numeroTwilio = config.numero_whatsapp;

            const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;

            const response = await axios.post(
                url,
                new URLSearchParams({
                    From: `whatsapp:+${numeroTwilio}`,
                    To: `whatsapp:+${numero}`,
                    Body: mensaje
                }),
                {
                    auth: {
                        username: accountSid,
                        password: authToken
                    },
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    }
                }
            );

            return {
                exito: true,
                mensaje_id: response.data.sid,
                estado: 'ENVIADO'
            };
        } catch (error) {
            return {
                exito: false,
                error: error.response?.data?.message || error.message,
                estado: 'FALLIDO'
            };
        }
    }

    async enviarConUltramsg(numero, mensaje, config) {
        try {
            const instanceId = config.phone_number_id;
            const token = config.api_key_decrypted;

            const url = `https://api.ultramsg.com/${instanceId}/messages/chat`;

            const response = await axios.post(
                url,
                {
                    token: token,
                    to: numero,
                    body: mensaje
                }
            );

            return {
                exito: response.data.sent === 'true' || response.data.sent === true,
                mensaje_id: response.data.id,
                estado: 'ENVIADO'
            };
        } catch (error) {
            return {
                exito: false,
                error: error.response?.data?.error || error.message,
                estado: 'FALLIDO'
            };
        }
    }

    async enviarConBusinessAPI(numero, mensaje, config) {
        try {
            const phoneNumberId = config.phone_number_id;
            const accessToken = config.api_key_decrypted;

            const url = `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`;

            const response = await axios.post(
                url,
                {
                    messaging_product: 'whatsapp',
                    to: numero,
                    type: 'text',
                    text: { body: mensaje }
                },
                {
                    headers: {
                        'Authorization': `Bearer ${accessToken}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            return {
                exito: true,
                mensaje_id: response.data.messages[0].id,
                estado: 'ENVIADO'
            };
        } catch (error) {
            return {
                exito: false,
                error: error.response?.data?.error?.message || error.message,
                estado: 'FALLIDO'
            };
        }
    }

    async enviarConWapi(numero, mensaje, config) {
        try {
            const apiUrl = config.phone_number_id; // URL de la instancia WAPI
            const apiKey = config.api_key_decrypted;

            const response = await axios.post(
                `${apiUrl}/sendMessage`,
                {
                    chatId: `${numero}@c.us`,
                    message: mensaje
                },
                {
                    headers: {
                        'Authorization': `Bearer ${apiKey}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            return {
                exito: response.data.sent,
                mensaje_id: response.data.id,
                estado: 'ENVIADO'
            };
        } catch (error) {
            return {
                exito: false,
                error: error.response?.data?.message || error.message,
                estado: 'FALLIDO'
            };
        }
    }

    // ============================================
    // GESTIÓN DE HISTORIAL
    // ============================================

    async guardarEnHistorial(configuracion_id, destinatario, tipo_mensaje, mensaje, venta_id, cliente_id) {
        try {
            const [result] = await sequelize.query(
                `INSERT INTO historial_whatsapp (
                    configuracion_id, destinatario, tipo_mensaje, mensaje,
                    venta_id, cliente_id, estado
                ) VALUES (
                    :configuracion_id, :destinatario, :tipo_mensaje, :mensaje,
                    :venta_id, :cliente_id, 'PENDIENTE'
                )`,
                {
                    replacements: {
                        configuracion_id,
                        destinatario,
                        tipo_mensaje,
                        mensaje,
                        venta_id,
                        cliente_id
                    },
                    type: QueryTypes.INSERT
                }
            );

            return result;
        } catch (error) {
            console.error('Error al guardar en historial de WhatsApp:', error);
            return null;
        }
    }

    async actualizarHistorial(historial_id, resultado) {
        try {
            await sequelize.query(
                `UPDATE historial_whatsapp
                 SET estado = :estado,
                     mensaje_id_externo = :mensaje_id,
                     error_mensaje = :error,
                     fecha_envio = NOW(),
                     intentos_envio = intentos_envio + 1
                 WHERE id = :historial_id`,
                {
                    replacements: {
                        historial_id,
                        estado: resultado.estado || (resultado.exito ? 'ENVIADO' : 'FALLIDO'),
                        mensaje_id: resultado.mensaje_id || null,
                        error: resultado.error || null
                    },
                    type: QueryTypes.UPDATE
                }
            );
        } catch (error) {
            console.error('Error al actualizar historial de WhatsApp:', error);
        }
    }

    async obtenerHistorial(filtros = {}) {
        try {
            let where = [];
            let replacements = {};

            if (filtros.fecha_desde) {
                where.push('fecha_creacion >= :fecha_desde');
                replacements.fecha_desde = filtros.fecha_desde;
            }

            if (filtros.fecha_hasta) {
                where.push('fecha_creacion <= :fecha_hasta');
                replacements.fecha_hasta = filtros.fecha_hasta;
            }

            if (filtros.tipo_mensaje) {
                where.push('tipo_mensaje = :tipo_mensaje');
                replacements.tipo_mensaje = filtros.tipo_mensaje;
            }

            if (filtros.estado) {
                where.push('estado = :estado');
                replacements.estado = filtros.estado;
            }

            const whereClause = where.length > 0 ? 'WHERE ' + where.join(' AND ') : '';

            const historial = await sequelize.query(
                `SELECT
                    hw.*,
                    c.nombres,
                    c.apellidos,
                    v.codigo as venta_codigo
                FROM historial_whatsapp hw
                LEFT JOIN clientes c ON hw.cliente_id = c.id
                LEFT JOIN ventas v ON hw.venta_id = v.id
                ${whereClause}
                ORDER BY hw.fecha_creacion DESC
                LIMIT 100`,
                {
                    replacements,
                    type: QueryTypes.SELECT
                }
            );

            return historial;
        } catch (error) {
            console.error('Error al obtener historial de WhatsApp:', error);
            return [];
        }
    }

    // ============================================
    // FUNCIONES AUXILIARES
    // ============================================

    limpiarNumeroTelefono(numero) {
        if (!numero) return null;

        // Eliminar caracteres no numéricos
        let limpio = numero.toString().replace(/\D/g, '');

        // Si empieza con 51 (Perú), mantenerlo
        // Si empieza con 0, quitarlo y agregar 51
        // Si no empieza con código de país, agregar 51
        if (limpio.startsWith('51')) {
            return limpio;
        } else if (limpio.startsWith('0')) {
            return '51' + limpio.substring(1);
        } else if (limpio.length === 9) {
            return '51' + limpio;
        }

        return limpio.length >= 10 ? limpio : null;
    }

    reemplazarVariables(plantilla, variables) {
        let resultado = plantilla;

        for (const [key, value] of Object.entries(variables)) {
            const regex = new RegExp(`\\{${key}\\}`, 'g');
            resultado = resultado.replace(regex, value);
        }

        return resultado;
    }

    formatearMoneda(valor) {
        return new Intl.NumberFormat('es-PE', {
            style: 'currency',
            currency: 'PEN'
        }).format(valor);
    }

    formatearFecha(fecha) {
        return new Date(fecha).toLocaleDateString('es-PE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    }

    getPlantillaDefault() {
        return `¡Hola {cliente}! 👋

Gracias por tu compra en {establecimiento}.

📋 Código de venta: {codigo}
💰 Total: {total}
📅 Fecha: {fecha}

¡Esperamos verte pronto! 😊

Si tienes alguna consulta, no dudes en contactarnos.`;
    }

    desencriptarDato(datoEncriptado) {
        try {
            const algorithm = 'aes-256-cbc';
            const key = process.env.ENCRYPTION_KEY || 'clave-secreta-32-caracteres-min';

            const parts = datoEncriptado.split(':');
            const iv = Buffer.from(parts[0], 'hex');
            const encrypted = parts[1];

            const decipher = crypto.createDecipheriv(
                algorithm,
                Buffer.from(key.padEnd(32, '0').slice(0, 32)),
                iv
            );

            let decrypted = decipher.update(encrypted, 'hex', 'utf8');
            decrypted += decipher.final('utf8');

            return decrypted;
        } catch (error) {
            console.error('Error al desencriptar dato:', error);
            return null;
        }
    }

    // ============================================
    // WEBHOOK PARA ACTUALIZACIONES DE ESTADO
    // ============================================

    async procesarWebhook(proveedor, datos) {
        try {
            // Procesar actualizaciones de estado según el proveedor
            switch (proveedor) {
                case 'TWILIO':
                    return await this.procesarWebhookTwilio(datos);
                case 'WHATSAPP_BUSINESS_API':
                    return await this.procesarWebhookBusinessAPI(datos);
                default:
                    return { procesado: false, mensaje: 'Proveedor no soportado' };
            }
        } catch (error) {
            console.error('Error al procesar webhook:', error);
            return { procesado: false, error: error.message };
        }
    }

    async procesarWebhookTwilio(datos) {
        try {
            const { MessageSid, MessageStatus } = datos;

            let estado = 'PENDIENTE';
            if (MessageStatus === 'delivered') estado = 'ENTREGADO';
            else if (MessageStatus === 'read') estado = 'LEIDO';
            else if (MessageStatus === 'failed' || MessageStatus === 'undelivered') estado = 'FALLIDO';

            await sequelize.query(
                `UPDATE historial_whatsapp
                 SET estado = :estado,
                     ${estado === 'ENTREGADO' ? 'fecha_entrega = NOW(),' : ''}
                     ${estado === 'LEIDO' ? 'fecha_lectura = NOW(),' : ''}
                     WHERE mensaje_id_externo = :mensaje_id`,
                {
                    replacements: { estado, mensaje_id: MessageSid },
                    type: QueryTypes.UPDATE
                }
            );

            return { procesado: true };
        } catch (error) {
            return { procesado: false, error: error.message };
        }
    }

    async procesarWebhookBusinessAPI(datos) {
        try {
            const { entry } = datos;

            if (entry && entry[0]?.changes) {
                const change = entry[0].changes[0];
                if (change.value?.statuses) {
                    const status = change.value.statuses[0];

                    let estado = 'PENDIENTE';
                    if (status.status === 'delivered') estado = 'ENTREGADO';
                    else if (status.status === 'read') estado = 'LEIDO';
                    else if (status.status === 'failed') estado = 'FALLIDO';

                    await sequelize.query(
                        `UPDATE historial_whatsapp
                         SET estado = :estado
                         WHERE mensaje_id_externo = :mensaje_id`,
                        {
                            replacements: { estado, mensaje_id: status.id },
                            type: QueryTypes.UPDATE
                        }
                    );
                }
            }

            return { procesado: true };
        } catch (error) {
            return { procesado: false, error: error.message };
        }
    }
}

module.exports = new WhatsAppService();
