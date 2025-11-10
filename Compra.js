// ============================================
// MODELO: COMPRA
// ============================================

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Compra = sequelize.define('Compra', {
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
    tipo_documento: {
        type: DataTypes.ENUM('FACTURA', 'BOLETA', 'NOTA_DEBITO', 'NOTA_CREDITO'),
        allowNull: false
    },
    serie: {
        type: DataTypes.STRING(4),
        allowNull: false
    },
    numero: {
        type: DataTypes.STRING(8),
        allowNull: false
    },
    fecha_emision: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    fecha_vencimiento: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },

    proveedor_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'proveedores',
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
    usuario_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'usuarios',
            key: 'id'
        }
    },

    subtotal: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.00
    },
    igv: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },
    total: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },

    estado_pago: {
        type: DataTypes.ENUM('PENDIENTE', 'PARCIAL', 'PAGADO', 'ANULADO'),
        defaultValue: 'PENDIENTE'
    },
    monto_pagado: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },
    saldo_pendiente: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },

    observaciones: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'compras',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
        {
            unique: true,
            fields: ['tipo_documento', 'serie', 'numero'],
            name: 'uk_documento'
        },
        { fields: ['proveedor_id'] },
        { fields: ['fecha_emision'] },
        { fields: ['estado_pago'] }
    ],
    hooks: {
        beforeSave: (compra) => {
            // Calcular saldo pendiente
            if (compra.changed('total') || compra.changed('monto_pagado')) {
                compra.saldo_pendiente = parseFloat(compra.total) - parseFloat(compra.monto_pagado || 0);
            }
        }
    }
});

// Asociaciones
Compra.associate = (models) => {
    // Pertenece a un proveedor
    Compra.belongsTo(models.Proveedor, {
        foreignKey: 'proveedor_id',
        as: 'proveedor'
    });

    // Pertenece a un establecimiento
    Compra.belongsTo(models.Establecimiento, {
        foreignKey: 'establecimiento_id',
        as: 'establecimiento'
    });

    // Pertenece a un usuario
    Compra.belongsTo(models.Usuario, {
        foreignKey: 'usuario_id',
        as: 'usuario'
    });

    // Tiene muchos pagos
    Compra.hasMany(models.PagoProveedor, {
        foreignKey: 'compra_id',
        as: 'pagos'
    });
};

module.exports = Compra;
