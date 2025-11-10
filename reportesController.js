// ============================================
// CONTROLADOR: REPORTES GENERALES
// ============================================

const { sequelize } = require('../config/database');
const { QueryTypes } = require('sequelize');
const reportePDFService = require('../services/reportePDFService');
const reporteExcelService = require('../services/reporteExcelService');
const emailService = require('../services/emailService');

// ============================================
// 1. REPORTE DE VENTAS (DIARIO/SEMANAL/MENSUAL)
// ============================================

exports.reporteVentas = async (req, res) => {
    try {
        const {
            fecha_inicio,
            fecha_fin,
            establecimiento_id,
            vendedor_id,
            formato = 'json', // json, pdf, excel
            tipo_agrupacion = 'diario' // diario, semanal, mensual
        } = req.query;

        // Validaciones
        if (!fecha_inicio || !fecha_fin) {
            return res.status(400).json({
                success: false,
                mensaje: 'Las fechas de inicio y fin son requeridas'
            });
        }

        // Llamar al procedimiento almacenado
        const ventas = await sequelize.query(
            'CALL sp_reporte_ventas_periodo(:fecha_inicio, :fecha_fin, :establecimiento_id, :vendedor_id)',
            {
                replacements: {
                    fecha_inicio,
                    fecha_fin,
                    establecimiento_id: establecimiento_id || null,
                    vendedor_id: vendedor_id || null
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

        // Agrupar según tipo
        let datosAgrupados = ventas[0];
        if (tipo_agrupacion !== 'diario') {
            datosAgrupados = agruparVentas(ventas[0], tipo_agrupacion);
        }

        const reporte = {
            periodo: {
                inicio: fecha_inicio,
                fin: fecha_fin
            },
            filtros: {
                establecimiento_id,
                vendedor_id
            },
            totales,
            datos: datosAgrupados
        };

        // Generar en formato solicitado
        if (formato === 'pdf') {
            const pdfBuffer = await reportePDFService.generarReporteVentas(reporte);

            // Guardar en historial
            await guardarHistorialReporte({
                tipo_reporte: `VENTAS_${tipo_agrupacion.toUpperCase()}`,
                periodo_inicio: fecha_inicio,
                periodo_fin: fecha_fin,
                generado_por: req.usuario.id,
                formato: 'PDF',
                parametros: req.query
            });

            res.contentType('application/pdf');
            res.send(pdfBuffer);
        } else if (formato === 'excel') {
            const excelBuffer = await reporteExcelService.generarReporteVentas(reporte);

            await guardarHistorialReporte({
                tipo_reporte: `VENTAS_${tipo_agrupacion.toUpperCase()}`,
                periodo_inicio: fecha_inicio,
                periodo_fin: fecha_fin,
                generado_por: req.usuario.id,
                formato: 'EXCEL',
                parametros: req.query
            });

            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename=ventas_${fecha_inicio}_${fecha_fin}.xlsx`);
            res.send(excelBuffer);
        } else {
            res.json({
                success: true,
                data: reporte
            });
        }
    } catch (error) {
        console.error('Error en reporteVentas:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al generar el reporte de ventas',
            error: error.message
        });
    }
};

// ============================================
// 2. REPORTE DE PRODUCTOS VENDIDOS
// ============================================

exports.reporteProductos = async (req, res) => {
    try {
        const {
            fecha_inicio,
            fecha_fin,
            categoria_id,
            limite = 50,
            formato = 'json'
        } = req.query;

        if (!fecha_inicio || !fecha_fin) {
            return res.status(400).json({
                success: false,
                mensaje: 'Las fechas de inicio y fin son requeridas'
            });
        }

        // Llamar al procedimiento almacenado
        const productos = await sequelize.query(
            'CALL sp_top_productos(:fecha_inicio, :fecha_fin, :categoria_id, :limite)',
            {
                replacements: {
                    fecha_inicio,
                    fecha_fin,
                    categoria_id: categoria_id || null,
                    limite: parseInt(limite)
                },
                type: QueryTypes.SELECT
            }
        );

        const reporte = {
            periodo: {
                inicio: fecha_inicio,
                fin: fecha_fin
            },
            filtros: {
                categoria_id,
                limite
            },
            total_productos: productos[0].length,
            productos: productos[0]
        };

        if (formato === 'pdf') {
            const pdfBuffer = await reportePDFService.generarReporteProductos(reporte);

            await guardarHistorialReporte({
                tipo_reporte: 'PRODUCTOS_VENDIDOS',
                periodo_inicio: fecha_inicio,
                periodo_fin: fecha_fin,
                generado_por: req.usuario.id,
                formato: 'PDF',
                parametros: req.query
            });

            res.contentType('application/pdf');
            res.send(pdfBuffer);
        } else if (formato === 'excel') {
            const excelBuffer = await reporteExcelService.generarReporteProductos(reporte);

            await guardarHistorialReporte({
                tipo_reporte: 'PRODUCTOS_VENDIDOS',
                periodo_inicio: fecha_inicio,
                periodo_fin: fecha_fin,
                generado_por: req.usuario.id,
                formato: 'EXCEL',
                parametros: req.query
            });

            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename=productos_${fecha_inicio}_${fecha_fin}.xlsx`);
            res.send(excelBuffer);
        } else {
            res.json({
                success: true,
                data: reporte
            });
        }
    } catch (error) {
        console.error('Error en reporteProductos:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al generar el reporte de productos',
            error: error.message
        });
    }
};

// ============================================
// 3. REPORTE DE MARGEN DE CONTRIBUCIÓN
// ============================================

exports.reporteMargenContribucion = async (req, res) => {
    try {
        const { categoria_id, formato = 'json' } = req.query;

        let query = 'SELECT * FROM v_margen_contribucion';
        let replacements = {};

        if (categoria_id) {
            query += ' WHERE categoria_id = :categoria_id';
            replacements.categoria_id = categoria_id;
        }

        query += ' ORDER BY margen_porcentaje DESC';

        const productos = await sequelize.query(query, {
            replacements,
            type: QueryTypes.SELECT
        });

        // Calcular totales y promedios
        const totales = productos.reduce((acc, prod) => ({
            total_productos: acc.total_productos + 1,
            stock_total: acc.stock_total + parseFloat(prod.stock_actual),
            utilidad_potencial: acc.utilidad_potencial + parseFloat(prod.utilidad_potencial || 0),
            unidades_vendidas: acc.unidades_vendidas + parseFloat(prod.unidades_vendidas_periodo || 0),
            ingresos: acc.ingresos + parseFloat(prod.ingresos_periodo || 0),
            utilidad_real: acc.utilidad_real + parseFloat(prod.utilidad_periodo || 0)
        }), {
            total_productos: 0,
            stock_total: 0,
            utilidad_potencial: 0,
            unidades_vendidas: 0,
            ingresos: 0,
            utilidad_real: 0
        });

        totales.margen_promedio = totales.ingresos > 0
            ? ((totales.utilidad_real / totales.ingresos) * 100).toFixed(2)
            : 0;

        const reporte = {
            totales,
            productos
        };

        if (formato === 'pdf') {
            const pdfBuffer = await reportePDFService.generarReporteMargen(reporte);

            await guardarHistorialReporte({
                tipo_reporte: 'MARGEN_CONTRIBUCION',
                periodo_inicio: new Date(),
                periodo_fin: new Date(),
                generado_por: req.usuario.id,
                formato: 'PDF',
                parametros: req.query
            });

            res.contentType('application/pdf');
            res.send(pdfBuffer);
        } else if (formato === 'excel') {
            const excelBuffer = await reporteExcelService.generarReporteMargen(reporte);

            await guardarHistorialReporte({
                tipo_reporte: 'MARGEN_CONTRIBUCION',
                periodo_inicio: new Date(),
                periodo_fin: new Date(),
                generado_por: req.usuario.id,
                formato: 'EXCEL',
                parametros: req.query
            });

            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', 'attachment; filename=margen_contribucion.xlsx');
            res.send(excelBuffer);
        } else {
            res.json({
                success: true,
                data: reporte
            });
        }
    } catch (error) {
        console.error('Error en reporteMargenContribucion:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al generar el reporte de margen de contribución',
            error: error.message
        });
    }
};

