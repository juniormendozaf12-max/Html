// ============================================
// MODELO: SESIÓN DE CAJA
// ============================================

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SesionCaja = sequelize.define('SesionCaja', {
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
    caja_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'cajas',
            key: 'id'
        }
    },
    usuario_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'usuarios',
            key: 'id'
        }
    },
    establecimiento_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'establecimientos',
            key: 'id'
        }
    },

    // APERTURA
    fecha_apertura: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    monto_apertura: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.00,
        validate: {
            min: { args: [0], msg: 'El monto de apertura no puede ser negativo' }
        }
    },
    usuario_apertura_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'usuarios',
            key: 'id'
        }
    },

    // CIERRE
    fecha_cierre: {
        type: DataTypes.DATE,
        allowNull: true
    },
    monto_cierre: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    usuario_cierre_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'usuarios',
            key: 'id'
        }
    },

    // TOTALES
    total_ingresos: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },
    total_egresos: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },
    total_transferencias_entrada: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },
    total_transferencias_salida: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },
    total_cobros: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },
    total_pagos: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },
    total_ventas: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },

    // SALDOS
    saldo_esperado: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },
    saldo_real: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    diferencia: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },

    estado: {
        type: DataTypes.ENUM('ABIERTA', 'CERRADA', 'CUADRADA', 'DESCUADRADA'),
        defaultValue: 'ABIERTA'
    },
    observaciones: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'sesiones_caja',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
        { fields: ['caja_id'] },
        { fields: ['fecha_apertura'] },
        { fields: ['estado'] }
    ],
    hooks: {
        // Hook para calcular saldo esperado antes de guardar
        beforeSave: (sesion) => {
            if (sesion.changed('monto_apertura') ||
                sesion.changed('total_ingresos') ||
                sesion.changed('total_egresos') ||
                sesion.changed('total_transferencias_entrada') ||
                sesion.changed('total_transferencias_salida') ||
                sesion.changed('total_cobros') ||
                sesion.changed('total_pagos') ||
                sesion.changed('total_ventas')) {

                sesion.saldo_esperado = parseFloat(sesion.monto_apertura) +
                    parseFloat(sesion.total_ingresos) -
                    parseFloat(sesion.total_egresos) +
                    parseFloat(sesion.total_transferencias_entrada) -
                    parseFloat(sesion.total_transferencias_salida) +
                    parseFloat(sesion.total_cobros) -
                    parseFloat(sesion.total_pagos) +
                    parseFloat(sesion.total_ventas);
            }

            // Calcular diferencia si hay saldo real
            if (sesion.saldo_real !== null) {
                sesion.diferencia = parseFloat(sesion.saldo_real) - parseFloat(sesion.saldo_esperado);

                // Actualizar estado según diferencia
                if (Math.abs(sesion.diferencia) < 0.01) {
                    sesion.estado = 'CUADRADA';
                } else {
                    sesion.estado = 'DESCUADRADA';
                }
            }
        }
    }
});

// Asociaciones
SesionCaja.associate = (models) => {
    // Pertenece a una caja
    SesionCaja.belongsTo(models.Caja, {
        foreignKey: 'caja_id',
        as: 'caja'
    });

    // Pertenece a un usuario responsable
    SesionCaja.belongsTo(models.Usuario, {
        foreignKey: 'usuario_id',
        as: 'usuario'
    });

    // Usuario que aperturó
    SesionCaja.belongsTo(models.Usuario, {
        foreignKey: 'usuario_apertura_id',
        as: 'usuarioApertura'
    });

    // Usuario que cerró
    SesionCaja.belongsTo(models.Usuario, {
        foreignKey: 'usuario_cierre_id',
        as: 'usuarioCierre'
    });

    // Pertenece a un establecimiento
    SesionCaja.belongsTo(models.Establecimiento, {
        foreignKey: 'establecimiento_id',
        as: 'establecimiento'
    });

    // Tiene muchos movimientos
    SesionCaja.hasMany(models.MovimientoTesoreria, {
        foreignKey: 'sesion_caja_id',
        as: 'movimientos'
    });
};

module.exports = SesionCaja;
