// ============================================
// COMPONENTE: MODAL COBRAR VENTA
// ============================================

import React, { useState, useEffect } from 'react';
import { X, Receipt, DollarSign } from 'lucide-react';
import axios from 'axios';

const CobrarVentaModal = ({ isOpen, onClose, venta, sesionId, onSuccess }) => {
    const [formData, setFormData] = useState({
        sesion_caja_id: sesionId,
        venta_id: '',
        monto_cobrado: '',
        medio_pago: 'EFECTIVO',
        referencia_pago: '',
        observaciones: ''
    });

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (venta && sesionId) {
            setFormData({
                sesion_caja_id: sesionId,
                venta_id: venta.id,
                monto_cobrado: venta.total,
                medio_pago: 'EFECTIVO',
                referencia_pago: '',
                observaciones: ''
            });
        }
    }, [venta, sesionId]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: null }));
        }
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.monto_cobrado || parseFloat(formData.monto_cobrado) <= 0) {
            newErrors.monto_cobrado = 'El monto debe ser mayor a 0';
        }

        if (parseFloat(formData.monto_cobrado) > parseFloat(venta.total)) {
            newErrors.monto_cobrado = 'El monto no puede exceder el total de la venta';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) return;

        setLoading(true);
        try {
            await axios.post('/api/tesoreria/cobrar-venta', formData);

            onSuccess();
        } catch (error) {
            console.error('Error al cobrar venta:', error);
            setErrors({ submit: error.response?.data?.error || 'Error al registrar el cobro' });
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !venta) return null;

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
                        <div className="p-2 bg-green-100 rounded-lg">
                            <Receipt className="text-green-600" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900">
                                Cobrar Venta
                            </h2>
                            <p className="text-sm text-gray-500">
                                {venta.tipo_documento} {venta.serie}-{venta.numero}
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

                    {/* Información de la Venta */}
                    <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                        <h3 className="font-semibold text-gray-700 mb-3">Información de la Venta</h3>

                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Cliente:</span>
                            <span className="font-medium">
                                {venta.cliente?.nombres} {venta.cliente?.apellidos}
                            </span>
                        </div>

                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Fecha Emisión:</span>
                            <span className="font-medium">
                                {new Date(venta.fecha_emision).toLocaleDateString('es-PE')}
                            </span>
                        </div>

                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Tipo de Pago:</span>
                            <span className={`font-medium ${
                                venta.tipo_pago === 'CREDITO' ? 'text-orange-600' : 'text-green-600'
                            }`}>
                                {venta.tipo_pago}
                            </span>
                        </div>

                        <div className="border-t pt-2 mt-2">
                            <div className="flex justify-between">
                                <span className="font-semibold text-gray-700">Total a Cobrar:</span>
                                <span className="font-bold text-lg text-green-600">
                                    S/ {parseFloat(venta.total).toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Monto a Cobrar */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Monto a Cobrar <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-gray-500">S/</span>
                            <input
                                type="number"
                                name="monto_cobrado"
                                value={formData.monto_cobrado}
                                onChange={handleChange}
                                step="0.01"
                                min="0.01"
                                placeholder="0.00"
                                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                                    errors.monto_cobrado ? 'border-red-500' : 'border-gray-300'
                                }`}
                            />
                        </div>
                        {errors.monto_cobrado && (
                            <p className="mt-1 text-sm text-red-500">{errors.monto_cobrado}</p>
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
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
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
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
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
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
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
                            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            <DollarSign size={18} />
                            {loading ? 'Registrando...' : 'Cobrar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CobrarVentaModal;
