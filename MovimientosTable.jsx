// ============================================
// COMPONENTE: TABLA DE MOVIMIENTOS
// ============================================

import React, { useState } from 'react';
import { ArrowUpCircle, ArrowDownCircle, RefreshCw, Plus, Trash2 } from 'lucide-react';
import RegistrarMovimientoModal from './RegistrarMovimientoModal';

const MovimientosTable = ({ movimientos, loading, onActualizar, sesionId }) => {
    const [mostrarModal, setMostrarModal] = useState(false);

    const getTipoIcon = (tipo) => {
        const isIngreso = ['INGRESO', 'COBRO_VENTA', 'VENTA_CONTADO', 'TRANSFERENCIA_ENTRADA'].includes(tipo);
        return isIngreso ? (
            <ArrowUpCircle className="text-green-600" size={20} />
        ) : (
            <ArrowDownCircle className="text-red-600" size={20} />
        );
    };

    const getTipoColor = (tipo) => {
        const isIngreso = ['INGRESO', 'COBRO_VENTA', 'VENTA_CONTADO', 'TRANSFERENCIA_ENTRADA'].includes(tipo);
        return isIngreso ? 'text-green-600' : 'text-red-600';
    };

    const formatTipo = (tipo) => {
        const tipos = {
            'INGRESO': 'Ingreso',
            'EGRESO': 'Egreso',
            'TRANSFERENCIA_ENTRADA': 'Transfer. Entrada',
            'TRANSFERENCIA_SALIDA': 'Transfer. Salida',
            'COBRO_VENTA': 'Cobro Venta',
            'PAGO_PROVEEDOR': 'Pago Proveedor',
            'VENTA_CONTADO': 'Venta Contado'
        };
        return tipos[tipo] || tipo;
    };

    const formatFecha = (fecha) => {
        const d = new Date(fecha);
        return d.toLocaleString('es-PE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div>
            {/* Botones de Acción */}
            <div className="flex justify-between items-center mb-4">
                <button
                    onClick={() => setMostrarModal(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
                >
                    <Plus size={18} />
                    Nuevo Movimiento
                </button>

                <button
                    onClick={onActualizar}
                    disabled={loading}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition flex items-center gap-2 disabled:opacity-50"
                >
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                    Actualizar
                </button>
            </div>

            {/* Tabla */}
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Fecha/Hora
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Tipo
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Concepto
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Medio
                            </th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Monto
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Estado
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {loading ? (
                            <tr>
                                <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                                    <RefreshCw className="animate-spin mx-auto mb-2" size={24} />
                                    Cargando movimientos...
                                </td>
                            </tr>
                        ) : movimientos && movimientos.length > 0 ? (
                            movimientos.map((mov) => (
                                <tr
                                    key={mov.id}
                                    className={`hover:bg-gray-50 transition ${
                                        mov.anulado ? 'opacity-50 bg-red-50' : ''
                                    }`}
                                >
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {formatFecha(mov.fecha_movimiento)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            {getTipoIcon(mov.tipo_movimiento)}
                                            <span className="text-sm font-medium">
                                                {formatTipo(mov.tipo_movimiento)}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-900">
                                        <div>
                                            <p className="font-medium">{mov.concepto}</p>
                                            {mov.referencia_pago && (
                                                <p className="text-xs text-gray-500">
                                                    Ref: {mov.referencia_pago}
                                                </p>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                        {mov.medio_pago}
                                    </td>
                                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold text-right ${getTipoColor(mov.tipo_movimiento)}`}>
                                        {['EGRESO', 'PAGO_PROVEEDOR', 'TRANSFERENCIA_SALIDA'].includes(mov.tipo_movimiento) ? '-' : '+'}
                                        S/ {parseFloat(mov.monto).toFixed(2)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        {mov.anulado ? (
                                            <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                                                Anulado
                                            </span>
                                        ) : (
                                            <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                Activo
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                                    No hay movimientos registrados
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal de Registro */}
            <RegistrarMovimientoModal
                isOpen={mostrarModal}
                onClose={() => setMostrarModal(false)}
                sesionId={sesionId}
                onSuccess={onActualizar}
            />
        </div>
    );
};

export default MovimientosTable;
