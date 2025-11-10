// ============================================
// COMPONENTE: TARJETA DE ESTADÍSTICA
// ============================================

import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const TarjetaEstadistica = ({
    titulo,
    valor,
    icono: Icono,
    color = 'blue',
    detalle,
    tendencia,
    porcentajeCambio
}) => {
    const colores = {
        blue: {
            bg: 'bg-blue-50',
            icon: 'text-blue-600',
            text: 'text-blue-600'
        },
        green: {
            bg: 'bg-green-50',
            icon: 'text-green-600',
            text: 'text-green-600'
        },
        purple: {
            bg: 'bg-purple-50',
            icon: 'text-purple-600',
            text: 'text-purple-600'
        },
        orange: {
            bg: 'bg-orange-50',
            icon: 'text-orange-600',
            text: 'text-orange-600'
        },
        red: {
            bg: 'bg-red-50',
            icon: 'text-red-600',
            text: 'text-red-600'
        }
    };

    const colorConfig = colores[color] || colores.blue;

    return (
        <div className="bg-white border rounded-lg p-6 hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-4">
                <div className={`p-3 ${colorConfig.bg} rounded-lg`}>
                    <Icono className={colorConfig.icon} size={24} />
                </div>
                {tendencia && (
                    <div className={`flex items-center gap-1 text-sm font-medium ${
                        tendencia === 'up' ? 'text-green-600' : 'text-red-600'
                    }`}>
                        {tendencia === 'up' ? (
                            <TrendingUp size={16} />
                        ) : (
                            <TrendingDown size={16} />
                        )}
                        {porcentajeCambio && `${porcentajeCambio}%`}
                    </div>
                )}
            </div>

            <div>
                <p className="text-sm text-gray-600 mb-1">{titulo}</p>
                <p className={`text-2xl font-bold ${colorConfig.text}`}>
                    {valor}
                </p>
                {detalle && (
                    <p className="text-xs text-gray-500 mt-2">
                        {detalle}
                    </p>
                )}
            </div>
        </div>
    );
};

export default TarjetaEstadistica;
