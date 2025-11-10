// ============================================
// MODELO: CAJA
// ============================================

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Caja = sequelize.define('Caja', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    codigo: {
        type: DataTypes.STRING(10),
        unique: true,
        allowNull: false,
        validate: {
            notEmpty: { msg: 'El código es requerido' },
            len: { args: [1, 10], msg: 'El código debe tener máximo 10 caracteres' }
        }
    },
    nombre: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
            notEmpty: { msg: 'El nombre es requerido' },
            len: { args: [1, 100], msg: 'El nombre debe tener máximo 100 caracteres' }
        }
    },
    descripcion: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    establecimiento_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'establecimientos',
            key: 'id'
        }
    },
    activo: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    tableName: 'cajas',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
        { fields: ['establecimiento_id'] },
        { fields: ['codigo'], unique: true }
    ]
});

// Asociaciones
Caja.associate = (models) => {
    // Pertenece a un establecimiento
    Caja.belongsTo(models.Establecimiento, {
        foreignKey: 'establecimiento_id',
        as: 'establecimiento'
    });

    // Tiene muchas sesiones
    Caja.hasMany(models.SesionCaja, {
        foreignKey: 'caja_id',
        as: 'sesiones'
    });
};

module.exports = Caja;
