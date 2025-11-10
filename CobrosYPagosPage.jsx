// ============================================
// PÁGINA: COBROS Y PAGOS
// ============================================

import React, { useState, useEffect } from 'react';
import { Receipt, FileText, RefreshCw, DollarSign } from 'lucide-react';
import axios from 'axios';
import CobrarVentaModal from '../components/tesoreria/CobrarVentaModal';
import PagarProveedorModal from '../components/tesoreria/PagarProveedorModal';

const CobrosYPagosPage = () => {
    const [activeTab, setActiveTab] = useState('cobros');
    const [ventasPendientes, setVentasPendientes] = useState([]);
    const [comprasPendientes, setComprasPendientes] = useState([]);
    const [sesionActual, setSesionActual] = useState(null);
    const [loading, setLoading] = useState(false);

    const [mostrarCobrar, setMostrarCobrar] = useState(false);
    const [mostrarPagar, setMostrarPagar] = useState(false);
    const [selectedVenta, setSelectedVenta] = useState(null);
    const [selectedCompra, setSelectedCompra] = useState(null);

    useEffect(() => {
        cargarSesionActual();
        cargarVentasPendientes();
        cargarComprasPendientes();
    }, []);

    const cargarSesionActual = async () => {
        try {
            const cajaId = localStorage.getItem('caja_id');
            if (cajaId) {
                const response = await axios.get(`/api/tesoreria/caja/${cajaId}/sesion-actual`);
                setSesionActual(response.data.sesion);
            }
        } catch (error) {
            console.error('Error al cargar sesión:', error);
        }
    };

    const cargarVentasPendientes = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/api/tesoreria/ventas-pendientes');
            setVentasPendientes(response.data.ventas || []);
        } catch (error) {
            console.error('Error al cargar ventas:', error);
        } finally {
            setLoading(false);
        }
    };

    const cargarComprasPendientes = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/api/tesoreria/compras-pendientes');
            setComprasPendientes(response.data.compras || []);
        } catch (error) {
            console.error('Error al cargar compras:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCobrar = (venta) => {
        if (!sesionActual || sesionActual.estado !== 'ABIERTA') {
            alert('Debes tener una caja abierta para registrar cobros');
            return;
        }
        setSelectedVenta(venta);
        setMostrarCobrar(true);
    };

    const handlePagar = (compra) => {
        if (!sesionActual || sesionActual.estado !== 'ABIERTA') {
            alert('Debes tener una caja abierta para registrar pagos');
            return;
        }
        setSelectedCompra(compra);
        setMostrarPagar(true);
    };

    const handleCobroExitoso = () => {
        cargarVentasPendientes();
        setMostrarCobrar(false);
        setSelectedVenta(null);
    };

    const handlePagoExitoso = () => {
        cargarComprasPendientes();
        setMostrarPagar(false);
        setSelectedCompra(null);
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            {/* Encabezado */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Cobros y Pagos</h1>
                <p className="text-gray-600 mt-2">Gestiona las cuentas por cobrar y pagar</p>
            </div>

            {/* Estado de Caja */}
            {sesionActual && sesionActual.estado === 'ABIERTA' ? (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
                    <DollarSign className="text-green-600" size={24} />
                    <div>
                        <p className="font-semibold text-green-800">
                            Caja Abierta: {sesionActual.caja?.nombre}
                        </p>
                        <p className="text-sm text-green-600">
                            Sesión: {sesionActual.codigo} - Saldo: S/ {parseFloat(sesionActual.saldo_esperado).toFixed(2)}
                        </p>
                    </div>
                </div>
            ) : (
                <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-3">
                    <FileText className="text-yellow-600" size={24} />
                    <p className="text-yellow-800">
                        No hay caja abierta. Debes abrir una caja para registrar cobros o pagos.
                    </p>
                </div>
            )}

            {/* Tabs */}
            <div className="bg-white rounded-lg shadow-lg">
                <div className="border-b border-gray-200">
                    <nav className="flex -mb-px">
                        <button
                            onClick={() => setActiveTab('cobros')}
                            className={`py-4 px-6 text-center border-b-2 font-medium text-sm flex items-center gap-2 ${
                                activeTab === 'cobros'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            <Receipt size={18} />
                            Cuentas por Cobrar
                            {ventasPendientes.length > 0 && (
                                <span className="ml-2 px-2 py-1 text-xs bg-red-100 text-red-600 rounded-full">
                                    {ventasPendientes.length}
                                </span>
                            )}
                        </button>
                        <button
                            onClick={() => setActiveTab('pagos')}
                            className={`py-4 px-6 text-center border-b-2 font-medium text-sm flex items-center gap-2 ${
                                activeTab === 'pagos'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            <FileText size={18} />
                            Cuentas por Pagar
                            {comprasPendientes.length > 0 && (
                                <span className="ml-2 px-2 py-1 text-xs bg-red-100 text-red-600 rounded-full">
                                    {comprasPendientes.length}
                                </span>
                            )}
                        </button>
                    </nav>
                </div>

                <div className="p-6">
                    {activeTab === 'cobros' ? (
                        <VentasTable
                            ventas={ventasPendientes}
                            loading={loading}
                            onCobrar={handleCobrar}
                            onActualizar={cargarVentasPendientes}
                        />
                    ) : (
                        <ComprasTable
                            compras={comprasPendientes}
                            loading={loading}
                            onPagar={handlePagar}
                            onActualizar={cargarComprasPendientes}
                        />
                    )}
                </div>
            </div>

            {/* Modales */}
            <CobrarVentaModal
                isOpen={mostrarCobrar}
                onClose={() => {
                    setMostrarCobrar(false);
                    setSelectedVenta(null);
                }}
                venta={selectedVenta}
                sesionId={sesionActual?.id}
                onSuccess={handleCobroExitoso}
            />

            <PagarProveedorModal
                isOpen={mostrarPagar}
                onClose={() => {
                    setMostrarPagar(false);
                    setSelectedCompra(null);
                }}
                compra={selectedCompra}
                sesionId={sesionActual?.id}
                onSuccess={handlePagoExitoso}
            />
        </div>
    );
};

// Tabla de Ventas Pendientes
const VentasTable = ({ ventas, loading, onCobrar, onActualizar }) => {
    const formatFecha = (fecha) => {
        return new Date(fecha).toLocaleDateString('es-PE');
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Ventas Pendientes de Cobro</h2>
                <button
                    onClick={onActualizar}
                    disabled={loading}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition flex items-center gap-2 disabled:opacity-50"
                >
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                    Actualizar
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Documento</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {loading ? (
                            <tr>
                                <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                                    <RefreshCw className="animate-spin mx-auto mb-2" size={24} />
                                    Cargando...
                                </td>
                            </tr>
                        ) : ventas.length > 0 ? (
                            ventas.map((venta) => (
                                <tr key={venta.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div>
                                            <p className="font-medium text-gray-900">{venta.codigo}</p>
                                            <p className="text-xs text-gray-500">
                                                {venta.tipo_documento} {venta.serie}-{venta.numero}
                                            </p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="text-sm text-gray-900">
                                            {venta.cliente?.nombres} {venta.cliente?.apellidos}
                                        </p>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                        {formatFecha(venta.fecha_emision)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                        <span className="text-lg font-semibold text-gray-900">
                                            S/ {parseFloat(venta.total).toFixed(2)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <button
                                            onClick={() => onCobrar(venta)}
                                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
                                        >
                                            Cobrar
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                                    No hay ventas pendientes de cobro
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

// Tabla de Compras Pendientes
const ComprasTable = ({ compras, loading, onPagar, onActualizar }) => {
    const formatFecha = (fecha) => {
        return new Date(fecha).toLocaleDateString('es-PE');
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Compras Pendientes de Pago</h2>
                <button
                    onClick={onActualizar}
                    disabled={loading}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition flex items-center gap-2 disabled:opacity-50"
                >
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                    Actualizar
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Documento</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Proveedor</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vencimiento</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Saldo</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Estado</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {loading ? (
                            <tr>
                                <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                                    <RefreshCw className="animate-spin mx-auto mb-2" size={24} />
                                    Cargando...
                                </td>
                            </tr>
                        ) : compras.length > 0 ? (
                            compras.map((compra) => (
                                <tr key={compra.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div>
                                            <p className="font-medium text-gray-900">{compra.codigo}</p>
                                            <p className="text-xs text-gray-500">
                                                {compra.tipo_documento} {compra.serie}-{compra.numero}
                                            </p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="text-sm text-gray-900">
                                            {compra.proveedor?.razon_social}
                                        </p>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                        {compra.fecha_vencimiento ? formatFecha(compra.fecha_vencimiento) : '-'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                                        S/ {parseFloat(compra.total).toFixed(2)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                        <span className="text-lg font-semibold text-red-600">
                                            S/ {parseFloat(compra.saldo_pendiente).toFixed(2)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                            compra.estado_pago === 'PENDIENTE'
                                                ? 'bg-red-100 text-red-800'
                                                : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                            {compra.estado_pago}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <button
                                            onClick={() => onPagar(compra)}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
                                        >
                                            Pagar
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                                    No hay compras pendientes de pago
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CobrosYPagosPage;
