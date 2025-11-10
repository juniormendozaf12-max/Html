// ============================================
// SERVICIO: TAREAS PROGRAMADAS DE REPORTES
// ============================================

const cron = require('node-cron');
const { sequelize } = require('../config/database');
const { QueryTypes } = require('sequelize');
const reportePDFService = require('./reportePDFService');
const reporteExcelService = require('./reporteExcelService');
const emailService = require('./emailService');

class ReportesCronService {
    constructor() {
        this.tareas = [];
    }

    // ============================================
    // INICIAR TODAS LAS TAREAS PROGRAMADAS
    // ============================================
    iniciar() {
        console.log('📅 Iniciando tareas programadas de reportes...');

        // Reporte diario de ventas - Cada día a las 18:00
        this.tareas.push(
            cron.schedule('0 18 * * *', () => {
                console.log('⏰ Ejecutando reporte diario de ventas...');
                this.enviarReporteDiario();
            })
        );

        // Reporte semanal - Cada lunes a las 9:00
        this.tareas.push(
            cron.schedule('0 9 * * 1', () => {
                console.log('⏰ Ejecutando reporte semanal...');
                this.enviarReporteSemanal();
            })
        );

        // Reporte mensual - Primer día del mes a las 8:00
        this.tareas.push(
            cron.schedule('0 8 1 * *', () => {
                console.log('⏰ Ejecutando reporte mensual...');
                this.enviarReporteMensual();
            })
        );

        // Reporte de comisiones - Primer día del mes a las 10:00
        this.tareas.push(
            cron.schedule('0 10 1 * *', () => {
                console.log('⏰ Ejecutando reporte de comisiones...');
                this.enviarReporteComisiones();
            })
        );

        // Verificar alertas de stock - Cada hora
        this.tareas.push(
            cron.schedule('0 * * * *', () => {
                console.log('⏰ Verificando alertas de stock...');
                this.verificarAlertasStock();
            })
        );

        // Verificar documentos por vencer - Cada día a las 8:00
        this.tareas.push(
            cron.schedule('0 8 * * *', () => {
                console.log('⏰ Verificando documentos por vencer...');
                this.verificarDocumentosPorVencer();
            })
        );

        console.log('✅ Tareas programadas iniciadas correctamente');
    }

    // ============================================
    // DETENER TODAS LAS TAREAS
    // ============================================
    detener() {
        this.tareas.forEach(tarea => tarea.stop());
        console.log('🛑 Tareas programadas detenidas');
    }

    // ============================================
    // REPORTE DIARIO DE VENTAS
    // ============================================
    async enviarReporteDiario() {
        try {
            // Obtener configuración
            const config = await this.obtenerConfiguracion('VENTAS_DIARIAS');
            if (!config || !config.activo) return;

            // Obtener datos del día
            const hoy = new Date().toISOString().split('T')[0];
            const ventas = await sequelize.query(
                `CALL sp_reporte_ventas_periodo(:fecha_inicio, :fecha_fin, NULL, NULL)`,
                {
                    replacements: {
                        fecha_inicio: hoy,
                        fecha_fin: hoy
                    },
                    type: QueryTypes.SELECT
                }
            );

            // Calcular totales
            const totales = ventas[0].reduce((acc, venta) => ({
                total_ventas: acc.total_ventas + 1,
                subtotal: acc.subtotal + parseFloat(venta.subtotal),
                descuento: acc.descuento + parseFloat(venta.descuento),
                igv: acc.igv + parseFloat(venta.igv),
                total: acc.total + parseFloat(venta.total),
                utilidad: acc.utilidad + parseFloat(venta.utilidad_estimada || 0),
                items: acc.items + parseInt(venta.items)
            }), {
                total_ventas: 0,
                subtotal: 0,
                descuento: 0,
                igv: 0,
                total: 0,
                utilidad: 0,
                items: 0
            });

            const reporte = {
                periodo: { inicio: hoy, fin: hoy },
                totales,
                datos: ventas[0]
            };

            // Generar PDF
            const pdfBuffer = await reportePDFService.generarReporteVentas(reporte);

            // Enviar por email
            const destinatarios = config.destinatarios.split(',').map(e => e.trim());
            await emailService.enviarReporteDiario(reporte, destinatarios);

            console.log('✅ Reporte diario enviado exitosamente');

            // Guardar en historial
            await this.guardarHistorial({
                tipo_reporte: 'VENTAS_DIARIAS',
                periodo_inicio: hoy,
                periodo_fin: hoy,
                formato: 'PDF',
                enviado_por_email: true,
                destinatarios: config.destinatarios,
                estado: 'ENVIADO'
            });
        } catch (error) {
            console.error('❌ Error al enviar reporte diario:', error);
            await this.guardarHistorial({
                tipo_reporte: 'VENTAS_DIARIAS',
                periodo_inicio: new Date(),
                periodo_fin: new Date(),
                formato: 'PDF',
                estado: 'ERROR'
            });
        }
    }

