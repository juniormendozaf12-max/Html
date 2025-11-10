// ============================================
// SERVICIO: GENERACIÓN DE REPORTES PDF DE CAJA
// ============================================

const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

/**
 * Formatea un número a moneda
 */
const formatCurrency = (value) => {
    return `S/ ${parseFloat(value).toFixed(2)}`;
};

/**
 * Formatea fecha y hora
 */
const formatDateTime = (date) => {
    const d = new Date(date);
    const fecha = d.toLocaleDateString('es-PE');
    const hora = d.toLocaleTimeString('es-PE');
    return `${fecha} ${hora}`;
};

/**
 * Genera el reporte de caja en PDF
 * @param {Object} sesion - Datos de la sesión de caja
 * @param {Array} movimientos - Lista de movimientos
 * @param {Object} establecimiento - Datos del establecimiento
 * @returns {Promise<string>} - Ruta del archivo PDF generado
 */
exports.generarReporteCajaPDF = async (sesion, movimientos, establecimiento) => {
    return new Promise((resolve, reject) => {
        try {
            // Crear directorio de reportes si no existe
            const reportesDir = path.join(__dirname, '../../uploads/reportes');
            if (!fs.existsSync(reportesDir)) {
                fs.mkdirSync(reportesDir, { recursive: true });
            }

            // Nombre del archivo
            const fileName = `reporte-caja-${sesion.codigo}-${Date.now()}.pdf`;
            const filePath = path.join(reportesDir, fileName);

            // Crear documento PDF
            const doc = new PDFDocument({
                size: 'A4',
                margins: { top: 50, bottom: 50, left: 50, right: 50 }
            });

            // Stream para guardar el archivo
            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            // ============================================
            // ENCABEZADO
            // ============================================
            doc.fontSize(18)
                .font('Helvetica-Bold')
                .text(establecimiento.nombre, { align: 'center' });

            doc.fontSize(10)
                .font('Helvetica')
                .text(establecimiento.razon_social, { align: 'center' })
                .text(`RUC: ${establecimiento.ruc}`, { align: 'center' })
                .text(establecimiento.direccion, { align: 'center' });

            doc.moveDown();

            // Título del reporte
            doc.fontSize(14)
                .font('Helvetica-Bold')
                .text('REPORTE DE CAJA', { align: 'center' });

            doc.moveDown();

            // ============================================
            // INFORMACIÓN DE LA SESIÓN
            // ============================================
            doc.fontSize(10).font('Helvetica');

            const yPos = doc.y;

            // Columna izquierda
            doc.text(`Sesión: ${sesion.codigo}`, 50, yPos);
            doc.text(`Caja: ${sesion.caja.nombre}`, 50);
            doc.text(`Cajero: ${sesion.usuario.nombres} ${sesion.usuario.apellidos}`, 50);

            // Columna derecha
            doc.text(`Fecha Apertura: ${formatDateTime(sesion.fecha_apertura)}`, 320, yPos);
            if (sesion.fecha_cierre) {
                doc.text(`Fecha Cierre: ${formatDateTime(sesion.fecha_cierre)}`, 320);
            }
            doc.text(`Estado: ${sesion.estado}`, 320);

            doc.moveDown(2);

            // ============================================
            // RESUMEN DE CAJA
            // ============================================
            doc.fontSize(12)
                .font('Helvetica-Bold')
                .text('RESUMEN DE CAJA', { underline: true });

            doc.moveDown(0.5);
            doc.fontSize(10).font('Helvetica');

            const resumenData = [
                ['Monto Apertura', formatCurrency(sesion.monto_apertura)],
                ['Total Ingresos', formatCurrency(sesion.total_ingresos)],
                ['Total Egresos', formatCurrency(sesion.total_egresos)],
                ['Total Cobros', formatCurrency(sesion.total_cobros)],
                ['Total Pagos', formatCurrency(sesion.total_pagos)],
                ['Total Ventas', formatCurrency(sesion.total_ventas)],
                ['Transferencias Entrada', formatCurrency(sesion.total_transferencias_entrada)],
                ['Transferencias Salida', formatCurrency(sesion.total_transferencias_salida)]
            ];

            resumenData.forEach(([label, value]) => {
                doc.text(label, 70);
                doc.text(value, 400, doc.y - 12, { align: 'right' });
            });

            doc.moveDown();

            // Saldo esperado
            doc.fontSize(11)
                .font('Helvetica-Bold')
                .fillColor('#000000')
                .text('SALDO ESPERADO:', 70);
            doc.text(formatCurrency(sesion.saldo_esperado), 400, doc.y - 12, { align: 'right' });

            // Si está cerrada, mostrar saldo real y diferencia
            if (sesion.fecha_cierre && sesion.saldo_real !== null) {
                doc.moveDown(0.5);
                doc.fontSize(11).font('Helvetica-Bold');

                doc.text('SALDO REAL:', 70);
                doc.text(formatCurrency(sesion.saldo_real), 400, doc.y - 12, { align: 'right' });

                doc.moveDown(0.5);
                const colorDiferencia = sesion.diferencia >= 0 ? '#00AA00' : '#AA0000';
                doc.fillColor(colorDiferencia);
                doc.text('DIFERENCIA:', 70);
                doc.text(formatCurrency(sesion.diferencia), 400, doc.y - 12, { align: 'right' });

                doc.fillColor('#000000'); // Restaurar color
            }

            doc.moveDown(2);

            // ============================================
            // DETALLE DE MOVIMIENTOS
            // ============================================
            doc.fontSize(12)
                .font('Helvetica-Bold')
                .text('DETALLE DE MOVIMIENTOS', { underline: true });

            doc.moveDown(0.5);

            // Encabezados de tabla
            doc.fontSize(9).font('Helvetica-Bold');
            const tableTop = doc.y;

            doc.text('Fecha/Hora', 50, tableTop);
            doc.text('Tipo', 130, tableTop);
            doc.text('Concepto', 220, tableTop, { width: 150 });
            doc.text('Medio', 380, tableTop);
            doc.text('Monto', 450, tableTop);

            // Línea separadora
            doc.moveTo(50, doc.y + 5)
                .lineTo(545, doc.y + 5)
                .stroke();

            doc.moveDown(0.5);

            // Datos de movimientos
            doc.fontSize(8).font('Helvetica');

            if (movimientos && movimientos.length > 0) {
                movimientos.forEach((mov, index) => {
                    // Verificar si necesitamos una nueva página
                    if (doc.y > 700) {
                        doc.addPage();
                        doc.fontSize(8).font('Helvetica');
                    }

                    const yPosition = doc.y;
                    const fechaHora = formatDateTime(mov.fecha_movimiento);

                    // Color según tipo de movimiento
                    let montoColor = '#000000';
                    if (mov.tipo_movimiento === 'INGRESO' ||
                        mov.tipo_movimiento === 'COBRO_VENTA' ||
                        mov.tipo_movimiento === 'VENTA_CONTADO' ||
                        mov.tipo_movimiento === 'TRANSFERENCIA_ENTRADA') {
                        montoColor = '#00AA00';
                    } else if (mov.tipo_movimiento === 'EGRESO' ||
                               mov.tipo_movimiento === 'PAGO_PROVEEDOR' ||
                               mov.tipo_movimiento === 'TRANSFERENCIA_SALIDA') {
                        montoColor = '#AA0000';
                    }

                    // Mostrar si está anulado
                    if (mov.anulado) {
                        doc.fillColor('#999999');
                    }

                    doc.text(fechaHora.substring(0, 16), 50, yPosition, { width: 70 });

                    const tipoTexto = mov.tipo_movimiento.replace(/_/g, ' ');
                    doc.text(tipoTexto, 130, yPosition, { width: 85 });

                    doc.text(mov.concepto, 220, yPosition, { width: 155 });
                    doc.text(mov.medio_pago, 380, yPosition, { width: 60 });

                    doc.fillColor(montoColor);
                    const montoPrefix = (mov.tipo_movimiento === 'EGRESO' ||
                                        mov.tipo_movimiento === 'PAGO_PROVEEDOR' ||
                                        mov.tipo_movimiento === 'TRANSFERENCIA_SALIDA') ? '-' : '+';
                    doc.text(`${montoPrefix}${formatCurrency(mov.monto)}`, 450, yPosition, { width: 95, align: 'right' });

                    doc.fillColor('#000000');

                    if (mov.anulado) {
                        doc.fontSize(7).fillColor('#AA0000');
                        doc.text('ANULADO', 50, doc.y);
                        doc.fontSize(8).fillColor('#000000');
                    }

                    doc.moveDown(0.3);
                });
            } else {
                doc.text('No hay movimientos registrados', { align: 'center' });
            }

            // ============================================
            // PIE DE PÁGINA
            // ============================================
            doc.fontSize(8)
                .font('Helvetica')
                .text(`Reporte generado el ${formatDateTime(new Date())}`, 50, 750, {
                    align: 'center'
                });

            // Finalizar documento
            doc.end();

            // Esperar a que se complete la escritura
            stream.on('finish', () => {
                resolve(filePath);
            });

            stream.on('error', (error) => {
                reject(error);
            });

        } catch (error) {
            reject(error);
        }
    });
};

