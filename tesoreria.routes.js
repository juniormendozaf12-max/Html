// ============================================
// RUTAS: TESORERÍA Y CAJA
// ============================================

const express = require('express');
const router = express.Router();
const tesoreriaController = require('../controllers/tesoreriaController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validation');
const { body, param, query } = require('express-validator');

// Todas las rutas requieren autenticación
router.use(authenticate);

// ============================================
// VALIDACIONES
// ============================================

const validarAperturaCaja = [
    body('caja_id').isInt().withMessage('ID de caja inválido'),
    body('monto_apertura').isDecimal().withMessage('Monto de apertura debe ser numérico'),
    validateRequest
];

const validarCierreCaja = [
    body('sesion_id').isInt().withMessage('ID de sesión inválido'),
    body('saldo_real').isDecimal().withMessage('Saldo real debe ser numérico'),
    validateRequest
];

const validarMovimiento = [
    body('sesion_caja_id').isInt().withMessage('ID de sesión inválido'),
    body('tipo_movimiento').isIn([
        'INGRESO',
        'EGRESO',
        'TRANSFERENCIA_SALIDA',
        'TRANSFERENCIA_ENTRADA',
        'COBRO_VENTA',
        'PAGO_PROVEEDOR',
        'VENTA_CONTADO'
    ]).withMessage('Tipo de movimiento inválido'),
    body('monto').isDecimal({ min: 0.01 }).withMessage('Monto debe ser mayor a 0'),
    body('concepto').notEmpty().withMessage('El concepto es requerido'),
    validateRequest
];

const validarCobroVenta = [
    body('sesion_caja_id').isInt().withMessage('ID de sesión inválido'),
    body('venta_id').isInt().withMessage('ID de venta inválido'),
    body('monto_cobrado').isDecimal({ min: 0.01 }).withMessage('Monto debe ser mayor a 0'),
    validateRequest
];

const validarPagoProveedor = [
    body('sesion_caja_id').isInt().withMessage('ID de sesión inválido'),
    body('compra_id').isInt().withMessage('ID de compra inválido'),
    body('monto_pagado').isDecimal({ min: 0.01 }).withMessage('Monto debe ser mayor a 0'),
    validateRequest
];

const validarAnulacion = [
    body('movimiento_id').isInt().withMessage('ID de movimiento inválido'),
    body('motivo_anulacion').notEmpty().withMessage('El motivo de anulación es requerido'),
    validateRequest
];

// ============================================
// RUTAS DE APERTURA Y CIERRE DE CAJA
// ============================================

/**
 * @route   POST /api/tesoreria/caja/abrir
 * @desc    Abrir sesión de caja
 * @access  Cajero, Admin
 */
router.post('/caja/abrir',
    authorize(['CAJERO', 'ADMIN']),
    validarAperturaCaja,
    tesoreriaController.abrirCaja
);

/**
 * @route   POST /api/tesoreria/caja/cerrar
 * @desc    Cerrar sesión de caja
 * @access  Cajero, Admin
 */
router.post('/caja/cerrar',
    authorize(['CAJERO', 'ADMIN']),
    validarCierreCaja,
    tesoreriaController.cerrarCaja
);

/**
 * @route   GET /api/tesoreria/caja/:caja_id/sesion-actual
 * @desc    Obtener sesión actual de una caja
 * @access  Cajero, Admin
 */
router.get('/caja/:caja_id/sesion-actual',
    authorize(['CAJERO', 'ADMIN', 'VENDEDOR']),
    tesoreriaController.obtenerSesionActual
);

// ============================================
// RUTAS DE MOVIMIENTOS
// ============================================

/**
 * @route   POST /api/tesoreria/movimiento
 * @desc    Registrar movimiento (ingreso/egreso/transferencia)
 * @access  Cajero, Admin
 */
router.post('/movimiento',
    authorize(['CAJERO', 'ADMIN']),
    validarMovimiento,
    tesoreriaController.registrarMovimiento
);

/**
 * @route   GET /api/tesoreria/sesion/:sesion_id/movimientos
 * @desc    Listar movimientos de una sesión
 * @access  Cajero, Admin
 */
router.get('/sesion/:sesion_id/movimientos',
    authorize(['CAJERO', 'ADMIN', 'VENDEDOR']),
    tesoreriaController.obtenerMovimientosSesion
);

/**
 * @route   PUT /api/tesoreria/movimiento/anular
 * @desc    Anular un movimiento
 * @access  Admin
 */
router.put('/movimiento/anular',
    authorize(['ADMIN']),
    validarAnulacion,
    tesoreriaController.anularMovimiento
);

// ============================================
// RUTAS DE COBROS Y PAGOS
// ============================================

/**
 * @route   POST /api/tesoreria/cobrar-venta
 * @desc    Cobrar una venta
 * @access  Cajero, Admin
 */
router.post('/cobrar-venta',
    authorize(['CAJERO', 'ADMIN', 'VENDEDOR']),
    validarCobroVenta,
    tesoreriaController.cobrarVenta
);

/**
 * @route   POST /api/tesoreria/pagar-proveedor
 * @desc    Pagar a proveedor
 * @access  Cajero, Admin
 */
router.post('/pagar-proveedor',
    authorize(['CAJERO', 'ADMIN']),
    validarPagoProveedor,
    tesoreriaController.pagarProveedor
);

/**
 * @route   GET /api/tesoreria/ventas-pendientes
 * @desc    Listar ventas pendientes de cobro
 * @access  Cajero, Admin, Vendedor
 */
router.get('/ventas-pendientes',
    authorize(['CAJERO', 'ADMIN', 'VENDEDOR']),
    tesoreriaController.listarVentasPendientes
);

/**
 * @route   GET /api/tesoreria/compras-pendientes
 * @desc    Listar compras pendientes de pago
 * @access  Cajero, Admin
 */
router.get('/compras-pendientes',
    authorize(['CAJERO', 'ADMIN']),
    tesoreriaController.listarComprasPendientes
);

// ============================================
// RUTAS DE REPORTES
// ============================================

/**
 * @route   GET /api/tesoreria/reporte-dia
 * @desc    Reporte de caja del día
 * @access  Cajero, Admin
 */
router.get('/reporte-dia',
    authorize(['CAJERO', 'ADMIN']),
    tesoreriaController.reporteCajaDia
);

module.exports = router;
