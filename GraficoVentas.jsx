// ============================================
// COMPONENTE: GRÁFICO DE VENTAS
// ============================================

import React from 'react';
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Area,
    AreaChart
} from 'recharts';

const GraficoVentas = ({ datos, tipo = 'area' }) => {
    if (!datos || datos.length === 0) {
        return (
            <div className="text-center py-12 text-gray-500">
                No hay datos para mostrar
            </div>
        );
    }

    // Transformar datos para el gráfico
    const datosGrafico = datos.map(dia => ({
        fecha: new Date(dia.fecha).toLocaleDateString('es-PE', {
            day: '2-digit',
            month: '2-digit'
        }),
        ventas: dia.total_ventas,
        ingresos: parseFloat(dia.ingresos_totales),
        utilidad: parseFloat(dia.utilidad_estimada || 0),
        clientes: dia.clientes_unicos
    }));

    // Custom tooltip
    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
                    <p className="font-semibold text-gray-900 mb-2">{label}</p>
                    {payload.map((entry, index) => (
                        <p key={index} className="text-sm" style={{ color: entry.color }}>
                            {entry.name}: {
                                entry.name === 'Ventas' || entry.name === 'Clientes'
                                    ? entry.value
                                    : `S/ ${entry.value.toFixed(2)}`
                            }
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    if (tipo === 'lineas') {
        return (
            <ResponsiveContainer width="100%" height={400}>
                <LineChart data={datosGrafico}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                        dataKey="fecha"
                        stroke="#666"
                        style={{ fontSize: '12px' }}
                    />
                    <YAxis
                        stroke="#666"
                        style={{ fontSize: '12px' }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line
                        type="monotone"
                        dataKey="ventas"
                        name="Ventas"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        dot={{ fill: '#3b82f6', r: 4 }}
                        activeDot={{ r: 6 }}
                    />
                    <Line
                        type="monotone"
                        dataKey="ingresos"
                        name="Ingresos"
                        stroke="#10b981"
                        strokeWidth={2}
                        dot={{ fill: '#10b981', r: 4 }}
                    />
                    <Line
                        type="monotone"
                        dataKey="utilidad"
                        name="Utilidad"
                        stroke="#8b5cf6"
                        strokeWidth={2}
                        dot={{ fill: '#8b5cf6', r: 4 }}
                    />
                </LineChart>
            </ResponsiveContainer>
        );
    }

    if (tipo === 'barras') {
        return (
            <ResponsiveContainer width="100%" height={400}>
                <BarChart data={datosGrafico}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                        dataKey="fecha"
                        stroke="#666"
                        style={{ fontSize: '12px' }}
                    />
                    <YAxis
                        stroke="#666"
                        style={{ fontSize: '12px' }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar dataKey="ventas" name="Ventas" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="clientes" name="Clientes" fill="#f59e0b" radius={[8, 8, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        );
    }

    // Por defecto: gráfico de área
    return (
        <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={datosGrafico}>
                <defs>
                    <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorUtilidad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                    dataKey="fecha"
                    stroke="#666"
                    style={{ fontSize: '12px' }}
                />
                <YAxis
                    stroke="#666"
                    style={{ fontSize: '12px' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Area
                    type="monotone"
                    dataKey="ingresos"
                    name="Ingresos"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorIngresos)"
                />
                <Area
                    type="monotone"
                    dataKey="utilidad"
                    name="Utilidad"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorUtilidad)"
                />
            </AreaChart>
        </ResponsiveContainer>
    );
};

export default GraficoVentas;
