// ============================================
// SERVICIO: GENERACIÓN DE REPORTES EN PDF
// ============================================

const PDFDocument = require('pdfkit');

class ReportePDFService {
    // ============================================
    // CONFIGURACIÓN BASE
    // ============================================
    crearDocumento() {
        return new PDFDocument({
            size: 'A4',
            margins: {
                top: 50,
                bottom: 50,
                left: 50,
                right: 50
            }
        });
    }

    agregarEncabezado(doc, titulo, subtitulo = '') {
        doc.fontSize(20)
           .font('Helvetica-Bold')
           .text('SISTEMA DE GESTIÓN DE ÓPTICAS', { align: 'center' })
           .moveDown(0.5);

        doc.fontSize(16)
           .text(titulo, { align: 'center' })
           .moveDown(0.3);

        if (subtitulo) {
            doc.fontSize(10)
               .font('Helvetica')
               .text(subtitulo, { align: 'center' })
               .moveDown();
        }

        doc.moveTo(50, doc.y)
           .lineTo(545, doc.y)
           .stroke()
           .moveDown();
    }

    agregarPie(doc) {
        const bottomY = doc.page.height - 50;

        doc.fontSize(8)
           .font('Helvetica')
           .text(
               `Generado: ${new Date().toLocaleString('es-PE')}`,
               50,
               bottomY,
               { align: 'left' }
           );

        doc.text(
            `Página ${doc.bufferedPageRange().start + 1}`,
            50,
            bottomY,
            { align: 'right' }
        );
    }

    // ============================================
    // 1. REPORTE DE VENTAS
    // ============================================
    async generarReporteVentas(reporte) {
        return new Promise((resolve, reject) => {
            const doc = this.crearDocumento();
            const chunks = [];

            doc.on('data', chunk => chunks.push(chunk));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', reject);

            // Encabezado
            this.agregarEncabezado(
                doc,
                'REPORTE DE VENTAS',
                `Periodo: ${reporte.periodo.inicio} al ${reporte.periodo.fin}`
            );

            // Resumen general
            doc.fontSize(12).font('Helvetica-Bold').text('RESUMEN GENERAL', { underline: true });
            doc.moveDown(0.5);

            const resumenData = [
                ['Total de Ventas:', reporte.totales.total_ventas],
                ['Subtotal:', `S/ ${reporte.totales.subtotal.toFixed(2)}`],
                ['Descuentos:', `S/ ${reporte.totales.descuento.toFixed(2)}`],
                ['IGV:', `S/ ${reporte.totales.igv.toFixed(2)}`],
                ['Total:', `S/ ${reporte.totales.total.toFixed(2)}`],
                ['Utilidad Estimada:', `S/ ${(reporte.totales.utilidad || 0).toFixed(2)}`],
                ['Items Vendidos:', reporte.totales.items]
            ];

            doc.fontSize(10).font('Helvetica');
            resumenData.forEach(([label, value]) => {
                doc.text(`${label} `, { continued: true })
                   .font('Helvetica-Bold')
                   .text(value);
                doc.font('Helvetica');
            });

            doc.moveDown(1.5);

            // Tabla de ventas
            if (reporte.datos && reporte.datos.length > 0) {
                doc.fontSize(12).font('Helvetica-Bold').text('DETALLE DE VENTAS', { underline: true });
                doc.moveDown(0.5);

                // Encabezados de tabla
                const tableTop = doc.y;
                const colWidths = [60, 80, 100, 60, 80, 70];
                const headers = ['Código', 'Tipo', 'Cliente', 'Items', 'Total', 'Vendedor'];

                doc.fontSize(9).font('Helvetica-Bold');
                let x = 50;
                headers.forEach((header, i) => {
                    doc.text(header, x, tableTop, { width: colWidths[i], align: 'left' });
                    x += colWidths[i];
                });

                doc.moveTo(50, doc.y + 5)
                   .lineTo(545, doc.y + 5)
                   .stroke();

                // Datos
                doc.font('Helvetica').fontSize(8);
                reporte.datos.slice(0, 30).forEach((venta, index) => {
                    if (doc.y > 700) {
                        doc.addPage();
                        doc.y = 50;
                    }

                    const y = doc.y + 10;
                    x = 50;

                    doc.text(venta.codigo || '-', x, y, { width: colWidths[0], align: 'left' });
                    x += colWidths[0];

                    doc.text(venta.tipo_comprobante || '-', x, y, { width: colWidths[1], align: 'left' });
                    x += colWidths[1];

                    doc.text((venta.cliente || '').substring(0, 20), x, y, { width: colWidths[2], align: 'left' });
                    x += colWidths[2];

                    doc.text(venta.items?.toString() || '0', x, y, { width: colWidths[3], align: 'center' });
                    x += colWidths[3];

                    doc.text(`S/ ${parseFloat(venta.total).toFixed(2)}`, x, y, { width: colWidths[4], align: 'right' });
                    x += colWidths[4];

                    doc.text((venta.vendedor || '').substring(0, 15), x, y, { width: colWidths[5], align: 'left' });

                    doc.moveDown(0.8);
                });

                if (reporte.datos.length > 30) {
                    doc.fontSize(8).fillColor('gray')
                       .text(`... y ${reporte.datos.length - 30} ventas más`, { align: 'center' });
                }
            }

            this.agregarPie(doc);
            doc.end();
        });
    }

