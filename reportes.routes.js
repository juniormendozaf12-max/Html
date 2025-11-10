// ============================================
// RUTAS: REPORTES GENERALES
// ============================================

const express = require('express');
const router = express.Router();
const reportesController = require('../controllers/reportesController');
const { body, query, param } = require('express-validator');
const { validarCampos } = require('../middlewares/validarCampos');
const { proteger, autorizarRoles } = require('../middlewares/auth');

// Aplicar autenticación a todas las rutas
router.use(proteger);

// ============================================
// RESUMEN EJECUTIVO
// ============================================
router.get(
    '/resumen-ejecutivo',
    [
        query('fecha_inicio').isISO8601().withMessage('Fecha de inicio inválida'),
        query('fecha_fin').isISO8601().withMessage('Fecha de fin inválida'),
        validarCampos
    ],
    reportesController.resumenEjecutivo
);

// ============================================
// REPORTE DE VENTAS
// ============================================
router.get(
    '/ventas',
    [
        query('fecha_inicio').isISO8601().withMessage('Fecha de inicio inválida'),
        query('fecha_fin').isISO8601().withMessage('Fecha de fin inválida'),
        query('formato').optional().isIn(['json', 'pdf', 'excel']).withMessage('Formato inválido'),
        query('tipo_agrupacion').optional().isIn(['diario', 'semanal', 'mensual']),
        validarCampos
    ],
    reportesController.reporteVentas
);

// ============================================
// REPORTE DE PRODUCTOS
// ============================================
router.get(
    '/productos',
    [
        query('fecha_inicio').isISO8601().withMessage('Fecha de inicio inválida'),
        query('fecha_fin').isISO8601().withMessage('Fecha de fin inválida'),
        query('formato').optional().isIn(['json', 'pdf', 'excel']).withMessage('Formato inválido'),
        query('limite').optional().isInt({ min: 1, max: 100 }),
        validarCampos
    ],
    reportesController.reporteProductos
);

// ============================================
// REPORTE DE MARGEN DE CONTRIBUCIÓN
// ============================================
router.get(
    '/margen-contribucion',
    [
        query('formato').optional().isIn(['json', 'pdf', 'excel']).withMessage('Formato inválido'),
        validarCampos
    ],
    reportesController.reporteMargenContribucion
);

// ============================================
// REPORTE DE COMISIONES (Solo Admin)
// ============================================
router.get(
    '/comisiones',
    autorizarRoles('ADMIN', 'GERENTE'),
    [
        query('periodo').matches(/^\d{4}-\d{2}$/).withMessage('Formato de periodo inválido (YYYY-MM)'),
        query('formato').optional().isIn(['json', 'pdf', 'excel']).withMessage('Formato inválido'),
        validarCampos
    ],
    reportesController.reporteComisiones
);

// ============================================
// ESTADO DE CUENTA DE CLIENTE
// ============================================
router.get(
    '/estado-cuenta/:cliente_id',
    [
        param('cliente_id').isInt().withMessage('ID de cliente inválido'),
        query('formato').optional().isIn(['json', 'pdf', 'excel']).withMessage('Formato inválido'),
        validarCampos
    ],
    reportesController.estadoCuentaCliente
);

// ============================================
// ENVIAR REPORTE POR EMAIL
// ============================================
router.post(
    '/enviar-email',
    autorizarRoles('ADMIN', 'GERENTE'),
    [
        body('tipo_reporte').isIn(['ventas', 'productos', 'comisiones', 'margen', 'estado_cuenta'])
            .withMessage('Tipo de reporte inválido'),
        body('destinatarios').isArray().withMessage('Destinatarios debe ser un array'),
        body('destinatarios.*').isEmail().withMessage('Email inválido en destinatarios'),
        body('formato').isIn(['pdf', 'excel']).withMessage('Formato inválido'),
        validarCampos
    ],
    reportesController.enviarReportePorEmail
);

// ============================================
// HISTORIAL DE REPORTES
// ============================================
router.get(
    '/historial',
    [
        query('tipo_reporte').optional().isString(),
        query('fecha_inicio').optional().isISO8601(),
        query('fecha_fin').optional().isISO8601(),
        query('limite').optional().isInt({ min: 1, max: 100 }),
        validarCampos
    ],
    reportesController.obtenerHistorialReportes
);

module.exports = router;
