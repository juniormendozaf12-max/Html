// ============================================
// CONTROLADOR: TESORERÍA
// ============================================

const { sequelize } = require('../config/database');
const Caja = require('../models/Caja');
const SesionCaja = require('../models/SesionCaja');
const MovimientoTesoreria = require('../models/MovimientoTesoreria');
const Compra = require('../models/Compra');
const PagoProveedor = require('../models/PagoProveedor');
const CobroVenta = require('../models/CobroVenta');
const Venta = require('../models/Venta');
const { Op } = require('sequelize');

// ============================================
// FUNCIÓN AUXILIAR: Generar código único
// ============================================
const generarCodigo = async (prefijo, modelo) => {
    const ultimoRegistro = await modelo.findOne({
        where: {
            codigo: { [Op.like]: `${prefijo}%` }
        },
        order: [['id', 'DESC']]
    });

    if (ultimoRegistro) {
        const ultimoNumero = parseInt(ultimoRegistro.codigo.substring(prefijo.length));
        const nuevoNumero = ultimoNumero + 1;
        return `${prefijo}${String(nuevoNumero).padStart(8, '0')}`;
    }
    return `${prefijo}00000001`;
};

// ============================================
// APERTURA DE CAJA
// ============================================
exports.abrirCaja = async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const { caja_id, monto_apertura, observaciones } = req.body;
        const usuario_id = req.usuario.id; // Del middleware de autenticación
        const establecimiento_id = req.usuario.establecimiento_id;

        // Validar que la caja existe
        const caja = await Caja.findByPk(caja_id);
        if (!caja) {
            await transaction.rollback();
            return res.status(404).json({
                error: 'La caja especificada no existe'
            });
        }

        // Verificar que no haya una sesión abierta para esta caja
        const sesionAbierta = await SesionCaja.findOne({
            where: {
                caja_id,
                estado: 'ABIERTA'
            }
        });

        if (sesionAbierta) {
            await transaction.rollback();
            return res.status(400).json({
                error: 'Ya existe una sesión abierta para esta caja',
                sesion: sesionAbierta
            });
        }

        // Generar código de sesión
        const codigo = await generarCodigo('SES', SesionCaja);

        // Crear la sesión de caja
        const sesion = await SesionCaja.create({
            codigo,
            caja_id,
            usuario_id,
            establecimiento_id,
            fecha_apertura: new Date(),
            monto_apertura: parseFloat(monto_apertura) || 0.00,
            usuario_apertura_id: usuario_id,
            saldo_esperado: parseFloat(monto_apertura) || 0.00,
            observaciones,
            estado: 'ABIERTA'
        }, { transaction });

        await transaction.commit();

        // Cargar relaciones
        await sesion.reload({
            include: [
                { model: Caja, as: 'caja' },
                { model: Usuario, as: 'usuario' },
                { model: Usuario, as: 'usuarioApertura' }
            ]
        });

        res.status(201).json({
            message: 'Caja abierta exitosamente',
            sesion
        });

    } catch (error) {
        await transaction.rollback();
        console.error('Error al abrir caja:', error);
        res.status(500).json({
            error: 'Error al abrir la caja',
            details: error.message
        });
    }
};

