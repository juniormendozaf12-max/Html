// ============================================
// COMPONENTE: FILTROS AVANZADOS DE REPORTES
// ============================================

import React, { useState, useEffect } from 'react';
import { Calendar, Building, User, Tag, X } from 'lucide-react';

const FiltrosReporte = ({ filtros, onChange, tipoReporte }) => {
    const [establecimientos, setEstablecimientos] = useState([]);
    const [vendedores, setVendedores] = useState([]);
    const [categorias, setCategorias] = useState([]);

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        try {
            // Cargar establecimientos
            const resEst = await fetch('/api/establecimientos');
            const dataEst = await resEst.json();
            setEstablecimientos(dataEst.data || []);

            // Cargar vendedores
            const resVend = await fetch('/api/usuarios?rol=VENDEDOR');
            const dataVend = await resVend.json();
            setVendedores(dataVend.data || []);

            // Cargar categorías
            const resCat = await fetch('/api/categorias');
            const dataCat = await resCat.json();
            setCategorias(dataCat.data || []);
        } catch (error) {
            console.error('Error al cargar datos:', error);
        }
    };

    const handleChange = (campo, valor) => {
        onChange({
            ...filtros,
            [campo]: valor
        });
    };

    const limpiarFiltros = () => {
        onChange({
            fecha_inicio: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
            fecha_fin: new Date().toISOString().split('T')[0],
            establecimiento_id: '',
            vendedor_id: '',
            categoria_id: ''
        });
    };

    return (
        <div className="bg-white border rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Filtros de Búsqueda</h3>
                <button
                    onClick={limpiarFiltros}
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition"
                >
                    <X size={16} />
                    Limpiar Filtros
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Fecha Inicio */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                        <Calendar size={16} />
                        Fecha Inicio
                    </label>
                    <input
                        type="date"
                        value={filtros.fecha_inicio}
                        onChange={(e) => handleChange('fecha_inicio', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                {/* Fecha Fin */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                        <Calendar size={16} />
                        Fecha Fin
                    </label>
                    <input
                        type="date"
                        value={filtros.fecha_fin}
                        onChange={(e) => handleChange('fecha_fin', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                {/* Establecimiento */}
                {(tipoReporte === 'ventas' || tipoReporte === 'comisiones') && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                            <Building size={16} />
                            Establecimiento
                        </label>
                        <select
                            value={filtros.establecimiento_id}
                            onChange={(e) => handleChange('establecimiento_id', e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">Todos</option>
                            {establecimientos.map(est => (
                                <option key={est.id} value={est.id}>
                                    {est.nombre}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                {/* Vendedor */}
                {(tipoReporte === 'ventas' || tipoReporte === 'comisiones') && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                            <User size={16} />
                            Vendedor
                        </label>
                        <select
                            value={filtros.vendedor_id}
                            onChange={(e) => handleChange('vendedor_id', e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">Todos</option>
                            {vendedores.map(vend => (
                                <option key={vend.id} value={vend.id}>
                                    {vend.nombres} {vend.apellidos}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                {/* Categoría */}
                {(tipoReporte === 'productos' || tipoReporte === 'margen') && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                            <Tag size={16} />
                            Categoría
                        </label>
                        <select
                            value={filtros.categoria_id}
                            onChange={(e) => handleChange('categoria_id', e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">Todas</option>
                            {categorias.map(cat => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.nombre}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            {/* Presets de fechas */}
            <div className="mt-4 flex gap-2">
                <button
                    onClick={() => {
                        const hoy = new Date();
                        handleChange('fecha_inicio', hoy.toISOString().split('T')[0]);
                        handleChange('fecha_fin', hoy.toISOString().split('T')[0]);
                    }}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                    Hoy
                </button>
                <button
                    onClick={() => {
                        const hoy = new Date();
                        const hace7dias = new Date(hoy);
                        hace7dias.setDate(hace7dias.getDate() - 7);
                        handleChange('fecha_inicio', hace7dias.toISOString().split('T')[0]);
                        handleChange('fecha_fin', hoy.toISOString().split('T')[0]);
                    }}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                    Últimos 7 días
                </button>
                <button
                    onClick={() => {
                        const hoy = new Date();
                        const hace30dias = new Date(hoy);
                        hace30dias.setDate(hace30dias.getDate() - 30);
                        handleChange('fecha_inicio', hace30dias.toISOString().split('T')[0]);
                        handleChange('fecha_fin', hoy.toISOString().split('T')[0]);
                    }}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                    Últimos 30 días
                </button>
                <button
                    onClick={() => {
                        const hoy = new Date();
                        const primerDiaMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
                        handleChange('fecha_inicio', primerDiaMes.toISOString().split('T')[0]);
                        handleChange('fecha_fin', hoy.toISOString().split('T')[0]);
                    }}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                    Este mes
                </button>
            </div>
        </div>
    );
};

export default FiltrosReporte;
