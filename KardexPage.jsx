// ============================================
// PÁGINA: KARDEX DE PRODUCTO
// ============================================

import React, { useState, useEffect } from 'react';
import {
    FileText,
    Download,
    Calendar,
    Package,
    Filter,
    ArrowLeft,
    TrendingUp,
    TrendingDown,
    Loader,
    AlertCircle
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAlmacen } from '../hooks/useAlmacen';

const KardexPage = () => {
    const navigate = useNavigate();
    const { productoId } = useParams();
    const { kardex, loading, error, generarKardex, exportarKardexPDF } = useAlmacen();

    const [producto, setProducto] = useState(null);
    const [filtros, setFiltros] = useState({
        fecha_inicio: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
        fecha_fin: new Date().toISOString().split('T')[0],
        almacen_id: '',
        tipo_movimiento: ''
    });
    const [exportando, setExportando] = useState(false);

    useEffect(() => {
        if (productoId) {
            cargarProducto();
            cargarKardex();
        }
    }, [productoId]);

    const cargarProducto = async () => {
        try {
            const response = await fetch(`/api/productos/${productoId}`);
            const data = await response.json();
            setProducto(data.data);
        } catch (error) {
            console.error('Error al cargar producto:', error);
            // Datos de ejemplo
            setProducto({
                id: productoId,
                codigo: 'MON001',
                descripcion: 'Montura Ray-Ban Classic',
                stock_actual: 25,
                precio_compra: 150.00
            });
        }
    };

    const cargarKardex = async () => {
        await generarKardex(productoId, filtros);
    };

    const handleFiltroChange = (e) => {
        const { name, value } = e.target;
        setFiltros(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleAplicarFiltros = () => {
        cargarKardex();
    };

    const handleExportarPDF = async () => {
        setExportando(true);
        try {
            await exportarKardexPDF(productoId, filtros);
        } catch (error) {
            console.error('Error al exportar PDF:', error);
        } finally {
            setExportando(false);
        }
    };

    const formatFecha = (fecha) => {
        return new Date(fecha).toLocaleDateString('es-PE', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getTipoMovimientoColor = (tipo) => {
        if (tipo.startsWith('ENTRADA')) {
            return 'text-green-600 bg-green-50';
        } else {
            return 'text-red-600 bg-red-50';
        }
    };

    const getTipoMovimientoIcon = (tipo) => {
        if (tipo.startsWith('ENTRADA')) {
            return <TrendingUp size={16} className="text-green-600" />;
        } else {
            return <TrendingDown size={16} className="text-red-600" />;
        }
    };

    const calcularSaldoFinal = () => {
        if (!kardex || kardex.length === 0) return 0;
        const ultimo = kardex[kardex.length - 1];
        return parseFloat(ultimo.stock_posterior || 0);
    };

    const calcularValorTotal = () => {
        if (!kardex || kardex.length === 0 || !producto) return 0;
        return calcularSaldoFinal() * parseFloat(producto.precio_compra || 0);
    };

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Header */}
            <div className="mb-8">
                <button
                    onClick={() => navigate('/almacen')}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition"
                >
                    <ArrowLeft size={20} />
                    Volver al Almacén
                </button>

                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                            <FileText className="text-blue-600" size={36} />
                            Kardex de Producto
                        </h1>
                        {producto && (
                            <div className="mt-4 bg-white border rounded-lg p-4">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-600">Código</p>
                                        <p className="font-bold text-lg">{producto.codigo}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Producto</p>
                                        <p className="font-bold text-lg">{producto.descripcion}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Stock Actual</p>
                                        <p className="font-bold text-lg text-blue-600">
                                            {parseFloat(producto.stock_actual || 0).toFixed(2)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Precio Compra</p>
                                        <p className="font-bold text-lg">
                                            S/ {parseFloat(producto.precio_compra || 0).toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <button
                        onClick={handleExportarPDF}
                        disabled={exportando || loading || !kardex || kardex.length === 0}
                        className="ml-4 bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {exportando ? (
                            <>
                                <Loader className="animate-spin" size={20} />
                                Exportando...
                            </>
                        ) : (
                            <>
                                <Download size={20} />
                                Exportar PDF
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Filtros */}
            <div className="bg-white border rounded-lg p-6 mb-6">
                <div className="flex items-center gap-2 mb-4">
                    <Filter size={20} className="text-gray-600" />
                    <h3 className="text-lg font-semibold">Filtros</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Fecha Inicio
                        </label>
                        <input
                            type="date"
                            name="fecha_inicio"
                            value={filtros.fecha_inicio}
                            onChange={handleFiltroChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Fecha Fin
                        </label>
                        <input
                            type="date"
                            name="fecha_fin"
                            value={filtros.fecha_fin}
                            onChange={handleFiltroChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Almacén
                        </label>
                        <select
                            name="almacen_id"
                            value={filtros.almacen_id}
                            onChange={handleFiltroChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">Todos los almacenes</option>
                            <option value="1">Almacén Principal</option>
                            <option value="2">Almacén Sucursal Centro</option>
                            <option value="3">Almacén Sucursal Norte</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Tipo de Movimiento
                        </label>
                        <select
                            name="tipo_movimiento"
                            value={filtros.tipo_movimiento}
                            onChange={handleFiltroChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">Todos los movimientos</option>
                            <optgroup label="Entradas">
                                <option value="ENTRADA_COMPRA">Compra</option>
                                <option value="ENTRADA_DEVOLUCION">Devolución Cliente</option>
                                <option value="ENTRADA_AJUSTE">Ajuste</option>
                                <option value="ENTRADA_TRANSFERENCIA">Transferencia</option>
                            </optgroup>
                            <optgroup label="Salidas">
                                <option value="SALIDA_VENTA">Venta</option>
                                <option value="SALIDA_DEVOLUCION">Devolución Proveedor</option>
                                <option value="SALIDA_AJUSTE">Ajuste</option>
                                <option value="SALIDA_TRANSFERENCIA">Transferencia</option>
                                <option value="SALIDA_MERMA">Merma</option>
                            </optgroup>
                        </select>
                    </div>
                </div>

                <div className="mt-4">
                    <button
                        onClick={handleAplicarFiltros}
                        disabled={loading}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {loading ? (
                            <>
                                <Loader className="animate-spin" size={18} />
                                Cargando...
                            </>
                        ) : (
                            <>
                                <Filter size={18} />
                                Aplicar Filtros
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Kardex Table */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-2">
                    <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
                    <p className="text-red-800">{error}</p>
                </div>
            )}

            {loading ? (
                <div className="text-center py-12">
                    <Loader className="animate-spin mx-auto mb-4 text-gray-400" size={48} />
                    <p className="text-gray-500">Cargando kardex...</p>
                </div>
            ) : kardex && kardex.length > 0 ? (
                <>
                    <div className="bg-white border rounded-lg overflow-hidden mb-6">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                            Fecha
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                            Tipo Movimiento
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                            Documento
                                        </th>
                                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                                            Entrada
                                        </th>
                                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                                            Salida
                                        </th>
                                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                                            Saldo
                                        </th>
                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                                            Costo Unit.
                                        </th>
                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                                            Valor Total
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                            Motivo
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {kardex.map((movimiento, index) => (
                                        <tr key={movimiento.id} className="hover:bg-gray-50 transition">
                                            <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">
                                                {formatFecha(movimiento.fecha_movimiento)}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getTipoMovimientoColor(movimiento.tipo_movimiento)}`}>
                                                    {getTipoMovimientoIcon(movimiento.tipo_movimiento)}
                                                    {movimiento.tipo_movimiento.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600">
                                                {movimiento.documento_referencia || '-'}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-center font-medium text-green-600">
                                                {movimiento.tipo_movimiento.startsWith('ENTRADA')
                                                    ? parseFloat(movimiento.cantidad).toFixed(2)
                                                    : '-'}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-center font-medium text-red-600">
                                                {movimiento.tipo_movimiento.startsWith('SALIDA')
                                                    ? parseFloat(movimiento.cantidad).toFixed(2)
                                                    : '-'}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-center font-bold text-blue-600">
                                                {parseFloat(movimiento.stock_posterior).toFixed(2)}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-right text-gray-900">
                                                S/ {parseFloat(movimiento.costo_unitario || 0).toFixed(2)}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-right font-medium text-gray-900">
                                                S/ {(parseFloat(movimiento.stock_posterior) * parseFloat(movimiento.costo_unitario || 0)).toFixed(2)}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">
                                                {movimiento.motivo}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Resumen */}
                    <div className="bg-white border rounded-lg p-6">
                        <h3 className="text-lg font-semibold mb-4">Resumen del Periodo</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-blue-50 p-4 rounded-lg">
                                <p className="text-sm text-gray-600">Total Movimientos</p>
                                <p className="text-2xl font-bold text-blue-600">{kardex.length}</p>
                            </div>
                            <div className="bg-green-50 p-4 rounded-lg">
                                <p className="text-sm text-gray-600">Total Entradas</p>
                                <p className="text-2xl font-bold text-green-600">
                                    {kardex
                                        .filter(m => m.tipo_movimiento.startsWith('ENTRADA'))
                                        .reduce((sum, m) => sum + parseFloat(m.cantidad), 0)
                                        .toFixed(2)}
                                </p>
                            </div>
                            <div className="bg-red-50 p-4 rounded-lg">
                                <p className="text-sm text-gray-600">Total Salidas</p>
                                <p className="text-2xl font-bold text-red-600">
                                    {kardex
                                        .filter(m => m.tipo_movimiento.startsWith('SALIDA'))
                                        .reduce((sum, m) => sum + parseFloat(m.cantidad), 0)
                                        .toFixed(2)}
                                </p>
                            </div>
                            <div className="bg-purple-50 p-4 rounded-lg">
                                <p className="text-sm text-gray-600">Saldo Final</p>
                                <p className="text-2xl font-bold text-purple-600">
                                    {calcularSaldoFinal().toFixed(2)}
                                </p>
                            </div>
                        </div>
                    </div>
                </>
            ) : (
                <div className="text-center py-12 bg-white border rounded-lg">
                    <Package className="mx-auto mb-4 text-gray-400" size={48} />
                    <p className="text-gray-500">No se encontraron movimientos en el periodo seleccionado</p>
                </div>
            )}
        </div>
    );
};

export default KardexPage;
