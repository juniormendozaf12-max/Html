// ============================================
// PÁGINA: REPORTES DE CAJA
// ============================================

import React, { useState } from 'react';
import { FileText, Download, Calendar, RefreshCw, Printer } from 'lucide-react';
import axios from 'axios';

const ReportesCajaPage = () => {
    const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
    const [sesiones, setSesiones] = useState([]);
    const [loading, setLoading] = useState(false);
    const [generandoPDF, setGenerandoPDF] = useState(false);

    const cargarReporte = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/api/tesoreria/reporte-dia', {
                params: { fecha }
            });
            setSesiones(response.data.sesiones || []);
        } catch (error) {
            console.error('Error al cargar reporte:', error);
        } finally {
            setLoading(false);
        }
    };

    const generarPDF = async (sesionId) => {
        setGenerandoPDF(true);
        try {
            const response = await axios.get(`/api/tesoreria/reporte-pdf/${sesionId}`, {
                responseType: 'blob'
            });

            // Crear URL del blob y descargar
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `reporte-caja-${sesionId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Error al generar PDF:', error);
            alert('Error al generar el PDF');
        } finally {
            setGenerandoPDF(false);
        }
    };

    const calcularTotales = () => {
        return sesiones.reduce(
            (acc, sesion) => ({
                ingresos: acc.ingresos + parseFloat(sesion.total_ingresos || 0),
                egresos: acc.egresos + parseFloat(sesion.total_egresos || 0),
                cobros: acc.cobros + parseFloat(sesion.total_cobros || 0),
                ventas: acc.ventas + parseFloat(sesion.total_ventas || 0),
                saldo: acc.saldo + parseFloat(sesion.saldo_esperado || 0)
            }),
            { ingresos: 0, egresos: 0, cobros: 0, ventas: 0, saldo: 0 }
        );
    };

    const totales = calcularTotales();

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            {/* Encabezado */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Reportes de Caja</h1>
                <p className="text-gray-600 mt-2">Consulta y exporta los reportes diarios de caja</p>
            </div>

            {/* Filtros */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                <div className="flex flex-wrap gap-4 items-end">
                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <Calendar size={16} className="inline mr-1" />
                            Fecha
                        </label>
                        <input
                            type="date"
                            value={fecha}
                            onChange={(e) => setFecha(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <button
                        onClick={cargarReporte}
                        disabled={loading}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 disabled:opacity-50"
                    >
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                        Generar Reporte
                    </button>
                </div>
            </div>

            {/* Resumen General */}
            {sesiones.length > 0 && (
                <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                    <h2 className="text-xl font-semibold mb-4">Resumen del Día</h2>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                            <p className="text-xs text-green-600 mb-1">Total Ingresos</p>
                            <p className="text-xl font-bold text-green-700">
                                S/ {totales.ingresos.toFixed(2)}
                            </p>
                        </div>

                        <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                            <p className="text-xs text-red-600 mb-1">Total Egresos</p>
                            <p className="text-xl font-bold text-red-700">
                                S/ {totales.egresos.toFixed(2)}
                            </p>
                        </div>

                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="text-xs text-blue-600 mb-1">Total Cobros</p>
                            <p className="text-xl font-bold text-blue-700">
                                S/ {totales.cobros.toFixed(2)}
                            </p>
                        </div>

                        <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                            <p className="text-xs text-purple-600 mb-1">Total Ventas</p>
                            <p className="text-xl font-bold text-purple-700">
                                S/ {totales.ventas.toFixed(2)}
                            </p>
                        </div>

                        <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                            <p className="text-xs text-indigo-600 mb-1">Saldo Total</p>
                            <p className="text-xl font-bold text-indigo-700">
                                S/ {totales.saldo.toFixed(2)}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Lista de Sesiones */}
            <div className="bg-white rounded-lg shadow-lg">
                <div className="p-6 border-b">
                    <h2 className="text-xl font-semibold">Sesiones de Caja</h2>
                </div>

                <div className="p-6">
                    {loading ? (
                        <div className="text-center py-12">
                            <RefreshCw className="animate-spin mx-auto mb-4 text-gray-400" size={48} />
                            <p className="text-gray-500">Cargando reporte...</p>
                        </div>
                    ) : sesiones.length > 0 ? (
                        <div className="space-y-4">
                            {sesiones.map((sesion) => (
                                <SesionCard
                                    key={sesion.id}
                                    sesion={sesion}
                                    onGenerarPDF={generarPDF}
                                    generandoPDF={generandoPDF}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <FileText className="mx-auto mb-4 text-gray-400" size={48} />
                            <p className="text-gray-500">
                                No hay sesiones de caja para la fecha seleccionada
                            </p>
                            <p className="text-sm text-gray-400 mt-2">
                                Selecciona una fecha y haz clic en "Generar Reporte"
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// Componente de Tarjeta de Sesión
const SesionCard = ({ sesion, onGenerarPDF, generandoPDF }) => {
    const formatFecha = (fecha) => {
        if (!fecha) return '-';
        return new Date(fecha).toLocaleString('es-PE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getEstadoColor = (estado) => {
        const colores = {
            'ABIERTA': 'bg-green-100 text-green-800 border-green-200',
            'CERRADA': 'bg-gray-100 text-gray-800 border-gray-200',
            'CUADRADA': 'bg-blue-100 text-blue-800 border-blue-200',
            'DESCUADRADA': 'bg-yellow-100 text-yellow-800 border-yellow-200'
        };
        return colores[estado] || 'bg-gray-100 text-gray-800';
    };

    return (
        <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition">
            {/* Header */}
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                        {sesion.caja?.nombre}
                    </h3>
                    <p className="text-sm text-gray-500">
                        Sesión: {sesion.codigo}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                        Cajero: {sesion.usuario?.nombres} {sesion.usuario?.apellidos}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getEstadoColor(sesion.estado)}`}>
                        {sesion.estado}
                    </span>
                    <button
                        onClick={() => onGenerarPDF(sesion.id)}
                        disabled={generandoPDF}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center gap-2 text-sm disabled:opacity-50"
                    >
                        <Download size={16} />
                        PDF
                    </button>
                </div>
            </div>

            {/* Fechas */}
            <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                <div>
                    <span className="text-gray-500">Apertura:</span>
                    <p className="font-medium">{formatFecha(sesion.fecha_apertura)}</p>
                </div>
                {sesion.fecha_cierre && (
                    <div>
                        <span className="text-gray-500">Cierre:</span>
                        <p className="font-medium">{formatFecha(sesion.fecha_cierre)}</p>
                    </div>
                )}
            </div>

            {/* Estadísticas */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 bg-gray-50 rounded">
                    <p className="text-xs text-gray-500">Apertura</p>
                    <p className="font-semibold">S/ {parseFloat(sesion.monto_apertura).toFixed(2)}</p>
                </div>

                <div className="p-3 bg-green-50 rounded">
                    <p className="text-xs text-green-600">Ingresos</p>
                    <p className="font-semibold text-green-700">
                        S/ {parseFloat(sesion.total_ingresos).toFixed(2)}
                    </p>
                </div>

                <div className="p-3 bg-red-50 rounded">
                    <p className="text-xs text-red-600">Egresos</p>
                    <p className="font-semibold text-red-700">
                        S/ {parseFloat(sesion.total_egresos).toFixed(2)}
                    </p>
                </div>

                <div className="p-3 bg-blue-50 rounded">
                    <p className="text-xs text-blue-600">Saldo</p>
                    <p className="font-semibold text-blue-700">
                        S/ {parseFloat(sesion.saldo_esperado).toFixed(2)}
                    </p>
                </div>
            </div>

            {/* Diferencia si está cerrada */}
            {sesion.estado !== 'ABIERTA' && sesion.diferencia !== null && (
                <div className="mt-4 p-3 bg-yellow-50 rounded border border-yellow-200">
                    <div className="flex justify-between text-sm">
                        <span className="text-yellow-700">Diferencia:</span>
                        <span className={`font-bold ${
                            Math.abs(sesion.diferencia) < 0.01 ? 'text-green-600' : 'text-yellow-700'
                        }`}>
                            S/ {parseFloat(sesion.diferencia).toFixed(2)}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReportesCajaPage;