// ============================================
// CIERRE DE CAJA
// ============================================
exports.cerrarCaja = async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const { sesion_id, saldo_real, observaciones } = req.body;
        const usuario_id = req.usuario.id;

        // Buscar la sesión
        const sesion = await SesionCaja.findByPk(sesion_id, { transaction });

        if (!sesion) {
            await transaction.rollback();
            return res.status(404).json({
                error: 'Sesión de caja no encontrada'
            });
        }

        if (sesion.estado !== 'ABIERTA') {
            await transaction.rollback();
            return res.status(400).json({
                error: 'La sesión ya está cerrada'
            });
        }

        // Actualizar sesión
        sesion.fecha_cierre = new Date();
        sesion.saldo_real = parseFloat(saldo_real);
        sesion.monto_cierre = parseFloat(saldo_real);
        sesion.usuario_cierre_id = usuario_id;
        sesion.diferencia = parseFloat(saldo_real) - parseFloat(sesion.saldo_esperado);
        sesion.estado = Math.abs(sesion.diferencia) < 0.01 ? 'CUADRADA' : 'DESCUADRADA';

        if (observaciones) {
            sesion.observaciones = (sesion.observaciones || '') + '\n' + observaciones;
        }

        await sesion.save({ transaction });
        await transaction.commit();

        // Cargar relaciones
        await sesion.reload({
            include: [
                { model: Caja, as: 'caja' },
                { model: Usuario, as: 'usuario' },
                { model: Usuario, as: 'usuarioCierre' }
            ]
        });

        res.json({
            message: 'Caja cerrada exitosamente',
            sesion,
            cuadrada: sesion.estado === 'CUADRADA',
            diferencia: sesion.diferencia
        });

    } catch (error) {
        await transaction.rollback();
        console.error('Error al cerrar caja:', error);
        res.status(500).json({
            error: 'Error al cerrar la caja',
            details: error.message
        });
    }
};

// ============================================
// REGISTRAR MOVIMIENTO (Ingreso/Egreso/Transferencia)
// ============================================
exports.registrarMovimiento = async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const {
            sesion_caja_id,
            tipo_movimiento,
            monto,
            medio_pago,
            referencia_pago,
            concepto,
            descripcion,
            documento_referencia,
            caja_destino_id
        } = req.body;

        const usuario_id = req.usuario.id;

        // Validar sesión
        const sesion = await SesionCaja.findByPk(sesion_caja_id, { transaction });
        if (!sesion || sesion.estado !== 'ABIERTA') {
            await transaction.rollback();
            return res.status(400).json({
                error: 'Sesión de caja no válida o cerrada'
            });
        }

        // Generar código
        const codigo = await generarCodigo('MOV', MovimientoTesoreria);

        // Crear movimiento
        const movimiento = await MovimientoTesoreria.create({
            codigo,
            sesion_caja_id,
            tipo_movimiento,
            fecha_movimiento: new Date(),
            monto: parseFloat(monto),
            medio_pago: medio_pago || 'EFECTIVO',
            referencia_pago,
            concepto,
            descripcion,
            documento_referencia,
            caja_destino_id,
            usuario_id,
            anulado: false
        }, { transaction });

        // Si es transferencia, crear movimiento de entrada en caja destino
        if (tipo_movimiento === 'TRANSFERENCIA_SALIDA' && caja_destino_id) {
            // Buscar sesión abierta de caja destino
            const sesionDestino = await SesionCaja.findOne({
                where: {
                    caja_id: caja_destino_id,
                    estado: 'ABIERTA'
                },
                transaction
            });

            if (sesionDestino) {
                const codigoEntrada = await generarCodigo('MOV', MovimientoTesoreria);
                await MovimientoTesoreria.create({
                    codigo: codigoEntrada,
                    sesion_caja_id: sesionDestino.id,
                    tipo_movimiento: 'TRANSFERENCIA_ENTRADA',
                    fecha_movimiento: new Date(),
                    monto: parseFloat(monto),
                    medio_pago: medio_pago || 'EFECTIVO',
                    referencia_pago,
                    concepto: `Transferencia desde ${sesion.caja.nombre}`,
                    descripcion,
                    movimiento_relacionado_id: movimiento.id,
                    usuario_id,
                    anulado: false
                }, { transaction });
            }
        }

        await transaction.commit();

        // Recargar sesión actualizada
        await sesion.reload();

        // Cargar relaciones del movimiento
        await movimiento.reload({
            include: [
                { model: SesionCaja, as: 'sesionCaja' },
                { model: Usuario, as: 'usuario' }
            ]
        });

        res.status(201).json({
            message: 'Movimiento registrado exitosamente',
            movimiento,
            saldo_actual: sesion.saldo_esperado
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
// COBRAR VENTA
// ============================================
exports.cobrarVenta = async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const {
            sesion_caja_id,
            venta_id,
            monto_cobrado,
            medio_pago,
            referencia_pago,
            observaciones
        } = req.body;

        const usuario_id = req.usuario.id;

        // Validar sesión
        const sesion = await SesionCaja.findByPk(sesion_caja_id, { transaction });
        if (!sesion || sesion.estado !== 'ABIERTA') {
            await transaction.rollback();
            return res.status(400).json({
                error: 'Sesión de caja no válida o cerrada'
            });
        }

        // Validar venta
        const venta = await Venta.findByPk(venta_id, { transaction });
        if (!venta) {
            await transaction.rollback();
            return res.status(404).json({
                error: 'Venta no encontrada'
            });
        }

        // Crear movimiento de tesorería
        const codigoMov = await generarCodigo('MOV', MovimientoTesoreria);
        const movimiento = await MovimientoTesoreria.create({
            codigo: codigoMov,
            sesion_caja_id,
            tipo_movimiento: venta.tipo_pago === 'CONTADO' ? 'VENTA_CONTADO' : 'COBRO_VENTA',
            fecha_movimiento: new Date(),
            monto: parseFloat(monto_cobrado),
            medio_pago: medio_pago || 'EFECTIVO',
            referencia_pago,
            venta_id,
            cliente_id: venta.cliente_id,
            concepto: `Cobro de ${venta.tipo_documento} ${venta.serie}-${venta.numero}`,
            descripcion: observaciones,
            usuario_id,
            anulado: false
        }, { transaction });

        // Crear registro de cobro
        const codigoCobro = await generarCodigo('COB', CobroVenta);
        const cobro = await CobroVenta.create({
            codigo: codigoCobro,
            venta_id,
            movimiento_tesoreria_id: movimiento.id,
            fecha_cobro: new Date(),
            monto_cobrado: parseFloat(monto_cobrado),
            medio_pago: medio_pago || 'EFECTIVO',
            referencia_pago,
            observaciones,
            usuario_id
        }, { transaction });

        await transaction.commit();

        res.status(201).json({
            message: 'Venta cobrada exitosamente',
            cobro,
            movimiento
        });

    } catch (error) {
        await transaction.rollback();
        console.error('Error al cobrar venta:', error);
        res.status(500).json({
            error: 'Error al cobrar la venta',
            details: error.message
        });
    }
};

