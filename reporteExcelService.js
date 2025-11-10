// ============================================
// SERVICIO: EXPORTACIÓN DE REPORTES A EXCEL
// ============================================

const ExcelJS = require('exceljs');

class ReporteExcelService {
    // ============================================
    // 1. REPORTE DE VENTAS
    // ============================================
    async generarReporteVentas(reporte) {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Reporte de Ventas');

        // Configurar título
        worksheet.mergeCells('A1:L1');
        worksheet.getCell('A1').value = 'REPORTE DE VENTAS';
        worksheet.getCell('A1').font = { bold: true, size: 16 };
        worksheet.getCell('A1').alignment = { horizontal: 'center' };

        // Periodo
        worksheet.mergeCells('A2:L2');
        worksheet.getCell('A2').value = `Periodo: ${reporte.periodo.inicio} a ${reporte.periodo.fin}`;
        worksheet.getCell('A2').alignment = { horizontal: 'center' };

        // Encabezados de tabla
        const headers = [
            'Código',
            'Tipo',
            'Serie-Número',
            'Fecha',
            'Cliente',
            'Documento',
            'Vendedor',
            'Items',
            'Subtotal',
            'Descuento',
            'IGV',
            'Total'
        ];

        worksheet.addRow([]);
        const headerRow = worksheet.addRow(headers);
        headerRow.font = { bold: true };
        headerRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF4472C4' }
        };
        headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };

        // Datos
        if (reporte.datos && reporte.datos.length > 0) {
            reporte.datos.forEach(venta => {
                worksheet.addRow([
                    venta.codigo,
                    venta.tipo_comprobante,
                    `${venta.serie}-${venta.numero}`,
                    new Date(venta.fecha_emision).toLocaleDateString('es-PE'),
                    venta.cliente,
                    venta.numero_documento,
                    venta.vendedor,
                    venta.items,
                    parseFloat(venta.subtotal),
                    parseFloat(venta.descuento),
                    parseFloat(venta.igv),
                    parseFloat(venta.total)
                ]);
            });
        }

        // Fila de totales
        const totalesRow = worksheet.addRow([
            '',
            '',
            '',
            '',
            '',
            '',
            'TOTALES:',
            reporte.totales.items,
            reporte.totales.subtotal,
            reporte.totales.descuento,
            reporte.totales.igv,
            reporte.totales.total
        ]);
        totalesRow.font = { bold: true };
        totalesRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFE7E6E6' }
        };

        // Formatear columnas numéricas
        ['I', 'J', 'K', 'L'].forEach(col => {
            worksheet.getColumn(col).numFmt = '"S/"#,##0.00';
        });

        // Ajustar anchos de columna
        worksheet.columns.forEach(column => {
            column.width = 15;
        });

        // Generar buffer
        return await workbook.xlsx.writeBuffer();
    }

    // ============================================
    // 2. REPORTE DE PRODUCTOS
    // ============================================
    async generarReporteProductos(reporte) {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Productos Vendidos');

        // Título
        worksheet.mergeCells('A1:K1');
        worksheet.getCell('A1').value = 'REPORTE DE PRODUCTOS VENDIDOS';
        worksheet.getCell('A1').font = { bold: true, size: 16 };
        worksheet.getCell('A1').alignment = { horizontal: 'center' };

        // Periodo
        worksheet.mergeCells('A2:K2');
        worksheet.getCell('A2').value = `Periodo: ${reporte.periodo.inicio} a ${reporte.periodo.fin}`;
        worksheet.getCell('A2').alignment = { horizontal: 'center' };

        // Encabezados
        const headers = [
            'Código',
            'Producto',
            'Marca',
            'Categoría',
            'Cantidad Vendida',
            'N° Ventas',
            'Precio Promedio',
            'Total Vendido',
            'Costo Total',
            'Utilidad',
            'Margen %'
        ];

        worksheet.addRow([]);
        const headerRow = worksheet.addRow(headers);
        headerRow.font = { bold: true };
        headerRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF70AD47' }
        };
        headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };

        // Datos
        if (reporte.productos && reporte.productos.length > 0) {
            reporte.productos.forEach(producto => {
                worksheet.addRow([
                    producto.codigo,
                    producto.descripcion,
                    producto.marca,
                    producto.categoria,
                    parseFloat(producto.cantidad_vendida),
                    producto.numero_ventas,
                    parseFloat(producto.precio_promedio),
                    parseFloat(producto.total_vendido),
                    parseFloat(producto.costo_total),
                    parseFloat(producto.utilidad),
                    parseFloat(producto.margen_porcentaje)
                ]);
            });
        }

        // Formatear columnas
        ['E', 'G', 'H', 'I', 'J'].forEach(col => {
            worksheet.getColumn(col).numFmt = '"S/"#,##0.00';
        });
        worksheet.getColumn('K').numFmt = '0.00"%"';

        // Ajustar anchos
        worksheet.columns.forEach(column => {
            column.width = 15;
        });

        return await workbook.xlsx.writeBuffer();
    }

    // ============================================
    // 3. REPORTE DE MARGEN DE CONTRIBUCIÓN
    // ============================================
    async generarReporteMargen(reporte) {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Margen de Contribución');

        // Título
        worksheet.mergeCells('A1:J1');
        worksheet.getCell('A1').value = 'REPORTE DE MARGEN DE CONTRIBUCIÓN';
        worksheet.getCell('A1').font = { bold: true, size: 16 };
        worksheet.getCell('A1').alignment = { horizontal: 'center' };

        // Resumen
        worksheet.addRow([]);
        worksheet.addRow(['Margen Promedio:', `${reporte.totales.margen_promedio}%`]);
        worksheet.addRow(['Utilidad Potencial:', reporte.totales.utilidad_potencial]);
        worksheet.addRow(['Utilidad Real:', reporte.totales.utilidad_real]);

        // Encabezados
        const headers = [
            'Código',
            'Producto',
            'Categoría',
            'Precio Venta',
            'Precio Compra',
            'Utilidad Unit.',
            'Margen %',
            'Stock',
            'Util. Potencial',
            'Util. Real'
        ];

        worksheet.addRow([]);
        const headerRow = worksheet.addRow(headers);
        headerRow.font = { bold: true };
        headerRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFFFC000' }
        };
        headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };

        // Datos
        if (reporte.productos && reporte.productos.length > 0) {
            reporte.productos.forEach(producto => {
                const row = worksheet.addRow([
                    producto.codigo,
                    producto.descripcion,
                    producto.categoria,
                    parseFloat(producto.precio_venta),
                    parseFloat(producto.precio_compra),
                    parseFloat(producto.utilidad_unitaria),
                    parseFloat(producto.margen_porcentaje),
                    parseFloat(producto.stock_actual),
                    parseFloat(producto.utilidad_potencial),
                    parseFloat(producto.utilidad_periodo || 0)
                ]);

                // Colorear según margen
                const margen = parseFloat(producto.margen_porcentaje);
                if (margen < 20) {
                    row.getCell(7).fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FFFF0000' }
                    };
                    row.getCell(7).font = { color: { argb: 'FFFFFFFF' } };
                } else if (margen >= 40) {
                    row.getCell(7).fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FF00B050' }
                    };
                    row.getCell(7).font = { color: { argb: 'FFFFFFFF' } };
                }
            });
        }

        // Formatear columnas
        ['D', 'E', 'F', 'I', 'J'].forEach(col => {
            worksheet.getColumn(col).numFmt = '"S/"#,##0.00';
        });
        worksheet.getColumn('G').numFmt = '0.00"%"';

        worksheet.columns.forEach(column => {
            column.width = 15;
        });

        return await workbook.xlsx.writeBuffer();
    }

    // ============================================
    // 4. REPORTE DE COMISIONES
    // ============================================
    async generarReporteComisiones(reporte) {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Comisiones');

        // Título
        worksheet.mergeCells('A1:I1');
        worksheet.getCell('A1').value = 'REPORTE DE COMISIONES';
        worksheet.getCell('A1').font = { bold: true, size: 16 };
        worksheet.getCell('A1').alignment = { horizontal: 'center' };

        // Periodo
        worksheet.mergeCells('A2:I2');
        worksheet.getCell('A2').value = `Periodo: ${reporte.periodo}`;
        worksheet.getCell('A2').alignment = { horizontal: 'center' };

        // Resumen
        worksheet.addRow([]);
        worksheet.addRow(['Total Vendedores:', reporte.totales.total_vendedores]);
        worksheet.addRow(['Total Ventas:', reporte.totales.total_ventas]);
        worksheet.addRow(['Monto Total:', reporte.totales.monto_total]);
        worksheet.addRow(['Comisión Total:', reporte.totales.comision_total]);

        // Encabezados
        const headers = [
            'Vendedor',
            'Total Ventas',
            'Monto Vendido',
            'Items Vendidos',
            '% Comisión',
            'Comisión',
            'Ticket Promedio',
            'Venta Máxima',
            'Venta Mínima'
        ];

        worksheet.addRow([]);
        const headerRow = worksheet.addRow(headers);
        headerRow.font = { bold: true };
        headerRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF5B9BD5' }
        };
        headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };

        // Datos
        if (reporte.vendedores && reporte.vendedores.length > 0) {
            reporte.vendedores.forEach(vendedor => {
                worksheet.addRow([
                    vendedor.vendedor,
                    vendedor.total_ventas,
                    parseFloat(vendedor.monto_vendido),
                    vendedor.items_vendidos,
                    parseFloat(vendedor.porcentaje_comision),
                    parseFloat(vendedor.comision_calculada),
                    parseFloat(vendedor.ticket_promedio),
                    parseFloat(vendedor.venta_maxima),
                    parseFloat(vendedor.venta_minima)
                ]);
            });
        }

        // Formatear columnas
        ['C', 'F', 'G', 'H', 'I'].forEach(col => {
            worksheet.getColumn(col).numFmt = '"S/"#,##0.00';
        });
        worksheet.getColumn('E').numFmt = '0.00"%"';

        worksheet.columns.forEach(column => {
            column.width = 18;
        });

        return await workbook.xlsx.writeBuffer();
    }

    // ============================================
    // 5. ESTADO DE CUENTA
    // ============================================
    async generarEstadoCuenta(reporte) {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Estado de Cuenta');

        const resumen = reporte.resumen;

        // Título
        worksheet.mergeCells('A1:H1');
        worksheet.getCell('A1').value = 'ESTADO DE CUENTA DE CLIENTE';
        worksheet.getCell('A1').font = { bold: true, size: 16 };
        worksheet.getCell('A1').alignment = { horizontal: 'center' };

        // Datos del cliente
        worksheet.addRow([]);
        worksheet.addRow(['Cliente:', resumen.cliente]);
        worksheet.addRow(['Documento:', `${resumen.tipo_documento} ${resumen.numero_documento}`]);
        worksheet.addRow(['Email:', resumen.email]);
        worksheet.addRow(['Teléfono:', resumen.telefono]);

        // Resumen financiero
        worksheet.addRow([]);
        worksheet.addRow(['RESUMEN FINANCIERO']);
        worksheet.addRow(['Total Compras:', resumen.total_compras]);
        worksheet.addRow(['Total Pagado:', parseFloat(resumen.total_pagado)]);
        worksheet.addRow(['Saldo Pendiente:', parseFloat(resumen.saldo_pendiente)]);
        worksheet.addRow(['Estado:', resumen.estado_cuenta]);

        // Documentos pendientes
        worksheet.addRow([]);
        worksheet.addRow(['DOCUMENTOS PENDIENTES']);

        const headers = [
            'Código',
            'Tipo',
            'Serie-Número',
            'Fecha Emisión',
            'Fecha Vencimiento',
            'Días Vencidos',
            'Total',
            'Estado'
        ];

        const headerRow = worksheet.addRow(headers);
        headerRow.font = { bold: true };
        headerRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFE74C3C' }
        };
        headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };

        // Datos de documentos
        if (reporte.documentos_pendientes && reporte.documentos_pendientes.length > 0) {
            reporte.documentos_pendientes.forEach(doc => {
                const row = worksheet.addRow([
                    doc.codigo,
                    doc.tipo_comprobante,
                    `${doc.serie}-${doc.numero}`,
                    new Date(doc.fecha_emision).toLocaleDateString('es-PE'),
                    new Date(doc.fecha_vencimiento).toLocaleDateString('es-PE'),
                    doc.dias_vencidos,
                    parseFloat(doc.total),
                    doc.estado_documento
                ]);

                // Colorear según estado
                if (doc.estado_documento === 'VENCIDO') {
                    row.getCell(8).fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FFFF0000' }
                    };
                    row.getCell(8).font = { color: { argb: 'FFFFFFFF' } };
                } else if (doc.estado_documento === 'POR_VENCER') {
                    row.getCell(8).fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FFFFC000' }
                    };
                }
            });
        }

        worksheet.getColumn('G').numFmt = '"S/"#,##0.00';
        worksheet.columns.forEach(column => {
            column.width = 18;
        });

        return await workbook.xlsx.writeBuffer();
    }
}

module.exports = new ReporteExcelService();
