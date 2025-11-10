// ============================================
// HOOK: GESTIÓN DE REPORTES
// ============================================

import { useState, useCallback } from 'react';
import axios from 'axios';

export const useReportes = () => {
    const [resumen, setResumen] = useState(null);
    const [reporteVentas, setReporteVentas] = useState(null);
    const [reporteProductos, setReporteProductos] = useState(null);
    const [reporteComisiones, setReporteComisiones] = useState(null);
    const [reporteMargen, setReporteMargen] = useState(null);
    const [historial, setHistorial] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // ============================================
    // RESUMEN EJECUTIVO
    // ============================================
    const obtenerResumenEjecutivo = useCallback(async (filtros = {}) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get('/api/reportes/resumen-ejecutivo', {
                params: filtros
            });

            setResumen(response.data.data);
            return response.data;
        } catch (error) {
            const mensaje = error.response?.data?.mensaje || 'Error al cargar el resumen ejecutivo';
            setError(mensaje);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    // ============================================
    // REPORTE DE VENTAS
    // ============================================
    const obtenerReporteVentas = useCallback(async (filtros = {}) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get('/api/reportes/ventas', {
                params: filtros
            });

            setReporteVentas(response.data.data);
            return response.data;
        } catch (error) {
            const mensaje = error.response?.data?.mensaje || 'Error al generar el reporte de ventas';
            setError(mensaje);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    // ============================================
    // REPORTE DE PRODUCTOS
    // ============================================
    const obtenerReporteProductos = useCallback(async (filtros = {}) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get('/api/reportes/productos', {
                params: filtros
            });

            setReporteProductos(response.data.data);
            return response.data;
        } catch (error) {
            const mensaje = error.response?.data?.mensaje || 'Error al generar el reporte de productos';
            setError(mensaje);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    // ============================================
    // REPORTE DE COMISIONES
    // ============================================
    const obtenerReporteComisiones = useCallback(async (periodo) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get('/api/reportes/comisiones', {
                params: { periodo }
            });

            setReporteComisiones(response.data.data);
            return response.data;
        } catch (error) {
            const mensaje = error.response?.data?.mensaje || 'Error al generar el reporte de comisiones';
            setError(mensaje);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    // ============================================
    // REPORTE DE MARGEN
    // ============================================
    const obtenerReporteMargen = useCallback(async (filtros = {}) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get('/api/reportes/margen-contribucion', {
                params: filtros
            });

            setReporteMargen(response.data.data);
            return response.data;
        } catch (error) {
            const mensaje = error.response?.data?.mensaje || 'Error al generar el reporte de margen';
            setError(mensaje);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    // ============================================
    // ESTADO DE CUENTA
    // ============================================
    const obtenerEstadoCuenta = useCallback(async (clienteId) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`/api/reportes/estado-cuenta/${clienteId}`);
            return response.data;
        } catch (error) {
            const mensaje = error.response?.data?.mensaje || 'Error al generar el estado de cuenta';
            setError(mensaje);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    // ============================================
    // EXPORTAR REPORTE
    // ============================================
    const exportarReporte = useCallback(async (tipoReporte, parametros) => {
        setLoading(true);
        setError(null);
        try {
            const { formato = 'pdf', ...filtros } = parametros;

            let url = '';
            switch (tipoReporte) {
                case 'ventas':
                    url = '/api/reportes/ventas';
                    break;
                case 'productos':
                    url = '/api/reportes/productos';
                    break;
                case 'comisiones':
                    url = '/api/reportes/comisiones';
                    break;
                case 'margen':
                    url = '/api/reportes/margen-contribucion';
                    break;
                default:
                    throw new Error('Tipo de reporte no válido');
            }

            const response = await axios.get(url, {
                params: { ...filtros, formato },
                responseType: 'blob'
            });

            // Descargar el archivo
            const blob = new Blob([response.data]);
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = `reporte_${tipoReporte}_${new Date().toISOString().split('T')[0]}.${formato === 'pdf' ? 'pdf' : 'xlsx'}`;
            document.body.appendChild(link);
            link.click();
            link.remove();

            return { success: true };
        } catch (error) {
            const mensaje = 'Error al exportar el reporte';
            setError(mensaje);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    // ============================================
    // ENVIAR REPORTE POR EMAIL
    // ============================================
    const enviarReportePorEmail = useCallback(async (tipoReporte, parametros) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.post('/api/reportes/enviar-email', {
                tipo_reporte: tipoReporte,
                ...parametros
            });

            return response.data;
        } catch (error) {
            const mensaje = error.response?.data?.mensaje || 'Error al enviar el reporte por email';
            setError(mensaje);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    // ============================================
    // HISTORIAL DE REPORTES
    // ============================================
    const obtenerHistorial = useCallback(async (filtros = {}) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get('/api/reportes/historial', {
                params: filtros
            });

            setHistorial(response.data.data);
            return response.data;
        } catch (error) {
            const mensaje = error.response?.data?.mensaje || 'Error al cargar el historial';
            setError(mensaje);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    // ============================================
    // LIMPIAR ERROR
    // ============================================
    const limpiarError = useCallback(() => {
        setError(null);
    }, []);

    return {
        // Estado
        resumen,
        reporteVentas,
        reporteProductos,
        reporteComisiones,
        reporteMargen,
        historial,
        loading,
        error,

        // Funciones
        obtenerResumenEjecutivo,
        obtenerReporteVentas,
        obtenerReporteProductos,
        obtenerReporteComisiones,
        obtenerReporteMargen,
        obtenerEstadoCuenta,
        exportarReporte,
        enviarReportePorEmail,
        obtenerHistorial,
        limpiarError
    };
};

export default useReportes;