// ============================================
// 4. REPORTE DE COMISIONES
// ============================================

exports.reporteComisiones = async (req, res) => {
    try {
        const { periodo, formato = 'json' } = req.query; // periodo: YYYY-MM

        if (!periodo) {
            return res.status(400).json({
                success: false,
                mensaje: 'El periodo es requerido (formato: YYYY-MM)'
            });
        }

        // Validar formato de periodo
        if (!/^\d{4}-\d{2}$/.test(periodo)) {
            return res.status(400).json({
                success: false,
                mensaje: 'Formato de periodo inválido. Use YYYY-MM'
            });
        }

        const comisiones = await sequelize.query(
            'CALL sp_reporte_comisiones(:periodo)',
            {
                replacements: { periodo },
                type: QueryTypes.SELECT
            }
        );

        // Calcular totales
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

        if (formato === 'pdf') {
            const pdfBuffer = await reportePDFService.generarReporteComisiones(reporte);

            const [year, month] = periodo.split('-');
            const fechaInicio = new Date(year, month - 1, 1);
            const fechaFin = new Date(year, month, 0);

            await guardarHistorialReporte({
                tipo_reporte: 'COMISIONES',
                periodo_inicio: fechaInicio,
                periodo_fin: fechaFin,
                generado_por: req.usuario.id,
                formato: 'PDF',
                parametros: req.query
            });

            res.contentType('application/pdf');
            res.send(pdfBuffer);
        } else if (formato === 'excel') {
            const excelBuffer = await reporteExcelService.generarReporteComisiones(reporte);

            const [year, month] = periodo.split('-');
            const fechaInicio = new Date(year, month - 1, 1);
            const fechaFin = new Date(year, month, 0);

            await guardarHistorialReporte({
                tipo_reporte: 'COMISIONES',
                periodo_inicio: fechaInicio,
                periodo_fin: fechaFin,
                generado_por: req.usuario.id,
                formato: 'EXCEL',
                parametros: req.query
            });

            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename=comisiones_${periodo}.xlsx`);
            res.send(excelBuffer);
        } else {
            res.json({
                success: true,
                data: reporte
            });
        }
    } catch (error) {
        console.error('Error en reporteComisiones:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al generar el reporte de comisiones',
            error: error.message
        });
    }
};

// ============================================
// 5. ESTADO DE CUENTA DE CLIENTES
// ============================================

exports.estadoCuentaCliente = async (req, res) => {
    try {
        const { cliente_id } = req.params;
        const { formato = 'json' } = req.query;

        if (!cliente_id) {
            return res.status(400).json({
                success: false,
                mensaje: 'El ID del cliente es requerido'
            });
        }

        const resultado = await sequelize.query(
            'CALL sp_estado_cuenta_cliente(:cliente_id)',
            {
                replacements: { cliente_id },
                type: QueryTypes.SELECT
            }
        );

        const reporte = {
            resumen: resultado[0][0],
            documentos_pendientes: resultado[1]
        };

        if (formato === 'pdf') {
            const pdfBuffer = await reportePDFService.generarEstadoCuenta(reporte);

            await guardarHistorialReporte({
                tipo_reporte: 'ESTADO_CUENTA',
                periodo_inicio: new Date(),
                periodo_fin: new Date(),
                generado_por: req.usuario.id,
                formato: 'PDF',
                parametros: { cliente_id }
            });

            res.contentType('application/pdf');
            res.send(pdfBuffer);
        } else if (formato === 'excel') {
            const excelBuffer = await reporteExcelService.generarEstadoCuenta(reporte);

            await guardarHistorialReporte({
                tipo_reporte: 'ESTADO_CUENTA',
                periodo_inicio: new Date(),
                periodo_fin: new Date(),
                generado_por: req.usuario.id,
                formato: 'EXCEL',
                parametros: { cliente_id }
            });

            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename=estado_cuenta_${cliente_id}.xlsx`);
            res.send(excelBuffer);
        } else {
            res.json({
                success: true,
                data: reporte
            });
        }
    } catch (error) {
        console.error('Error en estadoCuentaCliente:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al generar el estado de cuenta',
            error: error.message
        });
    }
};

