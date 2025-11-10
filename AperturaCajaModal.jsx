// ============================================
// COMPONENTE: MODAL DE APERTURA DE CAJA
// ============================================

import React, { useState, useEffect } from 'react';
import { X, DollarSign } from 'lucide-react';
import axios from 'axios';

const AperturaCajaModal = ({ isOpen, onClose, onSubmit }) => {
    const [formData, setFormData] = useState({
        caja_id: '',
        monto_apertura: '',
        observaciones: ''
    });

    const [cajas, setCajas] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isOpen) {
            cargarCajas();
        }
    }, [isOpen]);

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

        // Limpiar error del campo
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: null
            }));
        }
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.caja_id) {
            newErrors.caja_id = 'Debes seleccionar una caja';
        }

        if (!formData.monto_apertura) {
            newErrors.monto_apertura = 'El monto de apertura es requerido';
        } else if (parseFloat(formData.monto_apertura) < 0) {
            newErrors.monto_apertura = 'El monto no puede ser negativo';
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
            // Guardar caja seleccionada en localStorage
            localStorage.setItem('caja_id', formData.caja_id);

            // Limpiar formulario
            setFormData({
                caja_id: '',
                monto_apertura: '',
                observaciones: ''
            });
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                            <DollarSign className="text-green-600" size={24} />
                        </div>
                        <h2 className="text-xl font-semibold text-gray-900">
                            Abrir Caja
                        </h2>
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
                    {/* Seleccionar Caja */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Caja <span className="text-red-500">*</span>
                        </label>
                        <select
                            name="caja_id"
                            value={formData.caja_id}
                            onChange={handleChange}
                            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                                errors.caja_id ? 'border-red-500' : 'border-gray-300'
                            }`}
                        >
                            <option value="">Seleccionar caja...</option>
                            {cajas.map(caja => (
                                <option key={caja.id} value={caja.id}>
                                    {caja.nombre}
                                </option>
                            ))}
                        </select>
                        {errors.caja_id && (
                            <p className="mt-1 text-sm text-red-500">{errors.caja_id}</p>
                        )}
                    </div>

                    {/* Monto de Apertura */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Monto de Apertura <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-gray-500">S/</span>
                            <input
                                type="number"
                                name="monto_apertura"
                                value={formData.monto_apertura}
                                onChange={handleChange}
                                step="0.01"
                                min="0"
                                placeholder="0.00"
                                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                                    errors.monto_apertura ? 'border-red-500' : 'border-gray-300'
                                }`}
                            />
                        </div>
                        {errors.monto_apertura && (
                            <p className="mt-1 text-sm text-red-500">{errors.monto_apertura}</p>
                        )}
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
                            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Abriendo...' : 'Abrir Caja'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AperturaCajaModal;
