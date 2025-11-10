// ============================================
// CONTROLADOR: ALMACÉN E INVENTARIO
// ============================================

const { sequelize } = require('../config/database');
const { Op } = require('sequelize');

// ============================================
// FUNCIÓN AUXILIAR: Generar código único
// ============================================
const generarCodigo = async (prefijo, tabla) => {
    const [result] = await sequelize.query(`
        SELECT codigo FROM ${tabla}
        WHERE codigo LIKE '${prefijo}%'
        ORDER BY id DESC LIMIT 1
    `);

    if (result.length > 0) {
        const ultimoNumero = parseInt(result[0].codigo.substring(prefijo.length));
        const nuevoNumero = ultimoNumero + 1;
        return `${prefijo}${String(nuevoNumero).padStart(8, '0')}`;
    }
    return `${prefijo}00000001`;
};

// ============================================
// REGISTRAR MOVIMIENTO DE ALMACÉN
// ============================================
exports.registrarMovimiento = async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const {
            tipo_movimiento,
            producto_id,
            almacen_id,
            cantidad,
            precio_unitario,
            motivo,
            observaciones,
            venta_id,
            compra_id,
            almacen_destino_id
        } = req.body;

        const usuario_id = req.usuario.id;

        // Validar que el producto existe
        const [producto] = await sequelize.query(
            'SELECT id, descripcion, stock_actual FROM productos WHERE id = ?',
            { replacements: [producto_id], type: sequelize.QueryTypes.SELECT, transaction }
        );

        if (!producto) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        // Obtener stock actual del almacén
        const [stockAlmacen] = await sequelize.query(
            'SELECT cantidad_actual FROM stock_almacen WHERE producto_id = ? AND almacen_id = ?',
            { replacements: [producto_id, almacen_id], type: sequelize.QueryTypes.SELECT, transaction }
        );

        const stock_anterior = stockAlmacen ? parseFloat(stockAlmacen.cantidad_actual) : 0;

        // Validar stock suficiente para salidas
        if (tipo_movimiento.startsWith('SALIDA')) {
            if (stock_anterior < parseFloat(cantidad)) {
                await transaction.rollback();
                return res.status(400).json({
                    error: 'Stock insuficiente',
                    stock_disponible: stock_anterior,
                    cantidad_solicitada: cantidad
                });
            }
        }

        // Calcular stock posterior
        const stock_posterior = tipo_movimiento.startsWith('ENTRADA')
            ? stock_anterior + parseFloat(cantidad)
            : stock_anterior - parseFloat(cantidad);

        // Generar código
        const codigo = await generarCodigo('MOV', 'movimientos_almacen');

        // Insertar movimiento
        const [result] = await sequelize.query(`
            INSERT INTO movimientos_almacen (
                codigo, tipo_movimiento, fecha_movimiento, producto_id, almacen_id,
                cantidad, precio_unitario, costo_total, stock_anterior, stock_posterior,
                venta_id, compra_id, almacen_destino_id, motivo, observaciones, usuario_id
            ) VALUES (?, ?, NOW(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, {
            replacements: [
                codigo, tipo_movimiento, producto_id, almacen_id,
                cantidad, precio_unitario || 0, (cantidad * (precio_unitario || 0)),
                stock_anterior, stock_posterior,
                venta_id || null, compra_id || null, almacen_destino_id || null,
                motivo, observaciones, usuario_id
            ],
            transaction
        });

        await transaction.commit();

        res.status(201).json({
            message: 'Movimiento registrado exitosamente',
            movimiento: {
                id: result,
                codigo,
                tipo_movimiento,
                cantidad,
                stock_anterior,
                stock_posterior
            }
        });

    } catch (error) {
        await transaction.rollback();
        console.error('Error al registrar movimiento:', error);
        res.status(500).json({
            error: 'Error al registrar el movimiento',
            details: error.message
        });
    }
};

// ============================================
// OBTENER MOVIMIENTOS
// ============================================
exports.obtenerMovimientos = async (req, res) => {
    try {
        const {
            almacen_id,
            producto_id,
            tipo_movimiento,
            fecha_inicio,
            fecha_fin,
            limit = 100,
            offset = 0
        } = req.query;

        let whereClause = 'WHERE ma.anulado = FALSE';
        const replacements = [];

        if (almacen_id) {
            whereClause += ' AND ma.almacen_id = ?';
            replacements.push(almacen_id);
        }

        if (producto_id) {
            whereClause += ' AND ma.producto_id = ?';
            replacements.push(producto_id);
        }

        if (tipo_movimiento) {
            whereClause += ' AND ma.tipo_movimiento = ?';
            replacements.push(tipo_movimiento);
        }

        if (fecha_inicio && fecha_fin) {
            whereClause += ' AND DATE(ma.fecha_movimiento) BETWEEN ? AND ?';
            replacements.push(fecha_inicio, fecha_fin);
        }

        const [movimientos] = await sequelize.query(`
            SELECT
                ma.*,
                p.codigo AS producto_codigo,
                p.descripcion AS producto_descripcion,
                a.nombre AS almacen_nombre,
                CONCAT(u.nombres, ' ', u.apellidos) AS usuario_nombre
            FROM movimientos_almacen ma
            INNER JOIN productos p ON ma.producto_id = p.id
            INNER JOIN almacenes a ON ma.almacen_id = a.id
            INNER JOIN usuarios u ON ma.usuario_id = u.id
            ${whereClause}
            ORDER BY ma.fecha_movimiento DESC, ma.id DESC
            LIMIT ? OFFSET ?
        `, {
            replacements: [...replacements, parseInt(limit), parseInt(offset)],
            type: sequelize.QueryTypes.SELECT
        });

        res.json({ movimientos });

    } catch (error) {
        console.error('Error al obtener movimientos:', error);
        res.status(500).json({ error: 'Error al obtener movimientos', details: error.message });
    }
};

// ============================================
// CONSULTAR STOCK
// ============================================
exports.consultarStock = async (req, res) => {
    try {
        const { almacen_id, categoria_id, busqueda, solo_alertas } = req.query;

        let whereClause = 'WHERE p.activo = TRUE';
        const replacements = [];

        if (almacen_id) {
            whereClause += ' AND sa.almacen_id = ?';
            replacements.push(almacen_id);
        }

        if (categoria_id) {
            whereClause += ' AND p.categoria_id = ?';
            replacements.push(categoria_id);
        }

        if (busqueda) {
            whereClause += ' AND (p.codigo LIKE ? OR p.descripcion LIKE ?)';
            replacements.push(`%${busqueda}%`, `%${busqueda}%`);
        }

        if (solo_alertas === 'true') {
            whereClause += ' AND COALESCE(sa.cantidad_actual, 0) <= p.stock_minimo';
        }

        const [stock] = await sequelize.query(`
            SELECT
                p.id,
                p.codigo,
                p.descripcion,
                p.marca,
                p.tipo,
                c.nombre AS categoria,
                a.nombre AS almacen,
                COALESCE(sa.cantidad_actual, 0) AS cantidad_actual,
                COALESCE(sa.cantidad_reservada, 0) AS cantidad_reservada,
                COALESCE(sa.cantidad_disponible, 0) AS cantidad_disponible,
                p.stock_minimo,
                p.precio_compra,
                p.precio_venta,
                CASE
                    WHEN COALESCE(sa.cantidad_actual, 0) = 0 THEN 'SIN_STOCK'
                    WHEN COALESCE(sa.cantidad_actual, 0) <= (p.stock_minimo * 0.5) THEN 'CRITICO'
                    WHEN COALESCE(sa.cantidad_actual, 0) <= p.stock_minimo THEN 'BAJO'
                    ELSE 'NORMAL'
                END AS estado_stock
            FROM productos p
            LEFT JOIN categorias c ON p.categoria_id = c.id
            LEFT JOIN stock_almacen sa ON p.id = sa.producto_id
            LEFT JOIN almacenes a ON sa.almacen_id = a.id
            ${whereClause}
            ORDER BY p.descripcion
        `, {
            replacements,
            type: sequelize.QueryTypes.SELECT
        });

        res.json({ stock });

    } catch (error) {
        console.error('Error al consultar stock:', error);
        res.status(500).json({ error: 'Error al consultar stock', details: error.message });
    }
};

// ============================================
// GENERAR KARDEX
// ============================================
exports.generarKardex = async (req, res) => {
    try {
        const { producto_id } = req.params;
        const { almacen_id, fecha_inicio, fecha_fin } = req.query;

        if (!almacen_id) {
            return res.status(400).json({ error: 'El almacen_id es requerido' });
        }

        // Obtener información del producto
        const [producto] = await sequelize.query(
            'SELECT * FROM productos WHERE id = ?',
            { replacements: [producto_id], type: sequelize.QueryTypes.SELECT }
        );

        if (!producto) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        // Obtener movimientos (Kardex)
        const [kardex] = await sequelize.query(`
            CALL sp_kardex_producto(?, ?, ?, ?)
        `, {
            replacements: [
                producto_id,
                almacen_id,
                fecha_inicio || '2020-01-01',
                fecha_fin || new Date().toISOString().split('T')[0]
            ]
        });

        res.json({
            producto,
            kardex: kardex[0] || []
        });

    } catch (error) {
        console.error('Error al generar Kardex:', error);
        res.status(500).json({ error: 'Error al generar Kardex', details: error.message });
    }
};

// ============================================
// REGISTRAR AJUSTE DE INVENTARIO
// ============================================
exports.registrarAjuste = async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const {
            almacen_id,
            producto_id,
            tipo_ajuste,
            motivo,
            cantidad_ajuste,
            descripcion
        } = req.body;

        const usuario_id = req.usuario.id;

        // Obtener cantidad actual
        const [stockActual] = await sequelize.query(
            'SELECT cantidad_actual FROM stock_almacen WHERE producto_id = ? AND almacen_id = ?',
            { replacements: [producto_id, almacen_id], type: sequelize.QueryTypes.SELECT, transaction }
        );

        const cantidad_anterior = stockActual ? parseFloat(stockActual.cantidad_actual) : 0;
        const cantidad_nueva = tipo_ajuste === 'INCREMENTO'
            ? cantidad_anterior + parseFloat(cantidad_ajuste)
            : cantidad_anterior - parseFloat(cantidad_ajuste);

        // Validar que no quede negativo
        if (cantidad_nueva < 0) {
            await transaction.rollback();
            return res.status(400).json({
                error: 'El ajuste resultaría en stock negativo',
                cantidad_actual: cantidad_anterior,
                cantidad_ajuste: cantidad_ajuste
            });
        }

        // Generar código
        const codigo = await generarCodigo('AJU', 'ajustes_inventario');

        // Insertar ajuste
        const [result] = await sequelize.query(`
            INSERT INTO ajustes_inventario (
                codigo, fecha_ajuste, tipo_ajuste, motivo, almacen_id, producto_id,
                cantidad_anterior, cantidad_ajuste, cantidad_nueva,
                descripcion, usuario_registro_id, estado
            ) VALUES (?, NOW(), ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDIENTE')
        `, {
            replacements: [
                codigo, tipo_ajuste, motivo, almacen_id, producto_id,
                cantidad_anterior, cantidad_ajuste, cantidad_nueva,
                descripcion, usuario_id
            ],
            transaction
        });

        await transaction.commit();

        res.status(201).json({
            message: 'Ajuste registrado exitosamente. Pendiente de autorización.',
            ajuste: {
                id: result,
                codigo,
                tipo_ajuste,
                cantidad_anterior,
                cantidad_nueva,
                estado: 'PENDIENTE'
            }
        });

    } catch (error) {
        await transaction.rollback();
        console.error('Error al registrar ajuste:', error);
        res.status(500).json({ error: 'Error al registrar ajuste', details: error.message });
    }
};

// ============================================
// AUTORIZAR AJUSTE DE INVENTARIO
// ============================================
exports.autorizarAjuste = async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const { id } = req.params;
        const { comentario_autorizacion } = req.body;
        const usuario_id = req.usuario.id;

        // Obtener ajuste
        const [ajuste] = await sequelize.query(
            'SELECT * FROM ajustes_inventario WHERE id = ?',
            { replacements: [id], type: sequelize.QueryTypes.SELECT, transaction }
        );

        if (!ajuste) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Ajuste no encontrado' });
        }

        if (ajuste.estado !== 'PENDIENTE') {
            await transaction.rollback();
            return res.status(400).json({ error: 'El ajuste ya fue procesado' });
        }

        // Generar movimiento de almacén
        const tipo_movimiento = ajuste.tipo_ajuste === 'INCREMENTO'
            ? 'ENTRADA_AJUSTE'
            : 'SALIDA_AJUSTE';

        const codigoMov = await generarCodigo('MOV', 'movimientos_almacen');

        const [movResult] = await sequelize.query(`
            INSERT INTO movimientos_almacen (
                codigo, tipo_movimiento, fecha_movimiento, producto_id, almacen_id,
                cantidad, stock_anterior, stock_posterior, motivo, observaciones, usuario_id
            ) VALUES (?, ?, NOW(), ?, ?, ?, ?, ?, ?, ?, ?)
        `, {
            replacements: [
                codigoMov, tipo_movimiento, ajuste.producto_id, ajuste.almacen_id,
                ajuste.cantidad_ajuste, ajuste.cantidad_anterior, ajuste.cantidad_nueva,
                ajuste.motivo, comentario_autorizacion, usuario_id
            ],
            transaction
        });

        // Actualizar ajuste
        await sequelize.query(`
            UPDATE ajustes_inventario
            SET estado = 'AUTORIZADO',
                fecha_autorizacion = NOW(),
                usuario_autorizacion_id = ?,
                comentario_autorizacion = ?,
                movimiento_almacen_id = ?
            WHERE id = ?
        `, {
            replacements: [usuario_id, comentario_autorizacion, movResult, id],
            transaction
        });

        await transaction.commit();

        res.json({
            message: 'Ajuste autorizado y aplicado exitosamente',
            ajuste_id: id,
            movimiento_id: movResult
        });

    } catch (error) {
        await transaction.rollback();
        console.error('Error al autorizar ajuste:', error);
        res.status(500).json({ error: 'Error al autorizar ajuste', details: error.message });
    }
};

// ============================================
// OBTENER ALERTAS DE STOCK
// ============================================
exports.obtenerAlertas = async (req, res) => {
    try {
        const { nivel, solo_no_leidas } = req.query;

        let whereClause = 'WHERE resuelta = FALSE';
        const replacements = [];

        if (nivel) {
            whereClause += ' AND nivel_criticidad = ?';
            replacements.push(nivel);
        }

        if (solo_no_leidas === 'true') {
            whereClause += ' AND leida = FALSE';
        }

        const [alertas] = await sequelize.query(`
            SELECT * FROM v_alertas_activas ${whereClause}
        `, {
            replacements,
            type: sequelize.QueryTypes.SELECT
        });

        res.json({ alertas });

    } catch (error) {
        console.error('Error al obtener alertas:', error);
        res.status(500).json({ error: 'Error al obtener alertas', details: error.message });
    }
};

// ============================================
// MARCAR ALERTA COMO LEÍDA
// ============================================
exports.marcarAlertaLeida = async (req, res) => {
    try {
        const { id } = req.params;
        const usuario_id = req.usuario.id;

        await sequelize.query(`
            UPDATE alertas_stock
            SET leida = TRUE,
                fecha_lectura = NOW(),
                usuario_lectura_id = ?
            WHERE id = ?
        `, {
            replacements: [usuario_id, id]
        });

        res.json({ message: 'Alerta marcada como leída' });

    } catch (error) {
        console.error('Error al marcar alerta:', error);
        res.status(500).json({ error: 'Error al marcar alerta', details: error.message });
    }
};

// ============================================
// ANULAR MOVIMIENTO
// ============================================
exports.anularMovimiento = async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const { movimiento_id, motivo_anulacion } = req.body;
        const usuario_id = req.usuario.id;

        await sequelize.query(`
            UPDATE movimientos_almacen
            SET anulado = TRUE,
                fecha_anulacion = NOW(),
                usuario_anulacion_id = ?,
                motivo_anulacion = ?
            WHERE id = ?
        `, {
            replacements: [usuario_id, motivo_anulacion, movimiento_id],
            transaction
        });

        await transaction.commit();

        res.json({ message: 'Movimiento anulado exitosamente' });

    } catch (error) {
        await transaction.rollback();
        console.error('Error al anular movimiento:', error);
        res.status(500).json({ error: 'Error al anular movimiento', details: error.message });
    }
};

module.exports = exports;
