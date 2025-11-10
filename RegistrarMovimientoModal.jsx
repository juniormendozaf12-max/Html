// ============================================
// COMPONENTE: MODAL DE REGISTRO DE MOVIMIENTO
// ============================================

import React, { useState, useEffect } from 'react';
import { X, ArrowUpCircle, ArrowDownCircle, ArrowRightLeft } from 'lucide-react';
import axios from 'axios';

const RegistrarMovimientoModal = ({ isOpen, onClose, sesionId, onSuccess }) => {
    const [formData, setFormData] = useState({
        sesion_caja_id: sesionId,
        tipo_movimiento: 'INGRESO',
        monto: '',
        medio_pago: 'EFECTIVO',
        referencia_pago: '',
        concepto: '',
        descripcion: '',
        documento_referencia: '',
        caja_destino_id: ''
    });

    const [cajas, setCajas] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isOpen) {
            setFormData(prev => ({ ...prev, sesion_caja_id: sesionId }));
            cargarCajas();
        }
    }, [isOpen, sesionId]);

    const cargarCajas = async () => {
        try {
            const response = await axios.get('/api/cajas');
            setCajas(response.data.cajas || []);
        } catch (error) {
            console.error('Error al cargar cajas:', error);
        }
    };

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

        if (!formData.tipo_movimiento) {
            newErrors.tipo_movimiento = 'El tipo de movimiento es requerido';
        }

        if (!formData.monto || parseFloat(formData.monto) <= 0) {
            newErrors.monto = 'El monto debe ser mayor a 0';
        }

        if (!formData.concepto) {
            newErrors.concepto = 'El concepto es requerido';
        }

        if (formData.tipo_movimiento === 'TRANSFERENCIA_SALIDA' && !formData.caja_destino_id) {
            newErrors.caja_destino_id = 'Debes seleccionar la caja destino';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) return;

        setLoading(true);
        try {
            await axios.post('/api/tesoreria/movimiento', formData);

            // Limpiar formulario
            setFormData({
                sesion_caja_id: sesionId,
                tipo_movimiento: 'INGRESO',
                monto: '',
                medio_pago: 'EFECTIVO',
                referencia_pago: '',
                concepto: '',
                descripcion: '',
                documento_referencia: '',
                caja_destino_id: ''
            });

            onSuccess();
            onClose();
        } catch (error) {
            console.error('Error al registrar movimiento:', error);
            setErrors({ submit: error.response?.data?.error || 'Error al registrar el movimiento' });
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const tiposMovimiento = [
        { value: 'INGRESO', label: 'Ingreso', icon: ArrowUpCircle, color: 'green' },
        { value: 'EGRESO', label: 'Egreso', icon: ArrowDownCircle, color: 'red' },
        { value: 'TRANSFERENCIA_SALIDA', label: 'Transferencia', icon: ArrowRightLeft, color: 'blue' }
    ];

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
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white">
                    <h2 className="text-xl font-semibold text-gray-900">
                        Registrar Movimiento
                    </h2>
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

                    {/* Tipo de Movimiento */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                            Tipo de Movimiento <span className="text-red-500">*</span>
                        </label>
                        <div className="grid grid-cols-3 gap-3">
                            {tiposMovimiento.map((tipo) => {
                                const Icon = tipo.icon;
                                const isSelected = formData.tipo_movimiento === tipo.value;

                                return (
                                    <button
                                        key={tipo.value}
                                        type="button"
                                        onClick={() => setFormData(prev => ({ ...prev, tipo_movimiento: tipo.value }))}
                                        className={`p-4 rounded-lg border-2 transition flex flex-col items-center gap-2 ${
                                            isSelected
                                                ? `border-${tipo.color}-500 bg-${tipo.color}-50`
                                                : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                    >
                                        <Icon className={isSelected ? `text-${tipo.color}-600` : 'text-gray-400'} size={24} />
                                        <span className={`text-sm font-medium ${isSelected ? `text-${tipo.color}-700` : 'text-gray-600'}`}>
                                            {tipo.label}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Monto */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Monto <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-gray-500">S/</span>
                            <input
                                type="number"
                                name="monto"
                                value={formData.monto}
                                onChange={handleChange}
                                step="0.01"
                                min="0.01"
                                placeholder="0.00"
                                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                    errors.monto ? 'border-red-500' : 'border-gray-300'
                                }`}
                            />
                        </div>
                        {errors.monto && (
                            <p className="mt-1 text-sm text-red-500">{errors.monto}</p>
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
                                placeholder="Nro. operación, etc."
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    {/* Caja Destino (solo para transferencias) */}
                    {formData.tipo_movimiento === 'TRANSFERENCIA_SALIDA' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Caja Destino <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="caja_destino_id"
                                value={formData.caja_destino_id}
                                onChange={handleChange}
                                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                    errors.caja_destino_id ? 'border-red-500' : 'border-gray-300'
                                }`}
                            >
                                <option value="">Seleccionar caja destino...</option>
                                {cajas.map(caja => (
                                    <option key={caja.id} value={caja.id}>
                                        {caja.nombre}
                                    </option>
                                ))}
                            </select>
                            {errors.caja_destino_id && (
                                <p className="mt-1 text-sm text-red-500">{errors.caja_destino_id}</p>
                            )}
                        </div>
                    )}

                    {/* Concepto */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Concepto <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="concepto"
                            value={formData.concepto}
                            onChange={handleChange}
                            placeholder="Describe el motivo del movimiento"
                            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                errors.concepto ? 'border-red-500' : 'border-gray-300'
                            }`}
                        />
                        {errors.concepto && (
                            <p className="mt-1 text-sm text-red-500">{errors.concepto}</p>
                        )}
                    </div>

                    {/* Descripción */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Descripción (Opcional)
                        </label>
                        <textarea
                            name="descripcion"
                            value={formData.descripcion}
                            onChange={handleChange}
                            rows="3"
                            placeholder="Información adicional"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Documento de Referencia */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Documento de Referencia
                        </label>
                        <input
                            type="text"
                            name="documento_referencia"
                            value={formData.documento_referencia}
                            onChange={handleChange}
                            placeholder="Nro. factura, boleta, etc."
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Botones */}
                    <div className="flex gap-3 pt-4 sticky bottom-0 bg-white border-t -mx-6 px-6 py-4">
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
                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Registrando...' : 'Registrar Movimiento'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RegistrarMovimientoModal;