// ============================================
// 6. DASHBOARD - RESUMEN EJECUTIVO
// ============================================

exports.resumenEjecutivo = async (req, res) => {
    try {
        const { fecha_inicio, fecha_fin } = req.query;

        if (!fecha_inicio || !fecha_fin) {
            return res.status(400).json({
                success: false,
                mensaje: 'Las fechas de inicio y fin son requeridas'
            });
        }

        // Datos del resumen ejecutivo
        const resumen = await sequelize.query(
            `SELECT * FROM v_resumen_ejecutivo
             WHERE fecha BETWEEN :fecha_inicio AND :fecha_fin
             ORDER BY fecha`,
            {
                replacements: { fecha_inicio, fecha_fin },
                type: QueryTypes.SELECT
            }
        );

        // Top 5 productos
        const topProductos = await sequelize.query(
            'CALL sp_top_productos(:fecha_inicio, :fecha_fin, NULL, 5)',
            {
                replacements: { fecha_inicio, fecha_fin },
                type: QueryTypes.SELECT
            }
        );

        // Ventas por vendedor
        const ventasPorVendedor = await sequelize.query(
            `SELECT * FROM v_comisiones_vendedor
             WHERE periodo = DATE_FORMAT(:fecha_inicio, '%Y-%m')`,
            {
                replacements: { fecha_inicio },
                type: QueryTypes.SELECT
            }
        );

        // Clientes con saldo pendiente
        const clientesPendientes = await sequelize.query(
            `SELECT * FROM v_estado_cuenta_clientes
             WHERE saldo_pendiente > 0
             ORDER BY saldo_pendiente DESC
             LIMIT 10`,
            {
                type: QueryTypes.SELECT
            }
        );

        res.json({
            success: true,
            data: {
                resumen_diario: resumen,
                top_productos: topProductos[0],
                ventas_por_vendedor: ventasPorVendedor,
                clientes_pendientes: clientesPendientes
            }
        });
    } catch (error) {
        console.error('Error en resumenEjecutivo:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al generar el resumen ejecutivo',
            error: error.message
        });
    }
};

