// ============================================
// PÁGINA PRINCIPAL: GESTIÓN DE ALMACÉN
// ============================================

import React, { useState, useEffect } from 'react';
import { Package, AlertTriangle, TrendingUp, TrendingDown, Plus, Search, Download } from 'lucide-react';
import useAlmacen from '../hooks/useAlmacen';
import AlertasPanel from '../components/almacen/AlertasPanel';
import StockTable from '../components/almacen/StockTable';
import RegistrarMovimientoModal from '../components/almacen/RegistrarMovimientoModal';

const AlmacenPage = () => {
    const {
        stock,
        movimientos,
        alertas,
        loading,
        consultarStock,
        obtenerMovimientos,
        obtenerAlertas
    } = useAlmacen();

    const [mostrarMovimiento, setMostrarMovimiento] = useState(false);
    const [filtros, setFiltros] = useState({
        almacen_id: localStorage.getItem('almacen_principal_id') || '1',
        busqueda: '',
        categoria_id: ''
    });

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = () => {
        consultarStock(filtros);
        obtenerMovimientos({ limit: 10 });
        obtenerAlertas();
    };

    const handleBuscar = () => {
        consultarStock(filtros);
    };

    // Calcular estadísticas
    const estadisticas = {
        totalProductos: stock.length,
        sinStock: stock.filter(p => p.cantidad_actual === 0).length,
        stockBajo: stock.filter(p => p.estado_stock === 'BAJO' || p.estado_stock === 'CRITICO').length,
        valorInventario: stock.reduce((sum, p) => sum + (p.cantidad_actual * p.precio_compra), 0)
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            {/* Encabezado */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Gestión de Almacén</h1>
                <p className="text-gray-600 mt-2">Control de inventario y movimientos de stock</p>
            </div>

            {/* Alertas */}
            {alertas.length > 0 && (
                <AlertasPanel alertas={alertas} onActualizar={obtenerAlertas} />
            )}

            {/* Estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <StatCard
                    title="Total Productos"
                    value={estadisticas.totalProductos}
                    icon={<Package size={24} />}
                    color="blue"
                />
                <StatCard
                    title="Sin Stock"
                    value={estadisticas.sinStock}
                    icon={<AlertTriangle size={24} />}
                    color="red"
                />
                <StatCard
                    title="Stock Bajo"
                    value={estadisticas.stockBajo}
                    icon={<TrendingDown size={24} />}
                    color="yellow"
                />
                <StatCard
                    title="Valor Inventario"
                    value={`S/ ${estadisticas.valorInventario.toFixed(2)}`}
                    icon={<TrendingUp size={24} />}
                    color="green"
                />
            </div>

            {/* Filtros y Acciones */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                <div className="flex flex-wrap gap-4 items-end">
                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Buscar Producto
                        </label>
                        <div className="relative">
                            <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
                            <input
                                type="text"
                                value={filtros.busqueda}
                                onChange={(e) => setFiltros({ ...filtros, busqueda: e.target.value })}
                                onKeyPress={(e) => e.key === 'Enter' && handleBuscar()}
                                placeholder="Código o descripción..."
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    <button
                        onClick={handleBuscar}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
                    >
                        <Search size={18} />
                        Buscar
                    </button>

                    <button
                        onClick={() => setMostrarMovimiento(true)}
                        className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
                    >
                        <Plus size={18} />
                        Nuevo Movimiento
                    </button>
                </div>
            </div>

            {/* Tabla de Stock */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">Stock de Productos</h2>
                    <button
                        onClick={() => window.location.href = '/almacen/importar'}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition flex items-center gap-2"
                    >
                        <Download size={18} />
                        Importar Excel
                    </button>
                </div>

                <StockTable
                    stock={stock}
                    loading={loading}
                    onActualizar={() => consultarStock(filtros)}
                />
            </div>

            {/* Movimientos Recientes */}
            <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4">Movimientos Recientes</h2>
                <MovimientosTable movimientos={movimientos} loading={loading} />
            </div>

            {/* Modal de Movimiento */}
            <RegistrarMovimientoModal
                isOpen={mostrarMovimiento}
                onClose={() => setMostrarMovimiento(false)}
                onSuccess={() => {
                    setMostrarMovimiento(false);
                    cargarDatos();
                }}
            />
        </div>
    );
};

// Componente de Tarjeta de Estadística
const StatCard = ({ title, value, icon, color }) => {
    const colorClasses = {
        blue: 'bg-blue-50 text-blue-600 border-blue-200',
        red: 'bg-red-50 text-red-600 border-red-200',
        yellow: 'bg-yellow-50 text-yellow-600 border-yellow-200',
        green: 'bg-green-50 text-green-600 border-green-200'
    };

    return (
        <div className={`p-6 rounded-lg border-2 ${colorClasses[color]}`}>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium opacity-75">{title}</p>
                    <p className="text-2xl font-bold mt-1">{value}</p>
                </div>
                <div className="opacity-75">{icon}</div>
            </div>
        </div>
    );
};

// Tabla de Movimientos Recientes
const MovimientosTable = ({ movimientos, loading }) => {
    if (loading) {
        return <div className="text-center py-8 text-gray-500">Cargando...</div>;
    }

    if (!movimientos || movimientos.length === 0) {
        return <div className="text-center py-8 text-gray-500">No hay movimientos recientes</div>;
    }

    const formatTipo = (tipo) => {
        return tipo.replace(/_/g, ' ');
    };

    const getTipoColor = (tipo) => {
        if (tipo.startsWith('ENTRADA')) return 'text-green-600';
        if (tipo.startsWith('SALIDA')) return 'text-red-600';
        return 'text-gray-600';
    };

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Código</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Producto</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Cantidad</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {movimientos.map((mov) => (
                        <tr key={mov.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {mov.codigo}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                {new Date(mov.fecha_movimiento).toLocaleDateString('es-PE')}
                            </td>
                            <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${getTipoColor(mov.tipo_movimiento)}`}>
                                {formatTipo(mov.tipo_movimiento)}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                                {mov.producto_descripcion}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-semibold">
                                {parseFloat(mov.cantidad).toFixed(2)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default AlmacenPage;
