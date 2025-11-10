// ============================================
// PÁGINA PRINCIPAL: GESTIÓN DE CAJA
// ============================================

import React, { useState, useEffect } from 'react';
import { AlertCircle, DollarSign, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import AperturaCajaModal from '../components/tesoreria/AperturaCajaModal';
import CierreCajaModal from '../components/tesoreria/CierreCajaModal';
import MovimientosTable from '../components/tesoreria/MovimientosTable';
import ResumenCaja from '../components/tesoreria/ResumenCaja';
import { useCaja } from '../hooks/useCaja';

const CajaPage = () => {
    const {
        sesionActual,
        movimientos,
        loading,
        error,
        obtenerSesionActual,
        abrirCaja,
        cerrarCaja,
        actualizarMovimientos
    } = useCaja();

    const [mostrarApertura, setMostrarApertura] = useState(false);
    const [mostrarCierre, setMostrarCierre] = useState(false);
    const [cajaSeleccionada, setCajaSeleccionada] = useState(null);

    useEffect(() => {
        // Cargar sesión actual al montar el componente
        const cajaId = localStorage.getItem('caja_id');
        if (cajaId) {
            setCajaSeleccionada(cajaId);
            obtenerSesionActual(cajaId);
        }
    }, []);

    const handleAbrirCaja = async (datos) => {
        try {
            await abrirCaja(datos);
            setMostrarApertura(false);
            obtenerSesionActual(datos.caja_id);
        } catch (err) {
            console.error('Error al abrir caja:', err);
        }
    };

    const handleCerrarCaja = async (datos) => {
        try {
            await cerrarCaja(datos);
            setMostrarCierre(false);
            obtenerSesionActual(cajaSeleccionada);
        } catch (err) {
            console.error('Error al cerrar caja:', err);
        }
    };

    const handleActualizar = () => {
        if (sesionActual) {
            actualizarMovimientos(sesionActual.id);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            {/* Encabezado */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Gestión de Caja</h1>
                <p className="text-gray-600 mt-2">Administra las operaciones de caja y tesorería</p>
            </div>

            {/* Error Alert */}
            {error && (
                <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 flex items-center">
                    <AlertCircle className="mr-2" size={20} />
                    <span>{error}</span>
                </div>
            )}

            {/* Botones de Acción */}
            <div className="mb-6 flex gap-4">
                {!sesionActual || sesionActual.estado !== 'ABIERTA' ? (
                    <button
                        onClick={() => setMostrarApertura(true)}
                        className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2 shadow-lg"
                    >
                        <DollarSign size={20} />
                        Abrir Caja
                    </button>
                ) : (
                    <button
                        onClick={() => setMostrarCierre(true)}
                        className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center gap-2 shadow-lg"
                    >
                        <DollarSign size={20} />
                        Cerrar Caja
                    </button>
                )}

                {sesionActual && (
                    <button
                        onClick={handleActualizar}
                        disabled={loading}
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 shadow-lg disabled:opacity-50"
                    >
                        <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
                        Actualizar
                    </button>
                )}
            </div>

            {/* Contenido Principal */}
            {sesionActual && sesionActual.estado === 'ABIERTA' ? (
                <div className="space-y-6">
                    {/* Resumen de Caja */}
                    <ResumenCaja sesion={sesionActual} />

                    {/* Tarjetas de Estadísticas */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <StatCard
                            title="Ingresos"
                            value={sesionActual.total_ingresos}
                            icon={<TrendingUp size={24} />}
                            color="green"
                        />
                        <StatCard
                            title="Egresos"
                            value={sesionActual.total_egresos}
                            icon={<TrendingDown size={24} />}
                            color="red"
                        />
                        <StatCard
                            title="Cobros"
                            value={sesionActual.total_cobros}
                            icon={<DollarSign size={24} />}
                            color="blue"
                        />
                        <StatCard
                            title="Ventas"
                            value={sesionActual.total_ventas}
                            icon={<DollarSign size={24} />}
                            color="purple"
                        />
                    </div>

                    {/* Tabla de Movimientos */}
                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h2 className="text-xl font-semibold mb-4">Movimientos del Día</h2>
                        <MovimientosTable
                            movimientos={movimientos}
                            loading={loading}
                            onActualizar={handleActualizar}
                        />
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow-lg p-12 text-center">
                    <DollarSign size={64} className="mx-auto text-gray-400 mb-4" />
                    <h2 className="text-2xl font-semibold text-gray-700 mb-2">
                        No hay caja abierta
                    </h2>
                    <p className="text-gray-500 mb-6">
                        Abre una caja para comenzar a registrar movimientos
                    </p>
                    <button
                        onClick={() => setMostrarApertura(true)}
                        className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition inline-flex items-center gap-2"
                    >
                        <DollarSign size={20} />
                        Abrir Caja
                    </button>
                </div>
            )}

            {/* Modales */}
            <AperturaCajaModal
                isOpen={mostrarApertura}
                onClose={() => setMostrarApertura(false)}
                onSubmit={handleAbrirCaja}
            />

            <CierreCajaModal
                isOpen={mostrarCierre}
                onClose={() => setMostrarCierre(false)}
                onSubmit={handleCerrarCaja}
                sesion={sesionActual}
            />
        </div>
    );
};

// Componente de Tarjeta de Estadística
const StatCard = ({ title, value, icon, color }) => {
    const colorClasses = {
        green: 'bg-green-50 text-green-600 border-green-200',
        red: 'bg-red-50 text-red-600 border-red-200',
        blue: 'bg-blue-50 text-blue-600 border-blue-200',
        purple: 'bg-purple-50 text-purple-600 border-purple-200'
    };

    return (
        <div className={`p-6 rounded-lg border-2 ${colorClasses[color]}`}>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium opacity-75">{title}</p>
                    <p className="text-2xl font-bold mt-1">
                        S/ {parseFloat(value || 0).toFixed(2)}
                    </p>
                </div>
                <div className="opacity-75">{icon}</div>
            </div>
        </div>
    );
};

export default CajaPage;
