// ============================================
// COMPONENTE: MODAL REGISTRO DE MOVIMIENTOS DE ALMACÉN
// ============================================

import React, { useState, useEffect } from 'react';
import {
    X,
    Package,
    ArrowDownCircle,
    ArrowUpCircle,
    AlertCircle,
    Loader
} from 'lucide-react';
import { useAlmacen } from '../hooks/useAlmacen';

const RegistrarMovimientoAlmacenModal = ({ isOpen, onClose, tipo = 'ENTRADA', onSuccess }) => {
    const { registrarMovimiento, loading } = useAlmacen();

    const [formData, setFormData] = useState({
        tipo_movimiento: '',
        producto_id: '',
        almacen_id: '1',
        cantidad: '',
        motivo: '',
        documento_referencia: '',
        costo_unitario: '',
        observaciones: ''
    });

    const [errores, setErrores] = useState({});
    const [productos, setProductos] = useState([]);
    const [loadingProductos, setLoadingProductos] = useState(false);

    // Tipos de movimientos según tipo
    const tiposEntrada = [
        { value: 'ENTRADA_COMPRA', label: 'Compra a Proveedor' },
        { value: 'ENTRADA_DEVOLUCION', label: 'Devolución de Cliente' },
        { value: 'ENTRADA_AJUSTE', label: 'Ajuste de Incremento' },
        { value: 'ENTRADA_TRANSFERENCIA', label: 'Recepción de Transferencia' }
    ];

    const tiposSalida = [
        { value: 'SALIDA_VENTA', label: 'Venta a Cliente' },
        { value: 'SALIDA_DEVOLUCION', label: 'Devolución a Proveedor' },
        { value: 'SALIDA_AJUSTE', label: 'Ajuste de Decremento' },
        { value: 'SALIDA_TRANSFERENCIA', label: 'Envío de Transferencia' },
        { value: 'SALIDA_MERMA', label: 'Merma o Pérdida' }
    ];

    const tiposMovimiento = tipo === 'ENTRADA' ? tiposEntrada : tiposSalida;

    useEffect(() => {
        if (isOpen) {
            cargarProductos();
            setFormData({
                ...formData,
                tipo_movimiento: tiposMovimiento[0].value
            });
        }
    }, [isOpen, tipo]);

    const cargarProductos = async () => {
        setLoadingProductos(true);
        try {
            // Aquí deberías cargar los productos desde tu API
            const response = await fetch('/api/productos');
            const data = await response.json();
            setProductos(data.data || []);
        } catch (error) {
            console.error('Error al cargar productos:', error);
            // Datos de ejemplo para desarrollo
            setProductos([
                { id: 1, codigo: 'MON001', descripcion: 'Montura Ray-Ban Classic', stock_actual: 25 },
                { id: 2, codigo: 'SOL001', descripcion: 'Lentes de Sol Aviator', stock_actual: 15 },
                { id: 3, codigo: 'LUN001', descripcion: 'Lunas Transitions', stock_actual: 0 }
            ]);
        } finally {
            setLoadingProductos(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Limpiar error del campo
        if (errores[name]) {
            setErrores(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validate = () => {
        const nuevosErrores = {};

        if (!formData.tipo_movimiento) {
            nuevosErrores.tipo_movimiento = 'Seleccione el tipo de movimiento';
        }

        if (!formData.producto_id) {
            nuevosErrores.producto_id = 'Seleccione un producto';
        }

        if (!formData.almacen_id) {
            nuevosErrores.almacen_id = 'Seleccione un almacén';
        }

        if (!formData.cantidad || parseFloat(formData.cantidad) <= 0) {
            nuevosErrores.cantidad = 'La cantidad debe ser mayor a 0';
        }

        if (tipo === 'SALIDA') {
            const producto = productos.find(p => p.id === parseInt(formData.producto_id));
            if (producto && parseFloat(formData.cantidad) > parseFloat(producto.stock_actual)) {
                nuevosErrores.cantidad = `Stock insuficiente. Disponible: ${producto.stock_actual}`;
            }
        }

        if (formData.tipo_movimiento === 'ENTRADA_COMPRA' && (!formData.costo_unitario || parseFloat(formData.costo_unitario) <= 0)) {
            nuevosErrores.costo_unitario = 'El costo unitario es requerido para compras';
        }

        if (!formData.motivo || formData.motivo.trim().length < 5) {
            nuevosErrores.motivo = 'El motivo debe tener al menos 5 caracteres';
        }

        setErrores(nuevosErrores);
        return Object.keys(nuevosErrores).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) {
            return;
        }

        try {
            const datos = {
                ...formData,
                cantidad: parseFloat(formData.cantidad),
                costo_unitario: formData.costo_unitario ? parseFloat(formData.costo_unitario) : null,
                producto_id: parseInt(formData.producto_id),
                almacen_id: parseInt(formData.almacen_id)
            };

            await registrarMovimiento(datos);

            // Limpiar formulario
            setFormData({
                tipo_movimiento: tiposMovimiento[0].value,
                producto_id: '',
                almacen_id: '1',
                cantidad: '',
                motivo: '',
                documento_referencia: '',
                costo_unitario: '',
                observaciones: ''
            });
            setErrores({});

            if (onSuccess) {
                onSuccess();
            }

            onClose();
        } catch (error) {
            const mensaje = error.response?.data?.mensaje || error.message;
            setErrores({ submit: mensaje });
        }
    };

    const handleClose = () => {
        setFormData({
            tipo_movimiento: tiposMovimiento[0].value,
            producto_id: '',
            almacen_id: '1',
            cantidad: '',
            motivo: '',
            documento_referencia: '',
            costo_unitario: '',
            observaciones: ''
        });
        setErrores({});
        onClose();
    };

    const productoSeleccionado = productos.find(p => p.id === parseInt(formData.producto_id));

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className={`p-6 border-b ${tipo === 'ENTRADA' ? 'bg-green-50' : 'bg-red-50'}`}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            {tipo === 'ENTRADA' ? (
                                <ArrowDownCircle className="text-green-600" size={28} />
                            ) : (
                                <ArrowUpCircle className="text-red-600" size={28} />
                            )}
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">
                                    Registrar {tipo === 'ENTRADA' ? 'Entrada' : 'Salida'} de Mercadería
                                </h2>
                                <p className="text-sm text-gray-600 mt-1">
                                    Complete los datos del movimiento de inventario
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={handleClose}
                            className="text-gray-400 hover:text-gray-600 transition"
                        >
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6">
                    {/* Error general */}
                    {errores.submit && (
                        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
                            <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={18} />
                            <p className="text-sm text-red-800">{errores.submit}</p>
                        </div>
                    )}

                    <div className="space-y-4">
                        {/* Tipo de Movimiento */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Tipo de Movimiento <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="tipo_movimiento"
                                value={formData.tipo_movimiento}
                                onChange={handleChange}
                                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                    errores.tipo_movimiento ? 'border-red-500' : 'border-gray-300'
                                }`}
                            >
                                {tiposMovimiento.map(tipo => (
                                    <option key={tipo.value} value={tipo.value}>
                                        {tipo.label}
                                    </option>
                                ))}
                            </select>
                            {errores.tipo_movimiento && (
                                <p className="text-red-500 text-xs mt-1">{errores.tipo_movimiento}</p>
                            )}
                        </div>

                        {/* Producto */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Producto <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="producto_id"
                                value={formData.producto_id}
                                onChange={handleChange}
                                disabled={loadingProductos}
                                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                    errores.producto_id ? 'border-red-500' : 'border-gray-300'
                                }`}
                            >
                                <option value="">Seleccione un producto</option>
                                {productos.map(producto => (
                                    <option key={producto.id} value={producto.id}>
                                        {producto.codigo} - {producto.descripcion} (Stock: {producto.stock_actual})
                                    </option>
                                ))}
                            </select>
                            {errores.producto_id && (
                                <p className="text-red-500 text-xs mt-1">{errores.producto_id}</p>
                            )}
                            {productoSeleccionado && tipo === 'SALIDA' && (
                                <p className="text-xs text-gray-600 mt-1">
                                    Stock actual: <strong>{productoSeleccionado.stock_actual}</strong> unidades
                                </p>
                            )}
                        </div>

                        {/* Almacén */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Almacén <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="almacen_id"
                                value={formData.almacen_id}
                                onChange={handleChange}
                                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                    errores.almacen_id ? 'border-red-500' : 'border-gray-300'
                                }`}
                            >
                                <option value="1">Almacén Principal</option>
                                <option value="2">Almacén Sucursal Centro</option>
                                <option value="3">Almacén Sucursal Norte</option>
                            </select>
                            {errores.almacen_id && (
                                <p className="text-red-500 text-xs mt-1">{errores.almacen_id}</p>
                            )}
                        </div>

                        {/* Cantidad y Costo */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Cantidad <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    name="cantidad"
                                    value={formData.cantidad}
                                    onChange={handleChange}
                                    step="0.01"
                                    min="0"
                                    placeholder="0.00"
                                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errores.cantidad ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                />
                                {errores.cantidad && (
                                    <p className="text-red-500 text-xs mt-1">{errores.cantidad}</p>
                                )}
                            </div>

                            {formData.tipo_movimiento === 'ENTRADA_COMPRA' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Costo Unitario (S/) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        name="costo_unitario"
                                        value={formData.costo_unitario}
                                        onChange={handleChange}
                                        step="0.01"
                                        min="0"
                                        placeholder="0.00"
                                        className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                            errores.costo_unitario ? 'border-red-500' : 'border-gray-300'
                                        }`}
                                    />
                                    {errores.costo_unitario && (
                                        <p className="text-red-500 text-xs mt-1">{errores.costo_unitario}</p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Documento Referencia */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Documento Referencia
                            </label>
                            <input
                                type="text"
                                name="documento_referencia"
                                value={formData.documento_referencia}
                                onChange={handleChange}
                                placeholder="Ej: F001-00123, GR001-00045"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        {/* Motivo */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Motivo <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                name="motivo"
                                value={formData.motivo}
                                onChange={handleChange}
                                rows={2}
                                placeholder="Describa brevemente el motivo del movimiento..."
                                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                    errores.motivo ? 'border-red-500' : 'border-gray-300'
                                }`}
                            />
                            {errores.motivo && (
                                <p className="text-red-500 text-xs mt-1">{errores.motivo}</p>
                            )}
                        </div>

                        {/* Observaciones */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Observaciones
                            </label>
                            <textarea
                                name="observaciones"
                                value={formData.observaciones}
                                onChange={handleChange}
                                rows={2}
                                placeholder="Información adicional (opcional)..."
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                    </div>

                    {/* Resumen */}
                    {formData.cantidad && formData.costo_unitario && (
                        <div className="mt-4 bg-blue-50 rounded-lg p-4">
                            <p className="text-sm text-gray-600">Valor Total del Movimiento</p>
                            <p className="text-2xl font-bold text-blue-600">
                                S/ {(parseFloat(formData.cantidad) * parseFloat(formData.costo_unitario)).toFixed(2)}
                            </p>
                        </div>
                    )}

                    {/* Botones */}
                    <div className="mt-6 flex gap-4">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className={`flex-1 px-6 py-3 rounded-lg transition font-medium flex items-center justify-center gap-2 ${
                                tipo === 'ENTRADA'
                                    ? 'bg-green-600 hover:bg-green-700 text-white'
                                    : 'bg-red-600 hover:bg-red-700 text-white'
                            } disabled:bg-gray-300 disabled:cursor-not-allowed`}
                        >
                            {loading ? (
                                <>
                                    <Loader className="animate-spin" size={20} />
                                    Procesando...
                                </>
                            ) : (
                                <>
                                    <Package size={20} />
                                    Registrar {tipo === 'ENTRADA' ? 'Entrada' : 'Salida'}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RegistrarMovimientoAlmacenModal;