    // ============================================
    // 2. REPORTE DE PRODUCTOS
    // ============================================
    async generarReporteProductos(reporte) {
        return new Promise((resolve, reject) => {
            const doc = this.crearDocumento();
            const chunks = [];

            doc.on('data', chunk => chunks.push(chunk));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', reject);

            this.agregarEncabezado(
                doc,
                'REPORTE DE PRODUCTOS VENDIDOS',
                `Periodo: ${reporte.periodo.inicio} al ${reporte.periodo.fin}`
            );

            // Resumen
            doc.fontSize(12).font('Helvetica-Bold').text('TOP PRODUCTOS', { underline: true });
            doc.moveDown(0.5);

            if (reporte.productos && reporte.productos.length > 0) {
                // Tabla de productos
                const tableTop = doc.y;
                const colWidths = [50, 120, 60, 70, 80, 60];
                const headers = ['Código', 'Producto', 'Cant.', 'Total', 'Utilidad', 'Margen'];

                doc.fontSize(9).font('Helvetica-Bold');
                let x = 50;
                headers.forEach((header, i) => {
                    doc.text(header, x, tableTop, { width: colWidths[i], align: 'left' });
                    x += colWidths[i];
                });

                doc.moveTo(50, doc.y + 5)
                   .lineTo(545, doc.y + 5)
                   .stroke();

                doc.font('Helvetica').fontSize(8);
                reporte.productos.forEach((producto, index) => {
                    if (doc.y > 700) {
                        doc.addPage();
                        doc.y = 50;
                    }

                    const y = doc.y + 10;
                    x = 50;

                    doc.text(producto.codigo, x, y, { width: colWidths[0] });
                    x += colWidths[0];

                    doc.text(producto.descripcion.substring(0, 25), x, y, { width: colWidths[1] });
                    x += colWidths[1];

                    doc.text(parseFloat(producto.cantidad_vendida).toFixed(0), x, y, { width: colWidths[2], align: 'center' });
                    x += colWidths[2];

                    doc.text(`S/ ${parseFloat(producto.total_vendido).toFixed(2)}`, x, y, { width: colWidths[3], align: 'right' });
                    x += colWidths[3];

                    doc.text(`S/ ${parseFloat(producto.utilidad).toFixed(2)}`, x, y, { width: colWidths[4], align: 'right' });
                    x += colWidths[4];

                    doc.text(`${parseFloat(producto.margen_porcentaje).toFixed(1)}%`, x, y, { width: colWidths[5], align: 'right' });

                    doc.moveDown(0.8);
                });
            }

            this.agregarPie(doc);
            doc.end();
        });
    }

