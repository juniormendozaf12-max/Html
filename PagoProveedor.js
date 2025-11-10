// ============================================
// MODELO: PAGO A PROVEEDOR
// ============================================

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PagoProveedor = sequelize.define('PagoProveedor', {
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
    compra_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'compras',
            key: 'id'
        }
    },
    movimiento_tesoreria_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'movimientos_tesoreria',
            key: 'id'
        }
    },
    fecha_pago: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    monto_pagado: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: { args: [0.01], msg: 'El monto pagado debe ser mayor a 0' }
        }
    },
    medio_pago: {
        type: DataTypes.ENUM('EFECTIVO', 'TARJETA', 'TRANSFERENCIA', 'YAPE', 'PLIN', 'CHEQUE'),
        defaultValue: 'EFECTIVO'
    },
    referencia_pago: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    observaciones: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    usuario_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'usuarios',
            key: 'id'
        }
    }
}, {
    tableName: 'pagos_proveedores',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [
        { fields: ['compra_id'] },
        { fields: ['fecha_pago'] }
    ]
});

// Asociaciones
PagoProveedor.associate = (models) => {
    // Pertenece a una compra
    PagoProveedor.belongsTo(models.Compra, {
        foreignKey: 'compra_id',
        as: 'compra'
    });

    // Pertenece a un movimiento de tesorería
    PagoProveedor.belongsTo(models.MovimientoTesoreria, {
        foreignKey: 'movimiento_tesoreria_id',
        as: 'movimientoTesoreria'
    });

    // Pertenece a un usuario
    PagoProveedor.belongsTo(models.Usuario, {
        foreignKey: 'usuario_id',
        as: 'usuario'
    });
};

module.exports = PagoProveedor;