// ============================================
// 7. ENVIAR REPORTE POR EMAIL
// ============================================

exports.enviarReportePorEmail = async (req, res) => {
    try {
        const {
            tipo_reporte,
            destinatarios,
            formato,
            ...parametros
        } = req.body;

        if (!tipo_reporte || !destinatarios || !formato) {
            return res.status(400).json({
                success: false,
                mensaje: 'Tipo de reporte, destinatarios y formato son requeridos'
            });
        }

        // Generar el reporte según el tipo
        let buffer, filename, contentType;

        switch (tipo_reporte) {
            case 'ventas':
                if (formato === 'pdf') {
                    buffer = await reportePDFService.generarReporteVentas(parametros);
                    contentType = 'application/pdf';
                    filename = 'reporte_ventas.pdf';
                } else {
                    buffer = await reporteExcelService.generarReporteVentas(parametros);
                    contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
                    filename = 'reporte_ventas.xlsx';
                }
                break;

            case 'comisiones':
                if (formato === 'pdf') {
                    buffer = await reportePDFService.generarReporteComisiones(parametros);
                    contentType = 'application/pdf';
                    filename = 'reporte_comisiones.pdf';
                } else {
                    buffer = await reporteExcelService.generarReporteComisiones(parametros);
                    contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
                    filename = 'reporte_comisiones.xlsx';
                }
                break;

            default:
                return res.status(400).json({
                    success: false,
                    mensaje: 'Tipo de reporte no válido'
                });
        }

        // Enviar por email
        await emailService.enviarReporte({
            destinatarios,
            tipo_reporte,
            adjunto: {
                filename,
                content: buffer,
                contentType
            }
        });

        // Guardar en historial
        await guardarHistorialReporte({
            tipo_reporte: tipo_reporte.toUpperCase(),
            periodo_inicio: parametros.fecha_inicio || new Date(),
            periodo_fin: parametros.fecha_fin || new Date(),
            generado_por: req.usuario.id,
            formato: formato.toUpperCase(),
            enviado_por_email: true,
            destinatarios: destinatarios.join(','),
            estado: 'ENVIADO',
            parametros
        });

        res.json({
            success: true,
            mensaje: 'Reporte enviado por email exitosamente'
        });
    } catch (error) {
        console.error('Error en enviarReportePorEmail:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al enviar el reporte por email',
            error: error.message
        });
    }
};