    // ============================================
    // 3. REPORTE DE MARGEN DE CONTRIBUCIÓN
    // ============================================
    async generarReporteMargen(reporte) {
        return new Promise((resolve, reject) => {
            const doc = this.crearDocumento();
            const chunks = [];

            doc.on('data', chunk => chunks.push(chunk));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', reject);

            this.agregarEncabezado(
                doc,
                'REPORTE DE MARGEN DE CONTRIBUCIÓN'
            );

            // Resumen
            doc.fontSize(12).font('Helvetica-Bold').text('RESUMEN', { underline: true });
            doc.moveDown(0.5);

            const resumenData = [
                ['Margen Promedio:', `${reporte.totales.margen_promedio}%`],
                ['Utilidad Potencial:', `S/ ${reporte.totales.utilidad_potencial.toFixed(2)}`],
                ['Utilidad Real:', `S/ ${reporte.totales.utilidad_real.toFixed(2)}`],
                ['Total Productos:', reporte.totales.total_productos]
            ];

            doc.fontSize(10).font('Helvetica');
            resumenData.forEach(([label, value]) => {
                doc.text(`${label} `, { continued: true })
                   .font('Helvetica-Bold')
                   .text(value);
                doc.font('Helvetica');
            });

            doc.moveDown(1.5);

            // Tabla de productos
            if (reporte.productos && reporte.productos.length > 0) {
                doc.fontSize(12).font('Helvetica-Bold').text('ANÁLISIS POR PRODUCTO', { underline: true });
                doc.moveDown(0.5);

                const tableTop = doc.y;
                const colWidths = [50, 100, 60, 60, 60, 70, 50];
                const headers = ['Código', 'Producto', 'P.Venta', 'P.Compra', 'Util.', 'Stock', 'Margen'];

                doc.fontSize(9).font('Helvetica-Bold');
                let x = 50;
                headers.forEach((header, i) => {
                    doc.text(header, x, tableTop, { width: colWidths[i], align: 'left' });
                    x += colWidths[i];
                });

                doc.moveTo(50, doc.y + 5)
                   .lineTo(545, doc.y + 5)
                   .stroke();

                doc.font('Helvetica').fontSize(8);
                reporte.productos.slice(0, 40).forEach(producto => {
                    if (doc.y > 700) {
                        doc.addPage();
                        doc.y = 50;
                    }

                    const y = doc.y + 10;
                    x = 50;
                    const margen = parseFloat(producto.margen_porcentaje);

                    // Colorear según margen
                    if (margen < 20) {
                        doc.fillColor('red');
                    } else if (margen >= 40) {
                        doc.fillColor('green');
                    } else {
                        doc.fillColor('black');
                    }

                    doc.text(producto.codigo, x, y, { width: colWidths[0] });
                    x += colWidths[0];

                    doc.text(producto.descripcion.substring(0, 20), x, y, { width: colWidths[1] });
                    x += colWidths[1];

                    doc.text(`S/ ${parseFloat(producto.precio_venta).toFixed(2)}`, x, y, { width: colWidths[2], align: 'right' });
                    x += colWidths[2];

                    doc.text(`S/ ${parseFloat(producto.precio_compra).toFixed(2)}`, x, y, { width: colWidths[3], align: 'right' });
                    x += colWidths[3];

                    doc.text(`S/ ${parseFloat(producto.utilidad_unitaria).toFixed(2)}`, x, y, { width: colWidths[4], align: 'right' });
                    x += colWidths[4];

                    doc.text(parseFloat(producto.stock_actual).toFixed(0), x, y, { width: colWidths[5], align: 'center' });
                    x += colWidths[5];

                    doc.text(`${margen.toFixed(1)}%`, x, y, { width: colWidths[6], align: 'right' });

                    doc.fillColor('black');
                    doc.moveDown(0.8);
                });
            }

            this.agregarPie(doc);
            doc.end();
        });
    }

