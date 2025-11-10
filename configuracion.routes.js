// ============================================
// RUTAS: CONFIGURACIÓN DEL SISTEMA
// ============================================

const express = require('express');
const router = express.Router();
const { body, query, param } = require('express-validator');
const configuracionController = require('../controllers/configuracionController');
const { autenticar, autorizarRoles } = require('../middleware/auth');
const { validarCampos } = require('../middleware/validarCampos');
const multer = require('multer');
const path = require('path');

// Configuración de multer para subida de archivos
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/logos/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'logo-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|gif|svg/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Solo se permiten imágenes (jpeg, jpg, png, gif, svg)'));
    }
});

// ============================================
// CONFIGURACIÓN DEL SISTEMA
// ============================================

// Obtener configuración del sistema
router.get(
    '/sistema',
    autenticar,
    configuracionController.obtenerConfiguracionSistema
);

// Actualizar configuración del sistema
router.put(
    '/sistema',
    autenticar,
    autorizarRoles('ADMIN'),
    [
        body('nombre_comercial').notEmpty().withMessage('Nombre comercial es requerido'),
        body('razon_social').notEmpty().withMessage('Razón social es requerida'),
        body('ruc').isLength({ min: 11, max: 11 }).withMessage('RUC debe tener 11 dígitos'),
        body('direccion').notEmpty().withMessage('Dirección es requerida'),
        validarCampos
    ],
    configuracionController.actualizarConfiguracionSistema
);

// Actualizar clave maestra
router.put(
    '/sistema/clave-maestra',
    autenticar,
    autorizarRoles('ADMIN'),
    [
        body('clave_actual').notEmpty().withMessage('Clave actual es requerida'),
        body('clave_nueva').isLength({ min: 8 }).withMessage('La clave debe tener al menos 8 caracteres'),
        validarCampos
    ],
    configuracionController.actualizarClaveMaestra
);

// Subir logo
router.post(
    '/sistema/logo',
    autenticar,
    autorizarRoles('ADMIN'),
    upload.single('logo'),
    configuracionController.subirLogo
);

// ============================================
// CONFIGURACIÓN DE CORREO
// ============================================

// Obtener configuraciones de correo
router.get(
    '/correo',
    autenticar,
    autorizarRoles('ADMIN', 'GERENTE'),
    configuracionController.obtenerConfiguracionCorreo
);

// Crear configuración de correo
router.post(
    '/correo',
    autenticar,
    autorizarRoles('ADMIN'),
    [
        body('nombre').notEmpty().withMessage('Nombre es requerido'),
        body('smtp_host').notEmpty().withMessage('Host SMTP es requerido'),
        body('smtp_port').isInt().withMessage('Puerto SMTP debe ser un número'),
        body('smtp_user').isEmail().withMessage('Usuario debe ser un email válido'),
        body('smtp_password').notEmpty().withMessage('Contraseña es requerida'),
        validarCampos
    ],
    configuracionController.crearConfiguracionCorreo
);

// Verificar configuración de correo
router.post(
    '/correo/:id/verificar',
    autenticar,
    autorizarRoles('ADMIN'),
    [
        param('id').isInt().withMessage('ID inválido'),
        validarCampos
    ],
    configuracionController.verificarCorreo
);

// ============================================
// CONFIGURACIÓN DE IMPRESORA
// ============================================

// Obtener impresoras
router.get(
    '/impresoras',
    autenticar,
    configuracionController.obtenerImpresoras
);

// Crear impresora
router.post(
    '/impresoras',
    autenticar,
    autorizarRoles('ADMIN', 'SUPERVISOR'),
    [
        body('nombre').notEmpty().withMessage('Nombre es requerido'),
        body('tipo').isIn(['TERMICA', 'LASER', 'MATRICIAL']).withMessage('Tipo de impresora inválido'),
        body('metodo_conexion').isIn(['USB', 'NETWORK', 'BLUETOOTH', 'SERIAL']).withMessage('Método de conexión inválido'),
        validarCampos
    ],
    configuracionController.crearImpresora
);

// Probar impresora
router.post(
    '/impresoras/:id/probar',
    autenticar,
    [
        param('id').isInt().withMessage('ID inválido'),
        validarCampos
    ],
    configuracionController.probarImpresora
);

// ============================================
// GRUPOS Y PERMISOS
// ============================================

// Obtener grupos de usuarios
router.get(
    '/grupos',
    autenticar,
    autorizarRoles('ADMIN', 'GERENTE'),
    configuracionController.obtenerGrupos
);

// Obtener permisos de un grupo
router.get(
    '/grupos/:grupo_id/permisos',
    autenticar,
    autorizarRoles('ADMIN'),
    [
        param('grupo_id').isInt().withMessage('ID de grupo inválido'),
        validarCampos
    ],
    configuracionController.obtenerPermisosGrupo
);

// Actualizar permisos de un grupo
router.put(
    '/grupos/:grupo_id/permisos',
    autenticar,
    autorizarRoles('ADMIN'),
    [
        param('grupo_id').isInt().withMessage('ID de grupo inválido'),
        body('permisos').isArray().withMessage('Permisos debe ser un array'),
        validarCampos
    ],
    configuracionController.actualizarPermisosGrupo
);

