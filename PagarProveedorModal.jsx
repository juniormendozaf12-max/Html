// ============================================
// COMPONENTE: MODAL PAGAR PROVEEDOR
// ============================================

import React, { useState, useEffect } from 'react';
import { X, FileText, DollarSign } from 'lucide-react';
import axios from 'axios';

const PagarProveedorModal = ({ isOpen, onClose, compra, sesionId, onSuccess }) => {
    const [formData, setFormData] = useState({
        sesion_caja_id: sesionId,
        compra_id: '',
        monto_pagado: '',
        medio_pago: 'EFECTIVO',
        referencia_pago: '',
        observaciones: ''
    });

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [pagoTotal, setPagoTotal] = useState(true);

    useEffect(() => {
        if (compra && sesionId) {
            setFormData({
                sesion_caja_id: sesionId,
                compra_id: compra.id,
                monto_pagado: compra.saldo_pendiente,
                medio_pago: 'EFECTIVO',
                referencia_pago: '',
                observaciones: ''
            });
            setPagoTotal(true);
        }
    }, [compra, sesionId]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (name === 'monto_pagado') {
            setPagoTotal(parseFloat(value) === parseFloat(compra.saldo_pendiente));
        }

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: null }));
        }
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.monto_pagado || parseFloat(formData.monto_pagado) <= 0) {
            newErrors.monto_pagado = 'El monto debe ser mayor a 0';
        }

        if (parseFloat(formData.monto_pagado) > parseFloat(compra.saldo_pendiente)) {
            newErrors.monto_pagado = 'El monto no puede exceder el saldo pendiente';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) return;

        setLoading(true);
        try {
            await axios.post('/api/tesoreria/pagar-proveedor', formData);

            onSuccess();
        } catch (error) {
            console.error('Error al pagar proveedor:', error);
            setErrors({ submit: error.response?.data?.error || 'Error al registrar el pago' });
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !compra) return null;

    const mediosPago = [
        { value: 'EFECTIVO', label: 'Efectivo' },
        { value: 'TARJETA', label: 'Tarjeta' },
        { value: 'TRANSFERENCIA', label: 'Transferencia' },
        { value: 'YAPE', label: 'Yape' },
        { value: 'PLIN', label: 'Plin' },
        { value: 'CHEQUE', label: 'Cheque' }
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <FileText className="text-blue-600" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900">
                                Pagar a Proveedor
                            </h2>
                            <p className="text-sm text-gray-500">
                                {compra.tipo_documento} {compra.serie}-{compra.numero}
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
                    {/* Error general */}
                    {errors.submit && (
                        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                            {errors.submit}
                        </div>
                    )}

                    {/* Información de la Compra */}
                    <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                        <h3 className="font-semibold text-gray-700 mb-3">Información de la Compra</h3>

                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Proveedor:</span>
                            <span className="font-medium">
                                {compra.proveedor?.razon_social}
                            </span>
                        </div>

                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Fecha Emisión:</span>
                            <span className="font-medium">
                                {new Date(compra.fecha_emision).toLocaleDateString('es-PE')}
                            </span>
                        </div>

                        {compra.fecha_vencimiento && (
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Vencimiento:</span>
                                <span className="font-medium">
                                    {new Date(compra.fecha_vencimiento).toLocaleDateString('es-PE')}
                                </span>
                            </div>
                        )}

                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Total:</span>
                            <span className="font-medium">
                                S/ {parseFloat(compra.total).toFixed(2)}
                            </span>
                        </div>

                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Pagado:</span>
                            <span className="font-medium text-green-600">
                                S/ {parseFloat(compra.monto_pagado || 0).toFixed(2)}
                            </span>
                        </div>

                        <div className="border-t pt-2 mt-2">
                            <div className="flex justify-between">
                                <span className="font-semibold text-gray-700">Saldo Pendiente:</span>
                                <span className="font-bold text-lg text-red-600">
                                    S/ {parseFloat(compra.saldo_pendiente).toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Opciones de Pago */}
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                setFormData(prev => ({
                                    ...prev,
                                    monto_pagado: compra.saldo_pendiente
                                }));
                                setPagoTotal(true);
                            }}
                            className={`flex-1 px-4 py-2 rounded-lg border-2 transition ${
                                pagoTotal
                                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                                    : 'border-gray-300 text-gray-700 hover:border-gray-400'
                            }`}
                        >
                            Pago Total
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setFormData(prev => ({
                                    ...prev,
                                    monto_pagado: ''
                                }));
                                setPagoTotal(false);
                            }}
                            className={`flex-1 px-4 py-2 rounded-lg border-2 transition ${
                                !pagoTotal
                                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                                    : 'border-gray-300 text-gray-700 hover:border-gray-400'
                            }`}
                        >
                            Pago Parcial
                        </button>
                    </div>

                    {/* Monto a Pagar */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Monto a Pagar <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-gray-500">S/</span>
                            <input
                                type="number"
                                name="monto_pagado"
                                value={formData.monto_pagado}
                                onChange={handleChange}
                                step="0.01"
                                min="0.01"
                                placeholder="0.00"
                                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                    errors.monto_pagado ? 'border-red-500' : 'border-gray-300'
                                }`}
                            />
                        </div>
                        {errors.monto_pagado && (
                            <p className="mt-1 text-sm text-red-500">{errors.monto_pagado}</p>
                        )}

                        {!pagoTotal && parseFloat(formData.monto_pagado) > 0 && (
                            <p className="mt-2 text-sm text-gray-600">
                                Saldo restante: S/ {(parseFloat(compra.saldo_pendiente) - parseFloat(formData.monto_pagado)).toFixed(2)}
                            </p>
                        )}
                    </div>

                    {/* Medio de Pago */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Medio de Pago
                            </label>
                            <select
                                name="medio_pago"
                                value={formData.medio_pago}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                {mediosPago.map(medio => (
                                    <option key={medio.value} value={medio.value}>
                                        {medio.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Referencia de Pago
                            </label>
                            <input
                                type="text"
                                name="referencia_pago"
                                value={formData.referencia_pago}
                                onChange={handleChange}
                                placeholder="Nro. operación"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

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
                            placeholder="Comentarios adicionales (opcional)"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            <DollarSign size={18} />
                            {loading ? 'Registrando...' : 'Registrar Pago'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PagarProveedorModal;