/**
 * Genera reporte consolidado de múltiples cajas
 */
exports.generarReporteConsolidadoPDF = async (sesiones, establecimiento, fechaInicio, fechaFin) => {
    return new Promise((resolve, reject) => {
        try {
            const reportesDir = path.join(__dirname, '../../uploads/reportes');
            if (!fs.existsSync(reportesDir)) {
                fs.mkdirSync(reportesDir, { recursive: true });
            }

            const fileName = `reporte-consolidado-${Date.now()}.pdf`;
            const filePath = path.join(reportesDir, fileName);

            const doc = new PDFDocument({
                size: 'A4',
                margins: { top: 50, bottom: 50, left: 50, right: 50 }
            });

            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            // Encabezado
            doc.fontSize(18)
                .font('Helvetica-Bold')
                .text(establecimiento.nombre, { align: 'center' });

            doc.fontSize(10)
                .font('Helvetica')
                .text('REPORTE CONSOLIDADO DE CAJAS', { align: 'center' });

            doc.fontSize(9)
                .text(`Periodo: ${new Date(fechaInicio).toLocaleDateString('es-PE')} al ${new Date(fechaFin).toLocaleDateString('es-PE')}`, { align: 'center' });

            doc.moveDown(2);

            // Totales generales
            let totalIngresos = 0;
            let totalEgresos = 0;
            let totalVentas = 0;
            let totalCobros = 0;
            let totalPagos = 0;

            sesiones.forEach(sesion => {
                totalIngresos += parseFloat(sesion.total_ingresos || 0);
                totalEgresos += parseFloat(sesion.total_egresos || 0);
                totalVentas += parseFloat(sesion.total_ventas || 0);
                totalCobros += parseFloat(sesion.total_cobros || 0);
                totalPagos += parseFloat(sesion.total_pagos || 0);
            });

            doc.fontSize(11).font('Helvetica-Bold');
            doc.text('RESUMEN GENERAL', { underline: true });
            doc.moveDown(0.5);

            doc.fontSize(10).font('Helvetica');
            doc.text(`Total Ingresos: ${formatCurrency(totalIngresos)}`);
            doc.text(`Total Egresos: ${formatCurrency(totalEgresos)}`);
            doc.text(`Total Ventas: ${formatCurrency(totalVentas)}`);
            doc.text(`Total Cobros: ${formatCurrency(totalCobros)}`);
            doc.text(`Total Pagos: ${formatCurrency(totalPagos)}`);

            doc.moveDown(2);

            // Detalle por sesión
            doc.fontSize(11).font('Helvetica-Bold');
            doc.text('DETALLE POR SESIÓN', { underline: true });
            doc.moveDown(0.5);

            sesiones.forEach(sesion => {
                if (doc.y > 650) {
                    doc.addPage();
                }

                doc.fontSize(10).font('Helvetica-Bold');
                doc.text(`${sesion.caja.nombre} - ${sesion.codigo}`);

                doc.fontSize(9).font('Helvetica');
                doc.text(`Cajero: ${sesion.usuario.nombres} ${sesion.usuario.apellidos}`);
                doc.text(`Apertura: ${formatDateTime(sesion.fecha_apertura)}`);
                doc.text(`Saldo Esperado: ${formatCurrency(sesion.saldo_esperado)}`);
                doc.text(`Estado: ${sesion.estado}`);

                doc.moveDown(0.5);
            });

            // Pie de página
            doc.fontSize(8)
                .text(`Reporte generado el ${formatDateTime(new Date())}`, 50, 750, {
                    align: 'center'
                });

            doc.end();

            stream.on('finish', () => {
                resolve(filePath);
            });

            stream.on('error', (error) => {
                reject(error);
            });

        } catch (error) {
            reject(error);
        }
    });
};

module.exports = exports;