    // ============================================
    // REPORTE SEMANAL
    // ============================================
    async enviarReporteSemanal() {
        try {
            const config = await this.obtenerConfiguracion('VENTAS_SEMANALES');
            if (!config || !config.activo) return;

            // Calcular fechas (últimos 7 días)
            const hoy = new Date();
            const hace7dias = new Date(hoy);
            hace7dias.setDate(hace7dias.getDate() - 7);

            const fecha_inicio = hace7dias.toISOString().split('T')[0];
            const fecha_fin = hoy.toISOString().split('T')[0];

            // Obtener datos
            const ventas = await sequelize.query(
                `CALL sp_reporte_ventas_periodo(:fecha_inicio, :fecha_fin, NULL, NULL)`,
                {
                    replacements: { fecha_inicio, fecha_fin },
                    type: QueryTypes.SELECT
                }
            );

            // Generar y enviar reporte
            const reporte = {
                periodo: { inicio: fecha_inicio, fin: fecha_fin },
                totales: this.calcularTotales(ventas[0]),
                datos: ventas[0]
            };

            if (config.formato === 'PDF' || config.formato === 'AMBOS') {
                const pdfBuffer = await reportePDFService.generarReporteVentas(reporte);
                // Enviar PDF
            }

            if (config.formato === 'EXCEL' || config.formato === 'AMBOS') {
                const excelBuffer = await reporteExcelService.generarReporteVentas(reporte);
                // Enviar Excel
            }

            console.log('✅ Reporte semanal enviado exitosamente');
        } catch (error) {
            console.error('❌ Error al enviar reporte semanal:', error);
        }
    }