// ============================================
// PAGAR A PROVEEDOR
// ============================================
exports.pagarProveedor = async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const {
            sesion_caja_id,
            compra_id,
            monto_pagado,
            medio_pago,
            referencia_pago,
            observaciones
        } = req.body;

        const usuario_id = req.usuario.id;

        // Validar sesión
        const sesion = await SesionCaja.findByPk(sesion_caja_id, { transaction });
        if (!sesion || sesion.estado !== 'ABIERTA') {
            await transaction.rollback();
            return res.status(400).json({
                error: 'Sesión de caja no válida o cerrada'
            });
        }

        // Validar compra
        const compra = await Compra.findByPk(compra_id, { transaction });
        if (!compra) {
            await transaction.rollback();
            return res.status(404).json({
                error: 'Compra no encontrada'
            });
        }

        // Validar que no se pague más del saldo pendiente
        if (parseFloat(monto_pagado) > parseFloat(compra.saldo_pendiente)) {
            await transaction.rollback();
            return res.status(400).json({
                error: 'El monto a pagar excede el saldo pendiente de la compra'
            });
        }

        // Crear movimiento de tesorería
        const codigoMov = await generarCodigo('MOV', MovimientoTesoreria);
        const movimiento = await MovimientoTesoreria.create({
            codigo: codigoMov,
            sesion_caja_id,
            tipo_movimiento: 'PAGO_PROVEEDOR',
            fecha_movimiento: new Date(),
            monto: parseFloat(monto_pagado),
            medio_pago: medio_pago || 'EFECTIVO',
            referencia_pago,
            compra_id,
            proveedor_id: compra.proveedor_id,
            concepto: `Pago de ${compra.tipo_documento} ${compra.serie}-${compra.numero}`,
            descripcion: observaciones,
            usuario_id,
            anulado: false
        }, { transaction });

        // Crear registro de pago
        const codigoPago = await generarCodigo('PAG', PagoProveedor);
        const pago = await PagoProveedor.create({
            codigo: codigoPago,
            compra_id,
            movimiento_tesoreria_id: movimiento.id,
            fecha_pago: new Date(),
            monto_pagado: parseFloat(monto_pagado),
            medio_pago: medio_pago || 'EFECTIVO',
            referencia_pago,
            observaciones,
            usuario_id
        }, { transaction });

        // Actualizar estado de compra
        const nuevoMontoPagado = parseFloat(compra.monto_pagado) + parseFloat(monto_pagado);
        const nuevoSaldoPendiente = parseFloat(compra.total) - nuevoMontoPagado;

        compra.monto_pagado = nuevoMontoPagado;
        compra.saldo_pendiente = nuevoSaldoPendiente;

        if (nuevoSaldoPendiente <= 0) {
            compra.estado_pago = 'PAGADO';
        } else if (nuevoMontoPagado > 0) {
            compra.estado_pago = 'PARCIAL';
        }

        await compra.save({ transaction });
        await transaction.commit();

        res.status(201).json({
            message: 'Pago registrado exitosamente',
            pago,
            movimiento,
            compra: {
                id: compra.id,
                codigo: compra.codigo,
                total: compra.total,
                monto_pagado: compra.monto_pagado,
                saldo_pendiente: compra.saldo_pendiente,
                estado_pago: compra.estado_pago
            }
        });

    } catch (error) {
        await transaction.rollback();
        console.error('Error al pagar proveedor:', error);
        res.status(500).json({
            error: 'Error al registrar el pago',
            details: error.message
        });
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

        const movimiento = await MovimientoTesoreria.findByPk(movimiento_id, { transaction });

        if (!movimiento) {
            await transaction.rollback();
            return res.status(404).json({
                error: 'Movimiento no encontrado'
            });
        }

        if (movimiento.anulado) {
            await transaction.rollback();
            return res.status(400).json({
                error: 'El movimiento ya está anulado'
            });
        }

        // Verificar que la sesión esté abierta
        const sesion = await SesionCaja.findByPk(movimiento.sesion_caja_id, { transaction });
        if (sesion.estado !== 'ABIERTA') {
            await transaction.rollback();
            return res.status(400).json({
                error: 'No se puede anular un movimiento de una sesión cerrada'
            });
        }

        movimiento.anulado = true;
        movimiento.fecha_anulacion = new Date();
        movimiento.usuario_anulacion_id = usuario_id;
        movimiento.motivo_anulacion = motivo_anulacion;

        await movimiento.save({ transaction });
        await transaction.commit();

        res.json({
            message: 'Movimiento anulado exitosamente',
            movimiento
        });

    } catch (error) {
        await transaction.rollback();
        console.error('Error al anular movimiento:', error);
        res.status(500).json({
            error: 'Error al anular el movimiento',
            details: error.message
        });
    }
};

