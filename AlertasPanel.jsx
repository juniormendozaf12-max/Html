// ============================================
// COMPONENTE: PANEL DE ALERTAS
// ============================================

import React, { useState } from 'react';
import { AlertTriangle, X, Check, Eye } from 'lucide-react';
import useAlmacen from '../hooks/useAlmacen';

const AlertasPanel = ({ alertas, onActualizar }) => {
    const { marcarAlertaLeida } = useAlmacen();
    const [mostrarTodas, setMostrarTodas] = useState(false);

    const alertasMostrar = mostrarTodas ? alertas : alertas.slice(0, 3);

    const getNivelColor = (nivel) => {
        const colores = {
            'ALTA': 'border-red-500 bg-red-50',
            'MEDIA': 'border-yellow-500 bg-yellow-50',
            'BAJA': 'border-blue-500 bg-blue-50'
        };
        return colores[nivel] || 'border-gray-500 bg-gray-50';
    };

    const getNivelIcono = (nivel) => {
        const iconColores = {
            'ALTA': 'text-red-600',
            'MEDIA': 'text-yellow-600',
            'BAJA': 'text-blue-600'
        };
        return iconColores[nivel] || 'text-gray-600';
    };

    const getTipoTexto = (tipo) => {
        const tipos = {
            'SIN_STOCK': 'Sin Stock',
            'STOCK_CRITICO': 'Stock Crítico',
            'STOCK_MINIMO': 'Stock Mínimo',
            'SOBRE_STOCK': 'Sobre Stock'
        };
        return tipos[tipo] || tipo;
    };

    const handleMarcarLeida = async (alertaId) => {
        try {
            await marcarAlertaLeida(alertaId);
            onActualizar();
        } catch (error) {
            console.error('Error al marcar alerta:', error);
        }
    };

    if (!alertas || alertas.length === 0) {
        return null;
    }

    return (
        <div className="mb-6">
            <div className="bg-white rounded-lg shadow-lg border-l-4 border-red-500 overflow-hidden">
                {/* Header */}
                <div className="bg-red-50 px-6 py-4 border-b border-red-200">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <AlertTriangle className="text-red-600" size={24} />
                            <div>
                                <h3 className="text-lg font-semibold text-red-900">
                                    Alertas de Stock Activas
                                </h3>
                                <p className="text-sm text-red-700">
                                    {alertas.length} {alertas.length === 1 ? 'producto requiere' : 'productos requieren'} atención
                                </p>
                            </div>
                        </div>
                        {alertas.length > 3 && (
                            <button
                                onClick={() => setMostrarTodas(!mostrarTodas)}
                                className="px-4 py-2 text-sm text-red-700 hover:text-red-900 font-medium"
                            >
                                {mostrarTodas ? 'Ver menos' : `Ver todas (${alertas.length})`}
                            </button>
                        )}
                    </div>
                </div>

                {/* Lista de Alertas */}
                <div className="divide-y divide-gray-200">
                    {alertasMostrar.map((alerta) => (
                        <div
                            key={alerta.id}
                            className={`px-6 py-4 ${
                                alerta.leida ? 'bg-gray-50 opacity-75' : ''
                            }`}
                        >
                            <div className="flex items-start justify-between">
                                {/* Información de la alerta */}
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                        <AlertTriangle
                                            className={getNivelIcono(alerta.nivel_criticidad)}
                                            size={18}
                                        />
                                        <span className={`px-2 py-1 text-xs font-semibold rounded ${
                                            alerta.nivel_criticidad === 'ALTA'
                                                ? 'bg-red-100 text-red-800'
                                                : alerta.nivel_criticidad === 'MEDIA'
                                                ? 'bg-yellow-100 text-yellow-800'
                                                : 'bg-blue-100 text-blue-800'
                                        }`}>
                                            {getTipoTexto(alerta.tipo_alerta)}
                                        </span>
                                        {alerta.leida && (
                                            <span className="text-xs text-gray-500 italic">
                                                (Leída)
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-baseline gap-2">
                                        <span className="font-semibold text-gray-900">
                                            {alerta.producto_codigo}
                                        </span>
                                        <span className="text-gray-700">
                                            {alerta.producto_descripcion}
                                        </span>
                                    </div>

                                    <div className="mt-2 flex items-center gap-4 text-sm text-gray-600">
                                        <span>
                                            Almacén: <strong>{alerta.almacen}</strong>
                                        </span>
                                        <span>
                                            Stock actual: <strong className={
                                                parseFloat(alerta.cantidad_actual) === 0
                                                    ? 'text-red-600'
                                                    : parseFloat(alerta.cantidad_actual) < parseFloat(alerta.cantidad_minima)
                                                    ? 'text-yellow-600'
                                                    : 'text-gray-900'
                                            }>
                                                {parseFloat(alerta.cantidad_actual).toFixed(2)}
                                            </strong>
                                        </span>
                                        <span>
                                            Mínimo: <strong>{parseFloat(alerta.cantidad_minima).toFixed(2)}</strong>
                                        </span>
                                    </div>

                                    <div className="mt-1 text-xs text-gray-500">
                                        Generada: {new Date(alerta.fecha_generacion).toLocaleString('es-PE')}
                                    </div>
                                </div>

                                {/* Acciones */}
                                <div className="flex items-center gap-2 ml-4">
                                    {!alerta.leida && (
                                        <button
                                            onClick={() => handleMarcarLeida(alerta.id)}
                                            className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded transition"
                                            title="Marcar como leída"
                                        >
                                            <Check size={18} />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => window.location.href = `/almacen/kardex/${alerta.producto_id}`}
                                        className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition"
                                        title="Ver Kardex"
                                    >
                                        <Eye size={18} />
                                    </button>
                                </div>
                            </div>

                            {/* Barra de progreso visual */}
                            <div className="mt-3">
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className={`h-2 rounded-full transition-all ${
                                            parseFloat(alerta.cantidad_actual) === 0
                                                ? 'bg-red-600'
                                                : parseFloat(alerta.cantidad_actual) < parseFloat(alerta.cantidad_minima) * 0.5
                                                ? 'bg-red-500'
                                                : 'bg-yellow-500'
                                        }`}
                                        style={{
                                            width: `${Math.min(
                                                (parseFloat(alerta.cantidad_actual) / parseFloat(alerta.cantidad_minima)) * 100,
                                                100
                                            )}%`
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Footer con acciones */}
                {alertas.length > 0 && (
                    <div className="bg-gray-50 px-6 py-3 border-t">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">
                                Nivel de criticidad: {alertas.filter(a => a.nivel_criticidad === 'ALTA').length} alta,{' '}
                                {alertas.filter(a => a.nivel_criticidad === 'MEDIA').length} media,{' '}
                                {alertas.filter(a => a.nivel_criticidad === 'BAJA').length} baja
                            </span>
                            <button
                                onClick={() => window.location.href = '/almacen/alertas'}
                                className="text-blue-600 hover:text-blue-800 font-medium"
                            >
                                Ver todas las alertas →
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AlertasPanel;
