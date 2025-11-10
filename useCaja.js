// ============================================
// HOOK PERSONALIZADO: useCaja
// ============================================

import { useState, useCallback } from 'react';
import axios from 'axios';

export const useCaja = () => {
    const [sesionActual, setSesionActual] = useState(null);
    const [movimientos, setMovimientos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    /**
     * Obtener la sesión actual de una caja
     */
    const obtenerSesionActual = useCallback(async (cajaId) => {
        if (!cajaId) {
            setError('ID de caja no proporcionado');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await axios.get(`/api/tesoreria/caja/${cajaId}/sesion-actual`);
            setSesionActual(response.data.sesion);

            // Cargar movimientos si hay sesión
            if (response.data.sesion) {
                await actualizarMovimientos(response.data.sesion.id);
            }

            return response.data.sesion;
        } catch (err) {
            if (err.response?.status === 404) {
                setSesionActual(null);
                setMovimientos([]);
            } else {
                setError(err.response?.data?.error || 'Error al cargar la sesión');
            }
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Abrir una nueva sesión de caja
     */
    const abrirCaja = useCallback(async (datos) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.post('/api/tesoreria/caja/abrir', datos);
            setSesionActual(response.data.sesion);
            setMovimientos([]);
            return response.data.sesion;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al abrir la caja');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Cerrar sesión de caja
     */
    const cerrarCaja = useCallback(async (datos) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.post('/api/tesoreria/caja/cerrar', datos);
            setSesionActual(response.data.sesion);
            return response.data.sesion;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al cerrar la caja');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Actualizar movimientos de una sesión
     */
    const actualizarMovimientos = useCallback(async (sesionId) => {
        if (!sesionId) return;

        setLoading(true);
        try {
            const response = await axios.get(`/api/tesoreria/sesion/${sesionId}/movimientos`);
            setMovimientos(response.data.movimientos || []);

            // También actualizar la sesión actual
            const sesionResponse = await axios.get(`/api/tesoreria/sesion/${sesionId}`);
            if (sesionResponse.data.sesion) {
                setSesionActual(sesionResponse.data.sesion);
            }

            return response.data.movimientos;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al cargar movimientos');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Registrar un nuevo movimiento
     */
    const registrarMovimiento = useCallback(async (datos) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.post('/api/tesoreria/movimiento', datos);

            // Actualizar movimientos y sesión
            if (datos.sesion_caja_id) {
                await actualizarMovimientos(datos.sesion_caja_id);
            }

            return response.data.movimiento;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al registrar el movimiento');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [actualizarMovimientos]);

    /**
     * Anular un movimiento
     */
    const anularMovimiento = useCallback(async (movimientoId, motivo) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.put('/api/tesoreria/movimiento/anular', {
                movimiento_id: movimientoId,
                motivo_anulacion: motivo
            });

            // Actualizar movimientos
            if (sesionActual) {
                await actualizarMovimientos(sesionActual.id);
            }

            return response.data.movimiento;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al anular el movimiento');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [sesionActual, actualizarMovimientos]);

    /**
     * Cobrar una venta
     */
    const cobrarVenta = useCallback(async (datos) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.post('/api/tesoreria/cobrar-venta', datos);

            // Actualizar movimientos
            if (datos.sesion_caja_id) {
                await actualizarMovimientos(datos.sesion_caja_id);
            }

            return response.data.cobro;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al cobrar la venta');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [actualizarMovimientos]);

    /**
     * Pagar a proveedor
     */
    const pagarProveedor = useCallback(async (datos) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.post('/api/tesoreria/pagar-proveedor', datos);

            // Actualizar movimientos
            if (datos.sesion_caja_id) {
                await actualizarMovimientos(datos.sesion_caja_id);
            }

            return response.data.pago;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al pagar al proveedor');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [actualizarMovimientos]);

    /**
     * Limpiar error
     */
    const limpiarError = useCallback(() => {
        setError(null);
    }, []);

    return {
        // Estado
        sesionActual,
        movimientos,
        loading,
        error,

        // Acciones
        obtenerSesionActual,
        abrirCaja,
        cerrarCaja,
        actualizarMovimientos,
        registrarMovimiento,
        anularMovimiento,
        cobrarVenta,
        pagarProveedor,
        limpiarError
    };
};

export default useCaja;