// ============================================
// OBTENER SESIÓN ACTUAL
// ============================================
exports.obtenerSesionActual = async (req, res) => {
    try {
        const { caja_id } = req.params;

        const sesion = await SesionCaja.findOne({
            where: {
                caja_id,
                estado: 'ABIERTA'
            },
            include: [
                { model: Caja, as: 'caja' },
                { model: Usuario, as: 'usuario' },
                { model: Usuario, as: 'usuarioApertura' }
            ]
        });

        if (!sesion) {
            return res.status(404).json({
                error: 'No hay sesión abierta para esta caja'
            });
        }

        res.json({ sesion });

    } catch (error) {
        console.error('Error al obtener sesión actual:', error);
        res.status(500).json({
            error: 'Error al obtener la sesión',
            details: error.message
        });
    }
};

// ============================================
// OBTENER MOVIMIENTOS DE SESIÓN
// ============================================
exports.obtenerMovimientosSesion = async (req, res) => {
    try {
        const { sesion_id } = req.params;

        const movimientos = await MovimientoTesoreria.findAll({
            where: { sesion_caja_id: sesion_id },
            include: [
                { model: Usuario, as: 'usuario', attributes: ['id', 'nombres', 'apellidos'] },
                { model: Venta, as: 'venta', attributes: ['id', 'codigo', 'tipo_documento', 'serie', 'numero'] },
                { model: Compra, as: 'compra', attributes: ['id', 'codigo', 'tipo_documento', 'serie', 'numero'] },
                { model: Proveedor, as: 'proveedor', attributes: ['id', 'razon_social'] },
                { model: Cliente, as: 'cliente', attributes: ['id', 'nombres', 'apellidos'] }
            ],
            order: [['fecha_movimiento', 'DESC']]
        });

        res.json({ movimientos });

    } catch (error) {
        console.error('Error al obtener movimientos:', error);
        res.status(500).json({
            error: 'Error al obtener movimientos',
            details: error.message
        });
    }
};

