// ============================================
// MODELO: MOVIMIENTO DE TESORERÍA
// ============================================

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const MovimientoTesoreria = sequelize.define('MovimientoTesoreria', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    codigo: {
        type: DataTypes.STRING(15),
        unique: true,
        allowNull: false
    },
    sesion_caja_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'sesiones_caja',
            key: 'id'
        }
    },
    tipo_movimiento: {
        type: DataTypes.ENUM(
            'INGRESO',
            'EGRESO',
            'TRANSFERENCIA_SALIDA',
            'TRANSFERENCIA_ENTRADA',
            'COBRO_VENTA',
            'PAGO_PROVEEDOR',
            'VENTA_CONTADO'
        ),
        allowNull: false
    },
    fecha_movimiento: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    monto: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: { args: [0.01], msg: 'El monto debe ser mayor a 0' }
        }
    },

    // MEDIO DE PAGO
    medio_pago: {
        type: DataTypes.ENUM('EFECTIVO', 'TARJETA', 'TRANSFERENCIA', 'YAPE', 'PLIN', 'CHEQUE'),
        defaultValue: 'EFECTIVO'
    },
    referencia_pago: {
        type: DataTypes.STRING(100),
        allowNull: true
    },

    // RELACIONES
    venta_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'ventas',
            key: 'id'
        }
    },
    compra_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'compras',
            key: 'id'
        }
    },
    proveedor_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'proveedores',
            key: 'id'
        }
    },
    cliente_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'clientes',
            key: 'id'
        }
    },
    movimiento_relacionado_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'movimientos_tesoreria',
            key: 'id'
        }
    },
    caja_destino_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'cajas',
            key: 'id'
        }
    },

    concepto: {
        type: DataTypes.STRING(500),
        allowNull: false,
        validate: {
            notEmpty: { msg: 'El concepto es requerido' }
        }
    },
    descripcion: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    documento_referencia: {
        type: DataTypes.STRING(50),
        allowNull: true
    },

    usuario_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'usuarios',
            key: 'id'
        }
    },

    // ANULACIÓN
    anulado: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    fecha_anulacion: {
        type: DataTypes.DATE,
        allowNull: true
    },
    usuario_anulacion_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'usuarios',
            key: 'id'
        }
    },
    motivo_anulacion: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'movimientos_tesoreria',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
        { fields: ['sesion_caja_id'] },
        { fields: ['tipo_movimiento'] },
        { fields: ['fecha_movimiento'] },
        { fields: ['venta_id'] },
        { fields: ['anulado'] }
    ]
});

// Asociaciones
MovimientoTesoreria.associate = (models) => {
    // Pertenece a una sesión de caja
    MovimientoTesoreria.belongsTo(models.SesionCaja, {
        foreignKey: 'sesion_caja_id',
        as: 'sesionCaja'
    });

    // Pertenece a un usuario
    MovimientoTesoreria.belongsTo(models.Usuario, {
        foreignKey: 'usuario_id',
        as: 'usuario'
    });

    // Usuario que anuló
    MovimientoTesoreria.belongsTo(models.Usuario, {
        foreignKey: 'usuario_anulacion_id',
        as: 'usuarioAnulacion'
    });

    // Relaciones opcionales
    MovimientoTesoreria.belongsTo(models.Venta, {
        foreignKey: 'venta_id',
        as: 'venta'
    });

    MovimientoTesoreria.belongsTo(models.Compra, {
        foreignKey: 'compra_id',
        as: 'compra'
    });

    MovimientoTesoreria.belongsTo(models.Proveedor, {
        foreignKey: 'proveedor_id',
        as: 'proveedor'
    });

    MovimientoTesoreria.belongsTo(models.Cliente, {
        foreignKey: 'cliente_id',
        as: 'cliente'
    });

    MovimientoTesoreria.belongsTo(models.MovimientoTesoreria, {
        foreignKey: 'movimiento_relacionado_id',
        as: 'movimientoRelacionado'
    });

    MovimientoTesoreria.belongsTo(models.Caja, {
        foreignKey: 'caja_destino_id',
        as: 'cajaDestino'
    });
};

module.exports = MovimientoTesoreria;