    // ============================================
    // 4. REPORTE DE COMISIONES
    // ============================================
    async generarReporteComisiones(reporte) {
        return new Promise((resolve, reject) => {
            const doc = this.crearDocumento();
            const chunks = [];

            doc.on('data', chunk => chunks.push(chunk));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', reject);

            this.agregarEncabezado(
                doc,
                'REPORTE DE COMISIONES',
                `Periodo: ${reporte.periodo}`
            );

            // Resumen
            doc.fontSize(12).font('Helvetica-Bold').text('RESUMEN GENERAL', { underline: true });
            doc.moveDown(0.5);

            const resumenData = [
                ['Total Vendedores:', reporte.totales.total_vendedores],
                ['Total Ventas:', reporte.totales.total_ventas],
                ['Monto Total Vendido:', `S/ ${reporte.totales.monto_total.toFixed(2)}`],
                ['Comisión Total:', `S/ ${reporte.totales.comision_total.toFixed(2)}`]
            ];

            doc.fontSize(10).font('Helvetica');
            resumenData.forEach(([label, value]) => {
                doc.text(`${label} `, { continued: true })
                   .font('Helvetica-Bold')
                   .text(value);
                doc.font('Helvetica');
            });

            doc.moveDown(1.5);

            // Tabla de vendedores
            if (reporte.vendedores && reporte.vendedores.length > 0) {
                doc.fontSize(12).font('Helvetica-Bold').text('DETALLE POR VENDEDOR', { underline: true });
                doc.moveDown(0.5);

                const tableTop = doc.y;
                const colWidths = [120, 50, 90, 40, 90];
                const headers = ['Vendedor', 'Ventas', 'Monto', '%', 'Comisión'];

                doc.fontSize(9).font('Helvetica-Bold');
                let x = 50;
                headers.forEach((header, i) => {
                    doc.text(header, x, tableTop, { width: colWidths[i], align: 'left' });
                    x += colWidths[i];
                });

                doc.moveTo(50, doc.y + 5)
                   .lineTo(545, doc.y + 5)
                   .stroke();

                doc.font('Helvetica').fontSize(8);
                reporte.vendedores.forEach(vendedor => {
                    if (doc.y > 700) {
                        doc.addPage();
                        doc.y = 50;
                    }

                    const y = doc.y + 10;
                    x = 50;

                    doc.text(vendedor.vendedor.substring(0, 25), x, y, { width: colWidths[0] });
                    x += colWidths[0];

                    doc.text(vendedor.total_ventas.toString(), x, y, { width: colWidths[1], align: 'center' });
                    x += colWidths[1];

                    doc.text(`S/ ${parseFloat(vendedor.monto_vendido).toFixed(2)}`, x, y, { width: colWidths[2], align: 'right' });
                    x += colWidths[2];

                    doc.text(`${parseFloat(vendedor.porcentaje_comision).toFixed(1)}%`, x, y, { width: colWidths[3], align: 'center' });
                    x += colWidths[3];

                    doc.fillColor('green')
                       .text(`S/ ${parseFloat(vendedor.comision_calculada).toFixed(2)}`, x, y, { width: colWidths[4], align: 'right' });
                    doc.fillColor('black');

                    doc.moveDown(0.8);
                });
            }

            this.agregarPie(doc);
            doc.end();
        });
    }

