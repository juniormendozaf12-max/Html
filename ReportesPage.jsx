// ============================================
// PÁGINA: REPORTES GENERALES
// ============================================

import React, { useState, useEffect } from 'react';
import {
    BarChart3,
    TrendingUp,
    Users,
    Package,
    DollarSign,
    Download,
    Mail,
    Filter,
    Calendar,
    FileText,
    PieChart
} from 'lucide-react';
import { useReportes } from '../hooks/useReportes';
import FiltrosReporte from '../components/reportes/FiltrosReporte';
import GraficoVentas from '../components/reportes/GraficoVentas';
import GraficoProductos from '../components/reportes/GraficoProductos';
import TablaVentas from '../components/reportes/TablaVentas';
import TarjetaEstadistica from '../components/reportes/TarjetaEstadistica';

const ReportesPage = () => {
    const {
        resumen,
        loading,
        obtenerResumenEjecutivo,
        exportarReporte,
        enviarReportePorEmail
    } = useReportes();

    const [tipoReporte, setTipoReporte] = useState('ventas');
    const [filtros, setFiltros] = useState({
        fecha_inicio: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
        fecha_fin: new Date().toISOString().split('T')[0],
        establecimiento_id: '',
        vendedor_id: '',
        categoria_id: ''
    });

    const [mostrarFiltros, setMostrarFiltros] = useState(false);

    useEffect(() => {
        cargarResumen();
    }, [filtros]);

    const cargarResumen = async () => {
        await obtenerResumenEjecutivo(filtros);
    };

    const handleExportar = async (formato) => {
        await exportarReporte(tipoReporte, {
            ...filtros,
            formato
        });
    };

    const handleEnviarEmail = async () => {
        const destinatarios = prompt('Ingrese los emails separados por coma:');
        if (destinatarios) {
            await enviarReportePorEmail(tipoReporte, {
                destinatarios: destinatarios.split(',').map(e => e.trim()),
                formato: 'pdf',
                ...filtros
            });
        }
    };

    const tabs = [
        { id: 'ventas', nombre: 'Ventas', icono: TrendingUp },
        { id: 'productos', nombre: 'Productos', icono: Package },
        { id: 'comisiones', nombre: 'Comisiones', icono: Users },
        { id: 'margen', nombre: 'Margen', icono: DollarSign }
    ];

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                            <BarChart3 className="text-blue-600" size={36} />
                            Reportes Generales
                        </h1>
                        <p className="text-gray-600 mt-2">
                            Análisis y reportes del sistema
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={() => setMostrarFiltros(!mostrarFiltros)}
                            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                        >
                            <Filter size={18} />
                            Filtros
                        </button>
                        <button
                            onClick={() => handleExportar('pdf')}
                            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                        >
                            <Download size={18} />
                            PDF
                        </button>
                        <button
                            onClick={() => handleExportar('excel')}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                        >
                            <Download size={18} />
                            Excel
                        </button>
                        <button
                            onClick={handleEnviarEmail}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        >
                            <Mail size={18} />
                            Enviar
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 border-b">
                    {tabs.map(tab => {
                        const Icon = tab.icono;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setTipoReporte(tab.id)}
                                className={`flex items-center gap-2 px-6 py-3 font-medium border-b-2 transition ${
                                    tipoReporte === tab.id
                                        ? 'border-blue-600 text-blue-600'
                                        : 'border-transparent text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                <Icon size={18} />
                                {tab.nombre}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Filtros */}
            {mostrarFiltros && (
                <div className="mb-6">
                    <FiltrosReporte
                        filtros={filtros}
                        onChange={setFiltros}
                        tipoReporte={tipoReporte}
                    />
                </div>
            )}

            {/* Contenido según tab */}
            {loading ? (
                <div className="text-center py-12">
                    <BarChart3 className="animate-spin mx-auto mb-4 text-gray-400" size={48} />
                    <p className="text-gray-500">Cargando reportes...</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {tipoReporte === 'ventas' && (
                        <ReporteVentas resumen={resumen} filtros={filtros} />
                    )}
                    {tipoReporte === 'productos' && (
                        <ReporteProductos resumen={resumen} filtros={filtros} />
                    )}
                    {tipoReporte === 'comisiones' && (
                        <ReporteComisiones resumen={resumen} filtros={filtros} />
                    )}
                    {tipoReporte === 'margen' && (
                        <ReporteMargen resumen={resumen} filtros={filtros} />
                    )}
                </div>
            )}
        </div>
    );
};

// ============================================
// SUB-COMPONENTE: REPORTE DE VENTAS
// ============================================
const ReporteVentas = ({ resumen, filtros }) => {
    if (!resumen || !resumen.resumen_diario) return null;

    // Calcular totales
    const totales = resumen.resumen_diario.reduce((acc, dia) => ({
        ventas: acc.ventas + dia.total_ventas,
        ingresos: acc.ingresos + parseFloat(dia.ingresos_totales),
        utilidad: acc.utilidad + parseFloat(dia.utilidad_estimada || 0),
        clientes: acc.clientes + dia.clientes_unicos
    }), { ventas: 0, ingresos: 0, utilidad: 0, clientes: 0 });

    const margenPromedio = totales.ingresos > 0
        ? ((totales.utilidad / totales.ingresos) * 100).toFixed(1)
        : 0;

    return (
        <>
            {/* Estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <TarjetaEstadistica
                    titulo="Total Ventas"
                    valor={totales.ventas}
                    icono={FileText}
                    color="blue"
                />
                <TarjetaEstadistica
                    titulo="Ingresos Totales"
                    valor={`S/ ${totales.ingresos.toFixed(2)}`}
                    icono={DollarSign}
                    color="green"
                />
                <TarjetaEstadistica
                    titulo="Utilidad Estimada"
                    valor={`S/ ${totales.utilidad.toFixed(2)}`}
                    icono={TrendingUp}
                    color="purple"
                />
                <TarjetaEstadistica
                    titulo="Clientes Únicos"
                    valor={totales.clientes}
                    icono={Users}
                    color="orange"
                    detalle={`Margen: ${margenPromedio}%`}
                />
            </div>

            {/* Gráfico */}
            <div className="bg-white border rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Evolución de Ventas</h3>
                <GraficoVentas datos={resumen.resumen_diario} />
            </div>

            {/* Ventas por vendedor */}
            {resumen.ventas_por_vendedor && resumen.ventas_por_vendedor.length > 0 && (
                <div className="bg-white border rounded-lg p-6">
                    <h3 className="text-lg font-semibold mb-4">Ventas por Vendedor</h3>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Vendedor
                                    </th>
                                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                                        Ventas
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                                        Monto
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                                        Ticket Prom.
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {resumen.ventas_por_vendedor.map((vendedor, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                            {vendedor.vendedor}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-center">
                                            {vendedor.total_ventas}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-right font-medium">
                                            S/ {parseFloat(vendedor.monto_vendido).toFixed(2)}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-right">
                                            S/ {parseFloat(vendedor.ticket_promedio).toFixed(2)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </>
    );
};

// ============================================
// SUB-COMPONENTE: REPORTE DE PRODUCTOS
// ============================================
const ReporteProductos = ({ resumen, filtros }) => {
    if (!resumen || !resumen.top_productos) return null;

    return (
        <>
            <div className="bg-white border rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Top 10 Productos Más Vendidos</h3>
                <GraficoProductos datos={resumen.top_productos} />
            </div>

            <div className="bg-white border rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Detalle de Productos</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    Producto
                                </th>
                                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                                    Cantidad
                                </th>
                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                                    Total Vendido
                                </th>
                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                                    Utilidad
                                </th>
                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                                    Margen
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {resumen.top_productos.map((producto, index) => (
                                <tr key={index} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 text-sm">
                                        <div>
                                            <p className="font-medium text-gray-900">{producto.descripcion}</p>
                                            <p className="text-xs text-gray-500">{producto.codigo}</p>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-center font-medium">
                                        {parseFloat(producto.cantidad_vendida).toFixed(0)}
                                    </td>
                                    <td className="px-4 py-3 text-sm text-right font-medium">
                                        S/ {parseFloat(producto.total_vendido).toFixed(2)}
                                    </td>
                                    <td className="px-4 py-3 text-sm text-right text-green-600 font-medium">
                                        S/ {parseFloat(producto.utilidad).toFixed(2)}
                                    </td>
                                    <td className="px-4 py-3 text-sm text-right">
                                        <span className={`font-medium ${
                                            parseFloat(producto.margen_porcentaje) >= 40 ? 'text-green-600' :
                                            parseFloat(producto.margen_porcentaje) >= 20 ? 'text-yellow-600' :
                                            'text-red-600'
                                        }`}>
                                            {parseFloat(producto.margen_porcentaje).toFixed(1)}%
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
};

// ============================================
// SUB-COMPONENTE: REPORTE DE COMISIONES
// ============================================
const ReporteComisiones = ({ resumen, filtros }) => {
    // Implementación del reporte de comisiones
    return (
        <div className="bg-white border rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Comisiones por Vendedor</h3>
            <p className="text-gray-600">Seleccione un periodo para ver las comisiones</p>
        </div>
    );
};

// ============================================
// SUB-COMPONENTE: REPORTE DE MARGEN
// ============================================
const ReporteMargen = ({ resumen, filtros }) => {
    // Implementación del reporte de margen
    return (
        <div className="bg-white border rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Análisis de Margen de Contribución</h3>
            <p className="text-gray-600">Análisis de rentabilidad por producto</p>
        </div>
    );
};

export default ReportesPage;
