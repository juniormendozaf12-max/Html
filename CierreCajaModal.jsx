// ============================================
// COMPONENTE: MODAL DE CIERRE DE CAJA
// ============================================

import React, { useState, useEffect } from 'react';
import { X, DollarSign, AlertTriangle, CheckCircle } from 'lucide-react';

const CierreCajaModal = ({ isOpen, onClose, onSubmit, sesion }) => {
    const [formData, setFormData] = useState({
        sesion_id: '',
        saldo_real: '',
        observaciones: ''
    });

    const [diferencia, setDiferencia] = useState(0);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (sesion) {
            setFormData(prev => ({
                ...prev,
                sesion_id: sesion.id
            }));
        }
    }, [sesion]);

    useEffect(() => {
        if (formData.saldo_real && sesion) {
            const diff = parseFloat(formData.saldo_real) - parseFloat(sesion.saldo_esperado);
            setDiferencia(diff);
        }
    }, [formData.saldo_real, sesion]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: null
            }));
        }
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.saldo_real) {
            newErrors.saldo_real = 'El saldo real es requerido';
        } else if (parseFloat(formData.saldo_real) < 0) {
            newErrors.saldo_real = 'El saldo no puede ser negativo';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) return;

        setLoading(true);
        try {
            await onSubmit(formData);
            setFormData({
                sesion_id: '',
                saldo_real: '',
                observaciones: ''
            });
            setDiferencia(0);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !sesion) return null;

    const cuadrada = Math.abs(diferencia) < 0.01;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-100 rounded-lg">
                            <DollarSign className="text-red-600" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900">
                                Cerrar Caja
                            </h2>
                            <p className="text-sm text-gray-500">
                                Sesión: {sesion.codigo}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Body */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Resumen de Caja */}
                    <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                        <h3 className="font-semibold text-gray-700 mb-3">Resumen de la Sesión</h3>

                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Monto Apertura:</span>
                            <span className="font-medium">S/ {parseFloat(sesion.monto_apertura).toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Total Ingresos:</span>
                            <span className="font-medium text-green-600">
                                + S/ {parseFloat(sesion.total_ingresos).toFixed(2)}
                            </span>
                        </div>

                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Total Egresos:</span>
                            <span className="font-medium text-red-600">
                                - S/ {parseFloat(sesion.total_egresos).toFixed(2)}
                            </span>
                        </div>

                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Total Cobros:</span>
                            <span className="font-medium text-green-600">
                                + S/ {parseFloat(sesion.total_cobros).toFixed(2)}
                            </span>
                        </div>

                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Total Pagos:</span>
                            <span className="font-medium text-red-600">
                                - S/ {parseFloat(sesion.total_pagos).toFixed(2)}
                            </span>
                        </div>

                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Total Ventas:</span>
                            <span className="font-medium text-green-600">
                                + S/ {parseFloat(sesion.total_ventas).toFixed(2)}
                            </span>
                        </div>

                        <div className="border-t pt-2 mt-2">
                            <div className="flex justify-between">
                                <span className="font-semibold text-gray-700">Saldo Esperado:</span>
                                <span className="font-bold text-lg text-blue-600">
                                    S/ {parseFloat(sesion.saldo_esperado).toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Saldo Real */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Saldo Real en Caja <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-gray-500">S/</span>
                            <input
                                type="number"
                                name="saldo_real"
                                value={formData.saldo_real}
                                onChange={handleChange}
                                step="0.01"
                                min="0"
                                placeholder="0.00"
                                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 ${
                                    errors.saldo_real ? 'border-red-500' : 'border-gray-300'
                                }`}
                            />
                        </div>
                        {errors.saldo_real && (
                            <p className="mt-1 text-sm text-red-500">{errors.saldo_real}</p>
                        )}
                    </div>

                    {/* Diferencia */}
                    {formData.saldo_real && (
                        <div className={`p-4 rounded-lg flex items-center gap-3 ${
                            cuadrada
                                ? 'bg-green-50 border border-green-200'
                                : 'bg-yellow-50 border border-yellow-200'
                        }`}>
                            {cuadrada ? (
                                <CheckCircle className="text-green-600" size={24} />
                            ) : (
                                <AlertTriangle className="text-yellow-600" size={24} />
                            )}
                            <div>
                                <p className={`font-semibold ${
                                    cuadrada ? 'text-green-800' : 'text-yellow-800'
                                }`}>
                                    {cuadrada ? 'Caja Cuadrada' : 'Diferencia Detectada'}
                                </p>
                                <p className={`text-sm ${
                                    cuadrada ? 'text-green-600' : 'text-yellow-600'
                                }`}>
                                    {diferencia >= 0 ? 'Sobrante' : 'Faltante'}: S/ {Math.abs(diferencia).toFixed(2)}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Observaciones */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Observaciones
                        </label>
                        <textarea
                            name="observaciones"
                            value={formData.observaciones}
                            onChange={handleChange}
                            rows="3"
                            placeholder="Comentarios sobre el cierre (opcional)"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                        />
                    </div>

                    {/* Botones */}
                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Cerrando...' : 'Cerrar Caja'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CierreCajaModal;