    // ============================================
    // 5. ESTADO DE CUENTA
    // ============================================
    async generarEstadoCuenta(reporte) {
        return new Promise((resolve, reject) => {
            const doc = this.crearDocumento();
            const chunks = [];

            doc.on('data', chunk => chunks.push(chunk));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', reject);

            const resumen = reporte.resumen;

            this.agregarEncabezado(
                doc,
                'ESTADO DE CUENTA DE CLIENTE'
            );

            // Datos del cliente
            doc.fontSize(12).font('Helvetica-Bold').text('INFORMACIÓN DEL CLIENTE', { underline: true });
            doc.moveDown(0.5);

            const clienteData = [
                ['Cliente:', resumen.cliente],
                ['Documento:', `${resumen.tipo_documento} ${resumen.numero_documento}`],
                ['Email:', resumen.email || 'No registrado'],
                ['Teléfono:', resumen.telefono || 'No registrado']
            ];

            doc.fontSize(10).font('Helvetica');
            clienteData.forEach(([label, value]) => {
                doc.text(`${label} `, { continued: true })
                   .font('Helvetica-Bold')
                   .text(value);
                doc.font('Helvetica');
            });

            doc.moveDown(1);

            // Resumen financiero
            doc.fontSize(12).font('Helvetica-Bold').text('RESUMEN FINANCIERO', { underline: true });
            doc.moveDown(0.5);

            const financieroData = [
                ['Total de Compras:', resumen.total_compras],
                ['Total Pagado:', `S/ ${parseFloat(resumen.total_pagado).toFixed(2)}`],
                ['Saldo Pendiente:', `S/ ${parseFloat(resumen.saldo_pendiente).toFixed(2)}`],
                ['Estado de Cuenta:', resumen.estado_cuenta]
            ];

            doc.fontSize(10).font('Helvetica');
            financieroData.forEach(([label, value]) => {
                const color = label === 'Saldo Pendiente:' && parseFloat(resumen.saldo_pendiente) > 0 ? 'red' : 'black';
                doc.fillColor(color);
                doc.text(`${label} `, { continued: true })
                   .font('Helvetica-Bold')
                   .text(value);
                doc.fillColor('black');
                doc.font('Helvetica');
            });

            doc.moveDown(1.5);

            // Documentos pendientes
            if (reporte.documentos_pendientes && reporte.documentos_pendientes.length > 0) {
                doc.fontSize(12).font('Helvetica-Bold').text('DOCUMENTOS PENDIENTES', { underline: true });
                doc.moveDown(0.5);

                const tableTop = doc.y;
                const colWidths = [80, 80, 80, 60, 80];
                const headers = ['Documento', 'Emisión', 'Vencimiento', 'Días', 'Monto'];

                doc.fontSize(9).font('Helvetica-Bold');
                let x = 50;
                headers.forEach((header, i) => {
                    doc.text(header, x, tableTop, { width: colWidths[i], align: 'left' });
                    x += colWidths[i];
                });

                doc.moveTo(50, doc.y + 5)
                   .lineTo(545, doc.y + 5)
                   .stroke();

                doc.font('Helvetica').fontSize(8);
                reporte.documentos_pendientes.forEach(doc_pend => {
                    if (doc.y > 700) {
                        doc.addPage();
                        doc.y = 50;
                    }

                    const y = doc.y + 10;
                    x = 50;

                    const vencido = doc_pend.estado_documento === 'VENCIDO';
                    if (vencido) doc.fillColor('red');

                    doc.text(`${doc_pend.tipo_comprobante} ${doc_pend.serie}-${doc_pend.numero}`, x, y, { width: colWidths[0] });
                    x += colWidths[0];

                    doc.text(new Date(doc_pend.fecha_emision).toLocaleDateString('es-PE'), x, y, { width: colWidths[1] });
                    x += colWidths[1];

                    doc.text(new Date(doc_pend.fecha_vencimiento).toLocaleDateString('es-PE'), x, y, { width: colWidths[2] });
                    x += colWidths[2];

                    doc.text(doc_pend.dias_vencidos?.toString() || '0', x, y, { width: colWidths[3], align: 'center' });
                    x += colWidths[3];

                    doc.text(`S/ ${parseFloat(doc_pend.total).toFixed(2)}`, x, y, { width: colWidths[4], align: 'right' });

                    doc.fillColor('black');
                    doc.moveDown(0.8);
                });
            }

            this.agregarPie(doc);
            doc.end();
        });
    }
}

module.exports = new ReportePDFService();
