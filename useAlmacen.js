// ============================================
// HOOK PERSONALIZADO: useAlmacen
// ============================================

import { useState, useCallback } from 'react';
import axios from 'axios';

export const useAlmacen = () => {
    const [movimientos, setMovimientos] = useState([]);
    const [stock, setStock] = useState([]);
    const [alertas, setAlertas] = useState([]);
    const [kardex, setKardex] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    /**
     * Registrar movimiento de almacén
     */
    const registrarMovimiento = useCallback(async (datos) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.post('/api/almacen/movimiento', datos);
            return response.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al registrar movimiento');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Obtener movimientos con filtros
     */
    const obtenerMovimientos = useCallback(async (filtros = {}) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.get('/api/almacen/movimientos', { params: filtros });
            setMovimientos(response.data.movimientos || []);
            return response.data.movimientos;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al obtener movimientos');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Consultar stock
     */
    const consultarStock = useCallback(async (filtros = {}) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.get('/api/almacen/stock', { params: filtros });
            setStock(response.data.stock || []);
            return response.data.stock;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al consultar stock');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Obtener stock de un producto específico
     */
    const obtenerStockProducto = useCallback(async (productoId, almacenId) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.get(`/api/almacen/stock/producto/${productoId}`, {
                params: { almacen_id: almacenId }
            });
            return response.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al obtener stock del producto');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Generar Kardex de un producto
     */
    const generarKardex = useCallback(async (productoId, filtros = {}) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.get(`/api/almacen/kardex/${productoId}`, {
                params: filtros
            });
            setKardex(response.data.kardex || []);
            return response.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al generar Kardex');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Exportar Kardex a PDF
     */
    const exportarKardexPDF = useCallback(async (productoId, filtros = {}) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.get(`/api/almacen/kardex/${productoId}/pdf`, {
                params: filtros,
                responseType: 'blob'
            });

            // Crear URL del blob y descargar
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `kardex-${productoId}-${Date.now()}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();

            return true;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al exportar Kardex');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Registrar ajuste de inventario
     */
    const registrarAjuste = useCallback(async (datos) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.post('/api/almacen/ajuste', datos);
            return response.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al registrar ajuste');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Autorizar ajuste de inventario
     */
    const autorizarAjuste = useCallback(async (ajusteId, comentario) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.put(`/api/almacen/ajuste/${ajusteId}/autorizar`, {
                comentario_autorizacion: comentario
            });
            return response.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al autorizar ajuste');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Rechazar ajuste de inventario
     */
    const rechazarAjuste = useCallback(async (ajusteId, comentario) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.put(`/api/almacen/ajuste/${ajusteId}/rechazar`, {
                comentario_autorizacion: comentario
            });
            return response.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al rechazar ajuste');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Obtener alertas de stock
     */
    const obtenerAlertas = useCallback(async (filtros = {}) => {
        setError(null);

        try {
            const response = await axios.get('/api/almacen/alertas', { params: filtros });
            setAlertas(response.data.alertas || []);
            return response.data.alertas;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al obtener alertas');
            throw err;
        }
    }, []);

    /**
     * Marcar alerta como leída
     */
    const marcarAlertaLeida = useCallback(async (alertaId) => {
        setError(null);

        try {
            const response = await axios.put(`/api/almacen/alerta/${alertaId}/leer`);
            // Actualizar alertas localmente
            setAlertas(prev => prev.map(a =>
                a.id === alertaId ? { ...a, leida: true } : a
            ));
            return response.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al marcar alerta');
            throw err;
        }
    }, []);

    /**
     * Resolver alerta
     */
    const resolverAlerta = useCallback(async (alertaId, comentario) => {
        setError(null);

        try {
            const response = await axios.put(`/api/almacen/alerta/${alertaId}/resolver`, {
                comentario_resolucion: comentario
            });
            // Remover de la lista de alertas
            setAlertas(prev => prev.filter(a => a.id !== alertaId));
            return response.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al resolver alerta');
            throw err;
        }
    }, []);

    /**
     * Anular movimiento
     */
    const anularMovimiento = useCallback(async (movimientoId, motivo) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.put('/api/almacen/movimiento/anular', {
                movimiento_id: movimientoId,
                motivo_anulacion: motivo
            });
            return response.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al anular movimiento');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Importar inventario desde Excel
     */
    const importarInventario = useCallback(async (archivo, almacenId) => {
        setLoading(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('archivo', archivo);
            formData.append('almacen_id', almacenId);

            const response = await axios.post('/api/almacen/importar', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            return response.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al importar inventario');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Descargar plantilla de Excel
     */
    const descargarPlantillaExcel = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.get('/api/almacen/plantilla-excel', {
                responseType: 'blob'
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'plantilla-inventario.xlsx');
            document.body.appendChild(link);
            link.click();
            link.remove();

            return true;
        } catch (err) {
            setError(err.response?.data?.error || 'Error al descargar plantilla');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Limpiar error
     */
    const limpiarError = useCallback(() => {
        setError(null);
    }, []);

    return {
        // Estado
        movimientos,
        stock,
        alertas,
        kardex,
        loading,
        error,

        // Acciones de Movimientos
        registrarMovimiento,
        obtenerMovimientos,
        anularMovimiento,

        // Acciones de Stock
        consultarStock,
        obtenerStockProducto,

        // Acciones de Kardex
        generarKardex,
        exportarKardexPDF,

        // Acciones de Ajustes
        registrarAjuste,
        autorizarAjuste,
        rechazarAjuste,

        // Acciones de Alertas
        obtenerAlertas,
        marcarAlertaLeida,
        resolverAlerta,

        // Acciones de Importación
        importarInventario,
        descargarPlantillaExcel,

        // Utilidades
        limpiarError
    };
};

export default useAlmacen;
