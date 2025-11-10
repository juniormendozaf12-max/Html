// ============================================
// COMPONENTE: TABLA DE STOCK
// ============================================

import React, { useState } from 'react';
import { Package, AlertCircle, CheckCircle, XCircle, Eye, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const StockTable = ({ stock, loading, onActualizar }) => {
    const navigate = useNavigate();
    const [ordenamiento, setOrdenamiento] = useState({ campo: 'descripcion', direccion: 'asc' });

    const getEstadoIcon = (estado) => {
        const iconos = {
            'SIN_STOCK': <XCircle className="text-red-600" size={18} />,
            'CRITICO': <AlertCircle className="text-red-600" size={18} />,
            'BAJO': <AlertCircle className="text-yellow-600" size={18} />,
            'NORMAL': <CheckCircle className="text-green-600" size={18} />
        };
        return iconos[estado] || <Package className="text-gray-600" size={18} />;
    };

    const getEstadoColor = (estado) => {
        const colores = {
            'SIN_STOCK': 'bg-red-100 text-red-800',
            'CRITICO': 'bg-red-100 text-red-800',
            'BAJO': 'bg-yellow-100 text-yellow-800',
            'NORMAL': 'bg-green-100 text-green-800'
        };
        return colores[estado] || 'bg-gray-100 text-gray-800';
    };

    const ordenarStock = (campo) => {
        const direccion = ordenamiento.campo === campo && ordenamiento.direccion === 'asc' ? 'desc' : 'asc';
        setOrdenamiento({ campo, direccion });
    };

    const stockOrdenado = React.useMemo(() => {
        if (!stock || stock.length === 0) return [];

        return [...stock].sort((a, b) => {
            let aVal = a[ordenamiento.campo];
            let bVal = b[ordenamiento.campo];

            // Convertir a números si es necesario
            if (typeof aVal === 'number' || !isNaN(aVal)) {
                aVal = parseFloat(aVal || 0);
                bVal = parseFloat(bVal || 0);
            }

            if (ordenamiento.direccion === 'asc') {
                return aVal > bVal ? 1 : -1;
            } else {
                return aVal < bVal ? 1 : -1;
            }
        });
    }, [stock, ordenamiento]);

    const verKardex = (productoId) => {
        navigate(`/almacen/kardex/${productoId}`);
    };

    if (loading) {
        return (
            <div className="text-center py-12">
                <Package className="animate-spin mx-auto mb-4 text-gray-400" size={48} />
                <p className="text-gray-500">Cargando stock...</p>
            </div>
        );
    }

    if (!stock || stock.length === 0) {
        return (
            <div className="text-center py-12">
                <Package className="mx-auto mb-4 text-gray-400" size={48} />
                <p className="text-gray-500">No se encontraron productos</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th
                            onClick={() => ordenarStock('codigo')}
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        >
                            Código {ordenamiento.campo === 'codigo' && (ordenamiento.direccion === 'asc' ? '↑' : '↓')}
                        </th>
                        <th
                            onClick={() => ordenarStock('descripcion')}
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        >
                            Producto {ordenamiento.campo === 'descripcion' && (ordenamiento.direccion === 'asc' ? '↑' : '↓')}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Categoría
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Almacén
                        </th>
                        <th
                            onClick={() => ordenarStock('cantidad_actual')}
                            className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        >
                            Stock {ordenamiento.campo === 'cantidad_actual' && (ordenamiento.direccion === 'asc' ? '↑' : '↓')}
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Mín.
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Estado
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Valor
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Acciones
                        </th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {stockOrdenado.map((producto) => (
                        <tr
                            key={producto.id}
                            className={`hover:bg-gray-50 transition ${
                                producto.estado_stock !== 'NORMAL' ? 'bg-yellow-50' : ''
                            }`}
                        >
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {producto.codigo}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                                <div>
                                    <p className="font-medium">{producto.descripcion}</p>
                                    {producto.marca && (
                                        <p className="text-xs text-gray-500">{producto.marca}</p>
                                    )}
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                {producto.categoria || '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                {producto.almacen || 'Principal'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                <span className={`text-lg font-bold ${
                                    parseFloat(producto.cantidad_actual) === 0
                                        ? 'text-red-600'
                                        : parseFloat(producto.cantidad_actual) <= parseFloat(producto.stock_minimo)
                                        ? 'text-yellow-600'
                                        : 'text-gray-900'
                                }`}>
                                    {parseFloat(producto.cantidad_actual).toFixed(2)}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-600">
                                {parseFloat(producto.stock_minimo).toFixed(2)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                <span className={`px-3 py-1 inline-flex items-center gap-1 text-xs leading-5 font-semibold rounded-full ${getEstadoColor(producto.estado_stock)}`}>
                                    {getEstadoIcon(producto.estado_stock)}
                                    {producto.estado_stock}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-gray-900">
                                S/ {(parseFloat(producto.cantidad_actual) * parseFloat(producto.precio_compra || 0)).toFixed(2)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                <button
                                    onClick={() => verKardex(producto.id)}
                                    className="text-blue-600 hover:text-blue-900 mr-3"
                                    title="Ver Kardex"
                                >
                                    <FileText size={18} />
                                </button>
                                <button
                                    onClick={() => navigate(`/productos/${producto.id}`)}
                                    className="text-gray-600 hover:text-gray-900"
                                    title="Ver Detalle"
                                >
                                    <Eye size={18} />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Resumen al final */}
            <div className="bg-gray-50 px-6 py-4 border-t">
                <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total de productos: <strong>{stock.length}</strong></span>
                    <span className="text-gray-600">
                        Valor total inventario: <strong>S/ {stock.reduce((sum, p) =>
                            sum + (parseFloat(p.cantidad_actual) * parseFloat(p.precio_compra || 0)), 0
                        ).toFixed(2)}</strong>
                    </span>
                </div>
            </div>
        </div>
    );
};

export default StockTable;
