// ============================================
// COMPONENTE: GRÁFICO DE PRODUCTOS
// ============================================

import React from 'react';
import {
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Label
} from 'recharts';

const COLORS = [
    '#3b82f6', // blue
    '#10b981', // green
    '#f59e0b', // orange
    '#ef4444', // red
    '#8b5cf6', // purple
    '#ec4899', // pink
    '#14b8a6', // teal
    '#f97316', // orange-600
    '#6366f1', // indigo
    '#84cc16'  // lime
];

const GraficoProductos = ({ datos, tipo = 'barras' }) => {
    if (!datos || datos.length === 0) {
        return (
            <div className="text-center py-12 text-gray-500">
                No hay datos para mostrar
            </div>
        );
    }

    // Tomar solo los top 10
    const topProductos = datos.slice(0, 10);

    // Transformar datos para el gráfico
    const datosGrafico = topProductos.map(producto => ({
        nombre: producto.descripcion.length > 20
            ? producto.descripcion.substring(0, 20) + '...'
            : producto.descripcion,
        cantidad: parseFloat(producto.cantidad_vendida),
        total: parseFloat(producto.total_vendido),
        utilidad: parseFloat(producto.utilidad),
        margen: parseFloat(producto.margen_porcentaje)
    }));

    // Custom tooltip
    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
                    <p className="font-semibold text-gray-900 mb-2">{payload[0].payload.nombre}</p>
                    {payload.map((entry, index) => (
                        <p key={index} className="text-sm" style={{ color: entry.color }}>
                            {entry.name}: {
                                entry.name === 'Cantidad'
                                    ? entry.value.toFixed(0)
                                    : entry.name === 'Margen'
                                    ? `${entry.value.toFixed(1)}%`
                                    : `S/ ${entry.value.toFixed(2)}`
                            }
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    // Label personalizado para el gráfico de pastel
    const renderLabel = (entry) => {
        return `${entry.nombre} (${entry.percent.toFixed(0)}%)`;
    };

    if (tipo === 'pastel') {
        return (
            <ResponsiveContainer width="100%" height={400}>
                <PieChart>
                    <Pie
                        data={datosGrafico}
                        dataKey="total"
                        nameKey="nombre"
                        cx="50%"
                        cy="50%"
                        outerRadius={120}
                        label={renderLabel}
                        labelLine={true}
                    >
                        {datosGrafico.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        );
    }

    if (tipo === 'horizontal') {
        return (
            <ResponsiveContainer width="100%" height={400}>
                <BarChart
                    data={datosGrafico}
                    layout="vertical"
                    margin={{ left: 100 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis type="number" stroke="#666" style={{ fontSize: '12px' }} />
                    <YAxis
                        type="category"
                        dataKey="nombre"
                        stroke="#666"
                        style={{ fontSize: '11px' }}
                        width={120}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar
                        dataKey="cantidad"
                        name="Cantidad"
                        fill="#3b82f6"
                        radius={[0, 8, 8, 0]}
                    />
                </BarChart>
            </ResponsiveContainer>
        );
    }

    // Por defecto: gráfico de barras verticales
    return (
        <ResponsiveContainer width="100%" height={400}>
            <BarChart data={datosGrafico}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                    dataKey="nombre"
                    stroke="#666"
                    style={{ fontSize: '11px' }}
                    angle={-45}
                    textAnchor="end"
                    height={100}
                />
                <YAxis stroke="#666" style={{ fontSize: '12px' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar
                    dataKey="cantidad"
                    name="Cantidad"
                    fill="#3b82f6"
                    radius={[8, 8, 0, 0]}
                />
                <Bar
                    dataKey="utilidad"
                    name="Utilidad"
                    fill="#10b981"
                    radius={[8, 8, 0, 0]}
                />
            </BarChart>
        </ResponsiveContainer>
    );
};

export default GraficoProductos;
