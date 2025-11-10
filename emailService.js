// ============================================
// SERVICIO: ENVÍO DE CORREOS ELECTRÓNICOS
// ============================================

const nodemailer = require('nodemailer');

class EmailService {
    constructor() {
        // Configurar el transportador
        // IMPORTANTE: Configurar con las credenciales reales del servidor SMTP
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: process.env.SMTP_PORT || 587,
            secure: false, // true para 465, false para otros puertos
            auth: {
                user: process.env.SMTP_USER || 'tu-email@gmail.com',
                pass: process.env.SMTP_PASS || 'tu-contraseña-app'
            }
        });
    }

    // ============================================
    // ENVIAR REPORTE
    // ============================================
    async enviarReporte({ destinatarios, tipo_reporte, adjunto }) {
        try {
            const asunto = this.obtenerAsunto(tipo_reporte);
            const html = this.generarHTML(tipo_reporte);

            const mailOptions = {
                from: `"Sistema Ópticas" <${process.env.SMTP_USER}>`,
                to: Array.isArray(destinatarios) ? destinatarios.join(',') : destinatarios,
                subject: asunto,
                html: html,
                attachments: [
                    {
                        filename: adjunto.filename,
                        content: adjunto.content,
                        contentType: adjunto.contentType
                    }
                ]
            };

            const info = await this.transporter.sendMail(mailOptions);
            console.log('Email enviado:', info.messageId);

            return {
                success: true,
                messageId: info.messageId
            };
        } catch (error) {
            console.error('Error al enviar email:', error);
            throw error;
        }
    }

    // ============================================
    // ENVIAR REPORTE DIARIO AUTOMÁTICO
    // ============================================
    async enviarReporteDiario(reporte, destinatarios) {
        try {
            const fecha = new Date().toLocaleDateString('es-PE');

            const html = `
                <!DOCTYPE html>
                <html lang="es">
                <head>
                    <meta charset="UTF-8">
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            line-height: 1.6;
                            color: #333;
                        }
                        .container {
                            max-width: 600px;
                            margin: 0 auto;
                            padding: 20px;
                        }
                        .header {
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                            padding: 30px;
                            text-align: center;
                            border-radius: 10px 10px 0 0;
                        }
                        .content {
                            background: #f8f9fa;
                            padding: 30px;
                            border-radius: 0 0 10px 10px;
                        }
                        .stats {
                            display: grid;
                            grid-template-columns: repeat(2, 1fr);
                            gap: 15px;
                            margin: 20px 0;
                        }
                        .stat-card {
                            background: white;
                            padding: 20px;
                            border-radius: 8px;
                            text-align: center;
                            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                        }
                        .stat-value {
                            font-size: 24px;
                            font-weight: bold;
                            color: #667eea;
                        }
                        .stat-label {
                            font-size: 12px;
                            color: #666;
                            text-transform: uppercase;
                        }
                        .footer {
                            text-align: center;
                            margin-top: 30px;
                            color: #666;
                            font-size: 12px;
                        }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>📊 Reporte Diario de Ventas</h1>
                            <p>${fecha}</p>
                        </div>
                        <div class="content">
                            <h2>Resumen del Día</h2>
                            <div class="stats">
                                <div class="stat-card">
                                    <div class="stat-value">${reporte.totales.total_ventas}</div>
                                    <div class="stat-label">Total Ventas</div>
                                </div>
                                <div class="stat-card">
                                    <div class="stat-value">S/ ${reporte.totales.total.toFixed(2)}</div>
                                    <div class="stat-label">Total Facturado</div>
                                </div>
                                <div class="stat-card">
                                    <div class="stat-value">${reporte.totales.items}</div>
                                    <div class="stat-label">Items Vendidos</div>
                                </div>
                                <div class="stat-card">
                                    <div class="stat-value">S/ ${(reporte.totales.utilidad || 0).toFixed(2)}</div>
                                    <div class="stat-label">Utilidad Estimada</div>
                                </div>
                            </div>
                            <p>El reporte detallado se encuentra adjunto a este correo.</p>
                            <p><strong>Nota:</strong> Este es un correo automático generado por el sistema.</p>
                        </div>
                        <div class="footer">
                            <p>Sistema de Gestión de Ópticas</p>
                            <p>© ${new Date().getFullYear()} - Todos los derechos reservados</p>
                        </div>
                    </div>
                </body>
                </html>
            `;

            const mailOptions = {
                from: `"Sistema Ópticas" <${process.env.SMTP_USER}>`,
                to: destinatarios.join(','),
                subject: `📊 Reporte Diario de Ventas - ${fecha}`,
                html: html
            };

            const info = await this.transporter.sendMail(mailOptions);
            console.log('Reporte diario enviado:', info.messageId);

            return {
                success: true,
                messageId: info.messageId
            };
        } catch (error) {
            console.error('Error al enviar reporte diario:', error);
            throw error;
        }
    }

    // ============================================
    // ENVIAR ALERTA DE STOCK
    // ============================================
    async enviarAlertaStock(alertas, destinatarios) {
        try {
            let listaAlertas = '';
            alertas.forEach(alerta => {
                const icono = alerta.nivel === 'ALTA' ? '🔴' : alerta.nivel === 'MEDIA' ? '🟡' : '🔵';
                listaAlertas += `
                    <tr>
                        <td>${icono}</td>
                        <td>${alerta.producto}</td>
                        <td>${alerta.stock_actual}</td>
                        <td>${alerta.stock_minimo}</td>
                        <td>${alerta.mensaje}</td>
                    </tr>
                `;
            });

            const html = `
                <!DOCTYPE html>
                <html lang="es">
                <head>
                    <meta charset="UTF-8">
                    <style>
                        body { font-family: Arial, sans-serif; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: #e74c3c; color: white; padding: 20px; text-align: center; }
                        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                        th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
                        th { background-color: #f8f9fa; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>⚠️ Alerta de Stock Bajo</h1>
                        </div>
                        <p>Se han detectado <strong>${alertas.length}</strong> productos con stock bajo o crítico:</p>
                        <table>
                            <thead>
                                <tr>
                                    <th>Nivel</th>
                                    <th>Producto</th>
                                    <th>Stock Actual</th>
                                    <th>Stock Mínimo</th>
                                    <th>Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${listaAlertas}
                            </tbody>
                        </table>
                        <p><strong>Acción requerida:</strong> Por favor, revise el inventario y proceda con las órdenes de compra necesarias.</p>
                    </div>
                </body>
                </html>
            `;

            const mailOptions = {
                from: `"Sistema Ópticas - Alertas" <${process.env.SMTP_USER}>`,
                to: destinatarios.join(','),
                subject: '⚠️ Alerta: Stock Bajo Detectado',
                html: html,
                priority: 'high'
            };

            const info = await this.transporter.sendMail(mailOptions);
            console.log('Alerta de stock enviada:', info.messageId);

            return {
                success: true,
                messageId: info.messageId
            };
        } catch (error) {
            console.error('Error al enviar alerta de stock:', error);
            throw error;
        }
    }

    // ============================================
    // FUNCIONES AUXILIARES
    // ============================================

    obtenerAsunto(tipo_reporte) {
        const asuntos = {
            'ventas': '📊 Reporte de Ventas',
            'productos': '📦 Reporte de Productos Vendidos',
            'comisiones': '💰 Reporte de Comisiones',
            'margen': '📈 Reporte de Margen de Contribución',
            'estado_cuenta': '💳 Estado de Cuenta de Cliente'
        };

        return asuntos[tipo_reporte] || '📄 Reporte del Sistema';
    }

    generarHTML(tipo_reporte) {
        return `
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        line-height: 1.6;
                        color: #333;
                        margin: 0;
                        padding: 20px;
                    }
                    .container {
                        max-width: 600px;
                        margin: 0 auto;
                        background: #ffffff;
                        border-radius: 10px;
                        overflow: hidden;
                        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                    }
                    .header {
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        padding: 40px 20px;
                        text-align: center;
                    }
                    .content {
                        padding: 30px;
                    }
                    .footer {
                        background: #f8f9fa;
                        padding: 20px;
                        text-align: center;
                        color: #666;
                        font-size: 12px;
                    }
                    h1 {
                        margin: 0;
                        font-size: 28px;
                    }
                    .btn {
                        display: inline-block;
                        padding: 12px 24px;
                        background: #667eea;
                        color: white;
                        text-decoration: none;
                        border-radius: 5px;
                        margin-top: 20px;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Sistema de Gestión de Ópticas</h1>
                        <p>Reporte Generado</p>
                    </div>
                    <div class="content">
                        <p>Estimado usuario,</p>
                        <p>Adjunto encontrará el reporte solicitado.</p>
                        <p>Este documento contiene información detallada según los parámetros seleccionados.</p>
                        <p>Para cualquier consulta o aclaración, no dude en contactarnos.</p>
                    </div>
                    <div class="footer">
                        <p>Sistema de Gestión de Ópticas</p>
                        <p>© ${new Date().getFullYear()} - Todos los derechos reservados</p>
                        <p>Este es un correo automático, por favor no responder.</p>
                    </div>
                </div>
            </body>
            </html>
        `;
    }

    // Verificar conexión SMTP
    async verificarConexion() {
        try {
            await this.transporter.verify();
            console.log('✅ Servidor SMTP listo para enviar correos');
            return true;
        } catch (error) {
            console.error('❌ Error en la conexión SMTP:', error);
            return false;
        }
    }
}

module.exports = new EmailService();