// ============================================
// 8. HISTORIAL DE REPORTES GENERADOS
// ============================================

exports.obtenerHistorialReportes = async (req, res) => {
    try {
        const { tipo_reporte, fecha_inicio, fecha_fin, limite = 50 } = req.query;

        let query = 'SELECT * FROM historial_reportes WHERE 1=1';
        const replacements = {};

        if (tipo_reporte) {
            query += ' AND tipo_reporte = :tipo_reporte';
            replacements.tipo_reporte = tipo_reporte;
        }

        if (fecha_inicio) {
            query += ' AND DATE(fecha_generacion) >= :fecha_inicio';
            replacements.fecha_inicio = fecha_inicio;
        }

        if (fecha_fin) {
            query += ' AND DATE(fecha_generacion) <= :fecha_fin';
            replacements.fecha_fin = fecha_fin;
        }

        query += ' ORDER BY fecha_generacion DESC LIMIT :limite';
        replacements.limite = parseInt(limite);

        const historial = await sequelize.query(query, {
            replacements,
            type: QueryTypes.SELECT
        });

        res.json({
            success: true,
            data: historial
        });
    } catch (error) {
        console.error('Error en obtenerHistorialReportes:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al obtener el historial de reportes',
            error: error.message
        });
    }
};

// ============================================
// FUNCIONES AUXILIARES
// ============================================

function agruparVentas(ventas, tipo) {
    // Implementar lógica de agrupación semanal o mensual
    // Esta es una versión simplificada
    const agrupado = {};

    ventas.forEach(venta => {
        const fecha = new Date(venta.fecha_emision);
        let clave;

        if (tipo === 'semanal') {
            // Obtener número de semana
            const semana = getWeekNumber(fecha);
            clave = `${fecha.getFullYear()}-W${semana}`;
        } else if (tipo === 'mensual') {
            clave = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
        }

        if (!agrupado[clave]) {
            agrupado[clave] = {
                periodo: clave,
                ventas: [],
                totales: {
                    cantidad: 0,
                    subtotal: 0,
                    descuento: 0,
                    igv: 0,
                    total: 0,
                    utilidad: 0
                }
            };
        }

        agrupado[clave].ventas.push(venta);
        agrupado[clave].totales.cantidad += 1;
        agrupado[clave].totales.subtotal += parseFloat(venta.subtotal);
        agrupado[clave].totales.descuento += parseFloat(venta.descuento);
        agrupado[clave].totales.igv += parseFloat(venta.igv);
        agrupado[clave].totales.total += parseFloat(venta.total);
        agrupado[clave].totales.utilidad += parseFloat(venta.utilidad_estimada || 0);
    });

    return Object.values(agrupado);
}

function getWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

async function guardarHistorialReporte(datos) {
    try {
        await sequelize.query(
            `INSERT INTO historial_reportes
             (tipo_reporte, periodo_inicio, periodo_fin, generado_por, formato,
              enviado_por_email, destinatarios, estado, parametros)
             VALUES
             (:tipo_reporte, :periodo_inicio, :periodo_fin, :generado_por, :formato,
              :enviado_por_email, :destinatarios, :estado, :parametros)`,
            {
                replacements: {
                    tipo_reporte: datos.tipo_reporte,
                    periodo_inicio: datos.periodo_inicio,
                    periodo_fin: datos.periodo_fin,
                    generado_por: datos.generado_por,
                    formato: datos.formato,
                    enviado_por_email: datos.enviado_por_email || false,
                    destinatarios: datos.destinatarios || null,
                    estado: datos.estado || 'GENERADO',
                    parametros: JSON.stringify(datos.parametros || {})
                },
                type: QueryTypes.INSERT
            }
        );
    } catch (error) {
        console.error('Error al guardar historial de reporte:', error);
    }
}

module.exports = exports;