// ============================================
// REPORTE DE CAJA DEL DÍA
// ============================================
exports.reporteCajaDia = async (req, res) => {
    try {
        const { fecha, establecimiento_id } = req.query;

        const whereClause = {
            establecimiento_id: establecimiento_id || req.usuario.establecimiento_id
        };

        if (fecha) {
            const fechaInicio = new Date(fecha);
            fechaInicio.setHours(0, 0, 0, 0);
            const fechaFin = new Date(fecha);
            fechaFin.setHours(23, 59, 59, 999);

            whereClause.fecha_apertura = {
                [Op.between]: [fechaInicio, fechaFin]
            };
        }

        const sesiones = await SesionCaja.findAll({
            where: whereClause,
            include: [
                { model: Caja, as: 'caja' },
                { model: Usuario, as: 'usuario' },
                {
                    model: MovimientoTesoreria,
                    as: 'movimientos',
                    where: { anulado: false },
                    required: false
                }
            ],
            order: [['fecha_apertura', 'DESC']]
        });

        res.json({ sesiones });

    } catch (error) {
        console.error('Error al generar reporte:', error);
        res.status(500).json({
            error: 'Error al generar el reporte',
            details: error.message
        });
    }
};

// ============================================
// LISTAR VENTAS PENDIENTES DE COBRO
// ============================================
exports.listarVentasPendientes = async (req, res) => {
    try {
        const { establecimiento_id } = req.query;

        const ventas = await Venta.findAll({
            where: {
                estado: 'PENDIENTE',
                tipo_pago: 'CREDITO',
                establecimiento_id: establecimiento_id || req.usuario.establecimiento_id
            },
            include: [
                { model: Cliente, as: 'cliente' }
            ],
            order: [['fecha_emision', 'DESC']]
        });

        res.json({ ventas });

    } catch (error) {
        console.error('Error al listar ventas pendientes:', error);
        res.status(500).json({
            error: 'Error al listar ventas',
            details: error.message
        });
    }
};

// ============================================
// LISTAR COMPRAS PENDIENTES DE PAGO
// ============================================
exports.listarComprasPendientes = async (req, res) => {
    try {
        const { establecimiento_id } = req.query;

        const compras = await Compra.findAll({
            where: {
                estado_pago: { [Op.in]: ['PENDIENTE', 'PARCIAL'] },
                establecimiento_id: establecimiento_id || req.usuario.establecimiento_id
            },
            include: [
                { model: Proveedor, as: 'proveedor' }
            ],
            order: [['fecha_vencimiento', 'ASC']]
        });

        res.json({ compras });

    } catch (error) {
        console.error('Error al listar compras pendientes:', error);
        res.status(500).json({
            error: 'Error al listar compras',
            details: error.message
        });
    }
};

module.exports = exports;
