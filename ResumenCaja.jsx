// ============================================
// COMPONENTE: RESUMEN DE CAJA
// ============================================

import React from 'react';
import { DollarSign, Clock, User, Building } from 'lucide-react';

const ResumenCaja = ({ sesion }) => {
    if (!sesion) return null;

    const formatFecha = (fecha) => {
        if (!fecha) return '-';
        const d = new Date(fecha);
        return d.toLocaleString('es-PE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const calcularTiempoAbierta = () => {
        const inicio = new Date(sesion.fecha_apertura);
        const ahora = new Date();
        const diff = ahora - inicio;

        const horas = Math.floor(diff / (1000 * 60 * 60));
        const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        return `${horas}h ${minutos}m`;
    };

    return (
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            {/* Header con información principal */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold mb-1">
                            {sesion.caja?.nombre || 'Caja'}
                        </h2>
                        <p className="text-blue-100 text-sm">
                            Sesión: {sesion.codigo}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-blue-100 mb-1">Saldo Actual</p>
                        <p className="text-3xl font-bold">
                            S/ {parseFloat(sesion.saldo_esperado || 0).toFixed(2)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Información de la sesión */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4 border-b">
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                        <User className="text-blue-600" size={20} />
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 mb-1">Cajero</p>
                        <p className="font-medium text-gray-900">
                            {sesion.usuario?.nombres} {sesion.usuario?.apellidos}
                        </p>
                    </div>
                </div>

                <div className="flex items-start gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                        <Clock className="text-green-600" size={20} />
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 mb-1">Apertura</p>
                        <p className="font-medium text-gray-900">
                            {formatFecha(sesion.fecha_apertura)}
                        </p>
                        <p className="text-xs text-gray-500">
                            Abierta hace {calcularTiempoAbierta()}
                        </p>
                    </div>
                </div>

                <div className="flex items-start gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                        <Building className="text-purple-600" size={20} />
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 mb-1">Establecimiento</p>
                        <p className="font-medium text-gray-900">
                            {sesion.establecimiento?.nombre || '-'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Desglose de movimientos */}
            <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Desglose de Movimientos
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {/* Monto Apertura */}
                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <p className="text-xs text-gray-500 mb-1">Monto Apertura</p>
                        <p className="text-xl font-bold text-gray-900">
                            S/ {parseFloat(sesion.monto_apertura || 0).toFixed(2)}
                        </p>
                    </div>

                    {/* Ingresos */}
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <p className="text-xs text-green-600 mb-1">Ingresos</p>
                        <p className="text-xl font-bold text-green-700">
                            + S/ {parseFloat(sesion.total_ingresos || 0).toFixed(2)}
                        </p>
                    </div>

                    {/* Egresos */}
                    <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                        <p className="text-xs text-red-600 mb-1">Egresos</p>
                        <p className="text-xl font-bold text-red-700">
                            - S/ {parseFloat(sesion.total_egresos || 0).toFixed(2)}
                        </p>
                    </div>

                    {/* Cobros */}
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <p className="text-xs text-blue-600 mb-1">Cobros</p>
                        <p className="text-xl font-bold text-blue-700">
                            + S/ {parseFloat(sesion.total_cobros || 0).toFixed(2)}
                        </p>
                    </div>

                    {/* Pagos */}
                    <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                        <p className="text-xs text-orange-600 mb-1">Pagos</p>
                        <p className="text-xl font-bold text-orange-700">
                            - S/ {parseFloat(sesion.total_pagos || 0).toFixed(2)}
                        </p>
                    </div>

                    {/* Ventas */}
                    <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                        <p className="text-xs text-purple-600 mb-1">Ventas</p>
                        <p className="text-xl font-bold text-purple-700">
                            + S/ {parseFloat(sesion.total_ventas || 0).toFixed(2)}
                        </p>
                    </div>

                    {/* Transferencias Entrada */}
                    <div className="p-4 bg-teal-50 rounded-lg border border-teal-200">
                        <p className="text-xs text-teal-600 mb-1">Transfer. Entrada</p>
                        <p className="text-xl font-bold text-teal-700">
                            + S/ {parseFloat(sesion.total_transferencias_entrada || 0).toFixed(2)}
                        </p>
                    </div>

                    {/* Transferencias Salida */}
                    <div className="p-4 bg-pink-50 rounded-lg border border-pink-200">
                        <p className="text-xs text-pink-600 mb-1">Transfer. Salida</p>
                        <p className="text-xl font-bold text-pink-700">
                            - S/ {parseFloat(sesion.total_transferencias_salida || 0).toFixed(2)}
                        </p>
                    </div>
                </div>

                {/* Saldo Final */}
                <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border-2 border-blue-300">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-blue-600 rounded-lg">
                                <DollarSign className="text-white" size={24} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 mb-1">Saldo Esperado</p>
                                <p className="text-3xl font-bold text-blue-900">
                                    S/ {parseFloat(sesion.saldo_esperado || 0).toFixed(2)}
                                </p>
                            </div>
                        </div>

                        <div className={`px-4 py-2 rounded-full font-semibold ${
                            sesion.estado === 'ABIERTA'
                                ? 'bg-green-100 text-green-800'
                                : sesion.estado === 'CUADRADA'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-yellow-100 text-yellow-800'
                        }`}>
                            {sesion.estado}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResumenCaja;