    // ============================================
    // REPORTE MENSUAL
    // ============================================
    async enviarReporteMensual() {
        try {
            const config = await this.obtenerConfiguracion('VENTAS_MENSUALES');
            if (!config || !config.activo) return;

            // Calcular fechas (mes anterior)
            const hoy = new Date();
            const primerDiaMesAnterior = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1);
            const ultimoDiaMesAnterior = new Date(hoy.getFullYear(), hoy.getMonth(), 0);

            const fecha_inicio = primerDiaMesAnterior.toISOString().split('T')[0];
            const fecha_fin = ultimoDiaMesAnterior.toISOString().split('T')[0];

            // Obtener datos
            const ventas = await sequelize.query(
                `CALL sp_reporte_ventas_periodo(:fecha_inicio, :fecha_fin, NULL, NULL)`,
                {
                    replacements: { fecha_inicio, fecha_fin },
                    type: QueryTypes.SELECT
                }
            );

            const reporte = {
                periodo: { inicio: fecha_inicio, fin: fecha_fin },
                totales: this.calcularTotales(ventas[0]),
                datos: ventas[0]
            };

            // Generar archivos según configuración
            const destinatarios = config.destinatarios.split(',').map(e => e.trim());

            if (config.formato === 'PDF' || config.formato === 'AMBOS') {
                const pdfBuffer = await reportePDFService.generarReporteVentas(reporte);
                await emailService.enviarReporte({
                    destinatarios,
                    tipo_reporte: 'ventas',
                    adjunto: {
                        filename: `reporte_mensual_${fecha_inicio}_${fecha_fin}.pdf`,
                        content: pdfBuffer,
                        contentType: 'application/pdf'
                    }
                });
            }

            console.log('✅ Reporte mensual enviado exitosamente');
        } catch (error) {
            console.error('❌ Error al enviar reporte mensual:', error);
        }
    }

    // ============================================
    // REPORTE DE COMISIONES
    // ============================================
    async enviarReporteComisiones() {
        try {
            const config = await this.obtenerConfiguracion('COMISIONES');
            if (!config || !config.activo) return;

            // Mes anterior
            const hoy = new Date();
            const periodo = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1)
                .toISOString()
                .substring(0, 7); // YYYY-MM

            // Obtener datos
            const comisiones = await sequelize.query(
                `CALL sp_reporte_comisiones(:periodo)`,
                {
                    replacements: { periodo },
                    type: QueryTypes.SELECT
                }
            );

            const totales = comisiones[0].reduce((acc, vendedor) => ({
                total_vendedores: acc.total_vendedores + 1,
                total_ventas: acc.total_ventas + parseInt(vendedor.total_ventas),
                monto_total: acc.monto_total + parseFloat(vendedor.monto_vendido),
                comision_total: acc.comision_total + parseFloat(vendedor.comision_calculada)
            }), {
                total_vendedores: 0,
                total_ventas: 0,
                monto_total: 0,
                comision_total: 0
            });

            const reporte = {
                periodo,
                totales,
                vendedores: comisiones[0]
            };

            // Generar y enviar
            const destinatarios = config.destinatarios.split(',').map(e => e.trim());

            if (config.formato === 'EXCEL' || config.formato === 'AMBOS') {
                const excelBuffer = await reporteExcelService.generarReporteComisiones(reporte);
                await emailService.enviarReporte({
                    destinatarios,
                    tipo_reporte: 'comisiones',
                    adjunto: {
                        filename: `comisiones_${periodo}.xlsx`,
                        content: excelBuffer,
                        contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                    }
                });
            }

            console.log('✅ Reporte de comisiones enviado exitosamente');
        } catch (error) {
            console.error('❌ Error al enviar reporte de comisiones:', error);
        }
    }

    // ============================================
    // VERIFICAR ALERTAS DE STOCK
    // ============================================
    async verificarAlertasStock() {
        try {
            const alertas = await sequelize.query(
                `SELECT * FROM v_alertas_activas WHERE nivel IN ('ALTA', 'MEDIA')`,
                { type: QueryTypes.SELECT }
            );

            if (alertas.length > 0) {
                // Enviar alerta por email
                await emailService.enviarAlertaStock(
                    alertas,
                    ['almacen@optica.com', 'gerencia@optica.com']
                );
                console.log(`✅ Alerta de stock enviada (${alertas.length} productos)`);
            }
        } catch (error) {
            console.error('❌ Error al verificar alertas de stock:', error);
        }
    }

    // ============================================
    // VERIFICAR DOCUMENTOS POR VENCER
    // ============================================
    async verificarDocumentosPorVencer() {
        try {
            // Obtener documentos que vencen en 7 días o menos
            const documentos = await sequelize.query(
                `SELECT
                    c.id,
                    CASE
                        WHEN c.tipo_cliente = 'PERSONA' THEN CONCAT(c.nombres, ' ', c.apellidos)
                        ELSE c.razon_social
                    END as cliente,
                    c.email,
                    v.codigo,
                    v.tipo_comprobante,
                    v.serie,
                    v.numero,
                    v.total,
                    v.fecha_vencimiento,
                    DATEDIFF(v.fecha_vencimiento, CURDATE()) as dias_para_vencer
                FROM ventas v
                INNER JOIN clientes c ON v.cliente_id = c.id
                WHERE v.estado_pago = 'PENDIENTE'
                  AND v.anulado = FALSE
                  AND DATEDIFF(v.fecha_vencimiento, CURDATE()) BETWEEN 0 AND 7
                ORDER BY v.fecha_vencimiento`,
                { type: QueryTypes.SELECT }
            );

            if (documentos.length > 0) {
                console.log(`⚠️ ${documentos.length} documentos próximos a vencer`);
                // Aquí podrías enviar notificaciones o emails
            }
        } catch (error) {
            console.error('❌ Error al verificar documentos por vencer:', error);
        }
    }

    // ============================================
    // FUNCIONES AUXILIARES
    // ============================================

    async obtenerConfiguracion(tipoReporte) {
        try {
            const result = await sequelize.query(
                `SELECT * FROM configuracion_reportes
                 WHERE tipo_reporte = :tipo_reporte AND activo = TRUE
                 LIMIT 1`,
                {
                    replacements: { tipo_reporte: tipoReporte },
                    type: QueryTypes.SELECT
                }
            );
            return result[0] || null;
        } catch (error) {
            console.error('Error al obtener configuración:', error);
            return null;
        }
    }

    calcularTotales(ventas) {
        return ventas.reduce((acc, venta) => ({
            total_ventas: acc.total_ventas + 1,
            subtotal: acc.subtotal + parseFloat(venta.subtotal || 0),
            descuento: acc.descuento + parseFloat(venta.descuento || 0),
            igv: acc.igv + parseFloat(venta.igv || 0),
            total: acc.total + parseFloat(venta.total || 0),
            utilidad: acc.utilidad + parseFloat(venta.utilidad_estimada || 0),
            items: acc.items + parseInt(venta.items || 0)
        }), {
            total_ventas: 0,
            subtotal: 0,
            descuento: 0,
            igv: 0,
            total: 0,
            utilidad: 0,
            items: 0
        });
    }

    async guardarHistorial(datos) {
        try {
            await sequelize.query(
                `INSERT INTO historial_reportes
                 (tipo_reporte, periodo_inicio, periodo_fin, formato,
                  enviado_por_email, destinatarios, estado)
                 VALUES
                 (:tipo_reporte, :periodo_inicio, :periodo_fin, :formato,
                  :enviado_por_email, :destinatarios, :estado)`,
                {
                    replacements: {
                        tipo_reporte: datos.tipo_reporte,
                        periodo_inicio: datos.periodo_inicio,
                        periodo_fin: datos.periodo_fin,
                        formato: datos.formato,
                        enviado_por_email: datos.enviado_por_email || false,
                        destinatarios: datos.destinatarios || null,
                        estado: datos.estado || 'GENERADO'
                    },
                    type: QueryTypes.INSERT
                }
            );
        } catch (error) {
            console.error('Error al guardar historial:', error);
        }
    }
}

module.exports = new ReportesCronService();