// Obtener permisos de un usuario
router.get(
    '/usuarios/:usuario_id/permisos',
    autenticar,
    [
        param('usuario_id').isInt().withMessage('ID de usuario inválido'),
        validarCampos
    ],
    configuracionController.obtenerPermisosUsuario
);

// ============================================
// CONFIGURACIÓN DE WHATSAPP
// ============================================

// Obtener configuración de WhatsApp
router.get(
    '/whatsapp',
    autenticar,
    autorizarRoles('ADMIN', 'GERENTE'),
    configuracionController.obtenerConfiguracionWhatsApp
);

// Crear configuración de WhatsApp
router.post(
    '/whatsapp',
    autenticar,
    autorizarRoles('ADMIN'),
    [
        body('api_provider').isIn(['TWILIO', 'WHATSAPP_BUSINESS_API', 'ULTRAMSG', 'WAPI', 'OTRO'])
            .withMessage('Proveedor de API inválido'),
        body('api_key').notEmpty().withMessage('API Key es requerida'),
        body('numero_whatsapp').notEmpty().withMessage('Número de WhatsApp es requerido'),
        validarCampos
    ],
    configuracionController.crearConfiguracionWhatsApp
);

// Verificar configuración de WhatsApp
router.post(
    '/whatsapp/:id/verificar',
    autenticar,
    autorizarRoles('ADMIN'),
    [
        param('id').isInt().withMessage('ID inválido'),
        validarCampos
    ],
    configuracionController.verificarWhatsApp
);

// Obtener estadísticas de WhatsApp
router.get(
    '/whatsapp/estadisticas',
    autenticar,
    autorizarRoles('ADMIN', 'GERENTE'),
    [
        query('dias').optional().isInt({ min: 1, max: 365 }).withMessage('Días debe ser entre 1 y 365'),
        validarCampos
    ],
    configuracionController.obtenerEstadisticasWhatsApp
);

// ============================================
// SINCRONIZACIÓN OFFLINE
// ============================================

// Agregar operación a la cola
router.post(
    '/sincronizacion/cola',
    autenticar,
    [
        body('tipo_operacion').isIn(['INSERT', 'UPDATE', 'DELETE']).withMessage('Tipo de operación inválido'),
        body('tabla').notEmpty().withMessage('Tabla es requerida'),
        body('datos').isObject().withMessage('Datos debe ser un objeto'),
        body('dispositivo_id').notEmpty().withMessage('ID de dispositivo es requerido'),
        validarCampos
    ],
    configuracionController.agregarOperacionCola
);

// Procesar cola de sincronización
router.get(
    '/sincronizacion/procesar',
    autenticar,
    [
        query('dispositivo_id').notEmpty().withMessage('ID de dispositivo es requerido'),
        query('limite').optional().isInt({ min: 1, max: 500 }).withMessage('Límite debe ser entre 1 y 500'),
        validarCampos
    ],
    configuracionController.procesarColaSincronizacion
);

// Marcar operación como completada
router.put(
    '/sincronizacion/cola/:uuid/completado',
    autenticar,
    [
        param('uuid').isUUID().withMessage('UUID inválido'),
        validarCampos
    ],
    configuracionController.marcarOperacionCompletada
);

// Obtener estado de sincronización
router.get(
    '/sincronizacion/estado',
    autenticar,
    [
        query('dispositivo_id').notEmpty().withMessage('ID de dispositivo es requerido'),
        validarCampos
    ],
    configuracionController.obtenerEstadoSincronizacion
);

// ============================================
// MÓDULOS DEL SISTEMA
// ============================================

// Obtener módulos
router.get(
    '/modulos',
    autenticar,
    configuracionController.obtenerModulos
);

// Habilitar/deshabilitar módulo
router.put(
    '/modulos/:modulo/toggle',
    autenticar,
    autorizarRoles('ADMIN'),
    [
        param('modulo').notEmpty().withMessage('Módulo es requerido'),
        body('habilitado').isBoolean().withMessage('Habilitado debe ser un booleano'),
        validarCampos
    ],
    configuracionController.toggleModulo
);

// ============================================
// WEBHOOK DE WHATSAPP
// ============================================

const whatsappService = require('../services/whatsappService');

// Webhook para Twilio
router.post('/webhook/whatsapp/twilio', async (req, res) => {
    try {
        await whatsappService.procesarWebhook('TWILIO', req.body);
        res.sendStatus(200);
    } catch (error) {
        console.error('Error en webhook de Twilio:', error);
        res.sendStatus(500);
    }
});

// Webhook para WhatsApp Business API
router.post('/webhook/whatsapp/business', async (req, res) => {
    try {
        // Verificación de webhook (GET)
        if (req.method === 'GET') {
            const mode = req.query['hub.mode'];
            const token = req.query['hub.verify_token'];
            const challenge = req.query['hub.challenge'];

            if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
                res.status(200).send(challenge);
            } else {
                res.sendStatus(403);
            }
            return;
        }

        // Procesar webhook (POST)
        await whatsappService.procesarWebhook('WHATSAPP_BUSINESS_API', req.body);
        res.sendStatus(200);
    } catch (error) {
        console.error('Error en webhook de WhatsApp Business:', error);
        res.sendStatus(500);
    }
});

module.exports = router;
