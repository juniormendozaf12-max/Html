// ============================================
// MODELO: COBRO DE VENTA
// ============================================

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CobroVenta = sequelize.define('CobroVenta', {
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
    venta_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'ventas',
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
    fecha_cobro: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    monto_cobrado: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: { args: [0.01], msg: 'El monto cobrado debe ser mayor a 0' }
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
    tableName: 'cobros_ventas',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [
        { fields: ['venta_id'] },
        { fields: ['fecha_cobro'] }
    ]
});

// Asociaciones
CobroVenta.associate = (models) => {
    // Pertenece a una venta
    CobroVenta.belongsTo(models.Venta, {
        foreignKey: 'venta_id',
        as: 'venta'
    });

    // Pertenece a un movimiento de tesorería
    CobroVenta.belongsTo(models.MovimientoTesoreria, {
        foreignKey: 'movimiento_tesoreria_id',
        as: 'movimientoTesoreria'
    });

    // Pertenece a un usuario
    CobroVenta.belongsTo(models.Usuario, {
        foreignKey: 'usuario_id',
        as: 'usuario'
    });
};

module.exports = CobroVenta;
