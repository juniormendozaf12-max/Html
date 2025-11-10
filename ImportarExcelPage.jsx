// ============================================
// PÁGINA: IMPORTACIÓN DE INVENTARIOS EXCEL
// ============================================

import React, { useState, useRef } from 'react';
import {
    Upload,
    Download,
    FileSpreadsheet,
    AlertCircle,
    CheckCircle,
    XCircle,
    FileText,
    ArrowLeft,
    Loader
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAlmacen } from '../hooks/useAlmacen';

const ImportarExcelPage = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);
    const { importarInventario, descargarPlantillaExcel, loading } = useAlmacen();

    const [archivo, setArchivo] = useState(null);
    const [almacenId, setAlmacenId] = useState('1');
    const [previsualizacion, setPrevisualizacion] = useState(null);
    const [resultado, setResultado] = useState(null);
    const [errores, setErrores] = useState([]);
    const [paso, setPaso] = useState(1); // 1: Cargar, 2: Previsualizar, 3: Resultado

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const extension = file.name.split('.').pop().toLowerCase();
            if (extension !== 'xlsx' && extension !== 'xls' && extension !== 'csv') {
                setErrores(['El archivo debe ser Excel (.xlsx, .xls) o CSV (.csv)']);
                return;
            }
            setArchivo(file);
            setErrores([]);
        }
    };

    const handleDescargarPlantilla = async () => {
        try {
            await descargarPlantillaExcel();
        } catch (error) {
            setErrores(['Error al descargar la plantilla: ' + error.message]);
        }
    };

    const handleProcesarArchivo = async () => {
        if (!archivo) {
            setErrores(['Debe seleccionar un archivo']);
            return;
        }

        if (!almacenId) {
            setErrores(['Debe seleccionar un almacén']);
            return;
        }

        try {
            setErrores([]);
            const formData = new FormData();
            formData.append('archivo', archivo);
            formData.append('almacen_id', almacenId);

            const response = await importarInventario(formData, almacenId);

            if (response.data && response.data.preview) {
                setPrevisualizacion(response.data.preview);
                setPaso(2);
            } else if (response.data && response.data.resultado) {
                setResultado(response.data.resultado);
                setPaso(3);
            }
        } catch (error) {
            const mensaje = error.response?.data?.mensaje || error.message;
            const detalles = error.response?.data?.errores || [];
            setErrores([mensaje, ...detalles]);
        }
    };

    const handleConfirmarImportacion = async () => {
        try {
            setErrores([]);
            const formData = new FormData();
            formData.append('archivo', archivo);
            formData.append('almacen_id', almacenId);
            formData.append('confirmar', 'true');

            const response = await importarInventario(formData, almacenId);

            if (response.data && response.data.resultado) {
                setResultado(response.data.resultado);
                setPaso(3);
            }
        } catch (error) {
            const mensaje = error.response?.data?.mensaje || error.message;
            const detalles = error.response?.data?.errores || [];
            setErrores([mensaje, ...detalles]);
        }
    };

    const handleNuevaImportacion = () => {
        setArchivo(null);
        setPrevisualizacion(null);
        setResultado(null);
        setErrores([]);
        setPaso(1);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const renderPaso1 = () => (
        <div className="space-y-6">
            {/* Instrucciones */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                    <FileText className="text-blue-600 flex-shrink-0 mt-1" size={20} />
                    <div>
                        <h3 className="font-semibold text-blue-900 mb-2">Instrucciones de importación</h3>
                        <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                            <li>Descarga la plantilla Excel haciendo clic en el botón de abajo</li>
                            <li>Completa la plantilla con los datos de inventario</li>
                            <li>Las columnas requeridas son: Código, Cantidad, Almacén, Tipo de Movimiento</li>
                            <li>Guarda el archivo y súbelo usando el formulario</li>
                            <li>Revisa la previsualización antes de confirmar</li>
                        </ol>
                    </div>
                </div>
            </div>

            {/* Botón descargar plantilla */}
            <div className="bg-white border rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Download size={20} />
                    1. Descargar Plantilla
                </h3>
                <p className="text-gray-600 mb-4">
                    Descarga la plantilla Excel pre-configurada con las columnas correctas
                </p>
                <button
                    onClick={handleDescargarPlantilla}
                    disabled={loading}
                    className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition flex items-center gap-2"
                >
                    <Download size={18} />
                    Descargar Plantilla Excel
                </button>
            </div>

            {/* Formulario de carga */}
            <div className="bg-white border rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Upload size={20} />
                    2. Cargar Archivo
                </h3>

                <div className="space-y-4">
                    {/* Selección de almacén */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Almacén Destino
                        </label>
                        <select
                            value={almacenId}
                            onChange={(e) => setAlmacenId(e.target.value)}
                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="1">Almacén Principal</option>
                            <option value="2">Almacén Sucursal Centro</option>
                            <option value="3">Almacén Sucursal Norte</option>
                        </select>
                    </div>

                    {/* Input de archivo */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Seleccionar Archivo Excel
                        </label>
                        <div className="flex items-center gap-4">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".xlsx,.xls,.csv"
                                onChange={handleFileChange}
                                className="flex-1 text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                            />
                        </div>
                        {archivo && (
                            <div className="mt-2 flex items-center gap-2 text-sm text-green-600">
                                <CheckCircle size={16} />
                                <span>{archivo.name} ({(archivo.size / 1024).toFixed(2)} KB)</span>
                            </div>
                        )}
                    </div>

                    {/* Botón procesar */}
                    <button
                        onClick={handleProcesarArchivo}
                        disabled={!archivo || loading}
                        className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <>
                                <Loader className="animate-spin" size={20} />
                                Procesando...
                            </>
                        ) : (
                            <>
                                <FileSpreadsheet size={20} />
                                Procesar Archivo
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );

    const renderPaso2 = () => (
        <div className="space-y-6">
            {/* Resumen */}
            <div className="bg-white border rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Previsualización de Datos</h3>

                {previsualizacion && (
                    <>
                        <div className="grid grid-cols-3 gap-4 mb-6">
                            <div className="bg-blue-50 p-4 rounded-lg">
                                <p className="text-sm text-gray-600">Total Registros</p>
                                <p className="text-2xl font-bold text-blue-600">
                                    {previsualizacion.total}
                                </p>
                            </div>
                            <div className="bg-green-50 p-4 rounded-lg">
                                <p className="text-sm text-gray-600">Válidos</p>
                                <p className="text-2xl font-bold text-green-600">
                                    {previsualizacion.validos}
                                </p>
                            </div>
                            <div className="bg-red-50 p-4 rounded-lg">
                                <p className="text-sm text-gray-600">Con Errores</p>
                                <p className="text-2xl font-bold text-red-600">
                                    {previsualizacion.errores}
                                </p>
                            </div>
                        </div>

                        {/* Tabla de previsualización */}
                        {previsualizacion.datos && previsualizacion.datos.length > 0 && (
                            <div className="overflow-x-auto mb-6">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                                #
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                                Código
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                                Producto
                                            </th>
                                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                                                Cantidad
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                                Tipo
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                                Estado
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {previsualizacion.datos.slice(0, 10).map((item, index) => (
                                            <tr key={index} className={item.valido ? '' : 'bg-red-50'}>
                                                <td className="px-4 py-3 text-sm text-gray-500">
                                                    {index + 1}
                                                </td>
                                                <td className="px-4 py-3 text-sm font-medium">
                                                    {item.codigo}
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-900">
                                                    {item.producto || '-'}
                                                </td>
                                                <td className="px-4 py-3 text-sm text-right">
                                                    {item.cantidad}
                                                </td>
                                                <td className="px-4 py-3 text-sm">
                                                    {item.tipo_movimiento}
                                                </td>
                                                <td className="px-4 py-3 text-sm">
                                                    {item.valido ? (
                                                        <span className="flex items-center gap-1 text-green-600">
                                                            <CheckCircle size={16} />
                                                            Válido
                                                        </span>
                                                    ) : (
                                                        <span className="flex items-center gap-1 text-red-600">
                                                            <XCircle size={16} />
                                                            {item.error}
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {previsualizacion.datos.length > 10 && (
                                    <p className="text-center text-sm text-gray-500 mt-4">
                                        Mostrando 10 de {previsualizacion.datos.length} registros
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Acciones */}
                        <div className="flex gap-4">
                            <button
                                onClick={handleNuevaImportacion}
                                className="flex-1 border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-50 transition"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleConfirmarImportacion}
                                disabled={previsualizacion.validos === 0 || loading}
                                className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <Loader className="animate-spin" size={20} />
                                        Importando...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle size={20} />
                                        Confirmar Importación ({previsualizacion.validos} registros)
                                    </>
                                )}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );

    const renderPaso3 = () => (
        <div className="space-y-6">
            <div className="bg-white border rounded-lg p-6">
                {resultado && (
                    <>
                        {/* Resultado exitoso */}
                        <div className="text-center mb-6">
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
                                <CheckCircle className="text-green-600" size={32} />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">
                                Importación Completada
                            </h3>
                            <p className="text-gray-600">
                                Los datos se han importado correctamente al sistema
                            </p>
                        </div>

                        {/* Estadísticas */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            <div className="bg-blue-50 p-4 rounded-lg text-center">
                                <p className="text-sm text-gray-600 mb-1">Total Procesados</p>
                                <p className="text-2xl font-bold text-blue-600">
                                    {resultado.total_procesados || 0}
                                </p>
                            </div>
                            <div className="bg-green-50 p-4 rounded-lg text-center">
                                <p className="text-sm text-gray-600 mb-1">Exitosos</p>
                                <p className="text-2xl font-bold text-green-600">
                                    {resultado.exitosos || 0}
                                </p>
                            </div>
                            <div className="bg-red-50 p-4 rounded-lg text-center">
                                <p className="text-sm text-gray-600 mb-1">Fallidos</p>
                                <p className="text-2xl font-bold text-red-600">
                                    {resultado.fallidos || 0}
                                </p>
                            </div>
                            <div className="bg-purple-50 p-4 rounded-lg text-center">
                                <p className="text-sm text-gray-600 mb-1">Movimientos</p>
                                <p className="text-2xl font-bold text-purple-600">
                                    {resultado.movimientos_creados || 0}
                                </p>
                            </div>
                        </div>

                        {/* Detalles de errores si hay */}
                        {resultado.detalles_errores && resultado.detalles_errores.length > 0 && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                                <h4 className="font-semibold text-red-900 mb-2 flex items-center gap-2">
                                    <AlertCircle size={18} />
                                    Registros con Errores
                                </h4>
                                <ul className="text-sm text-red-800 space-y-1">
                                    {resultado.detalles_errores.map((error, index) => (
                                        <li key={index}>• {error}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Acciones */}
                        <div className="flex gap-4">
                            <button
                                onClick={handleNuevaImportacion}
                                className="flex-1 border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-50 transition"
                            >
                                Nueva Importación
                            </button>
                            <button
                                onClick={() => navigate('/almacen')}
                                className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                            >
                                Ir al Almacén
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );

    return (
        <div className="container mx-auto px-4 py-8 max-w-5xl">
            {/* Header */}
            <div className="mb-8">
                <button
                    onClick={() => navigate('/almacen')}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition"
                >
                    <ArrowLeft size={20} />
                    Volver al Almacén
                </button>
                <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                    <FileSpreadsheet className="text-green-600" size={36} />
                    Importar Inventario desde Excel
                </h1>
                <p className="text-gray-600 mt-2">
                    Importa movimientos de inventario de forma masiva desde archivos Excel o CSV
                </p>
            </div>

            {/* Indicador de pasos */}
            <div className="mb-8">
                <div className="flex items-center justify-between">
                    <div className={`flex items-center ${paso >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${paso >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                            1
                        </div>
                        <span className="ml-2 font-medium">Cargar Archivo</span>
                    </div>
                    <div className={`flex-1 h-1 mx-4 ${paso >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`} />
                    <div className={`flex items-center ${paso >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${paso >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                            2
                        </div>
                        <span className="ml-2 font-medium">Previsualizar</span>
                    </div>
                    <div className={`flex-1 h-1 mx-4 ${paso >= 3 ? 'bg-blue-600' : 'bg-gray-200'}`} />
                    <div className={`flex items-center ${paso >= 3 ? 'text-green-600' : 'text-gray-400'}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${paso >= 3 ? 'bg-green-600 text-white' : 'bg-gray-200'}`}>
                            3
                        </div>
                        <span className="ml-2 font-medium">Resultado</span>
                    </div>
                </div>
            </div>

            {/* Mensajes de error */}
            {errores.length > 0 && (
                <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-start gap-2">
                        <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
                        <div className="flex-1">
                            <h4 className="font-semibold text-red-900 mb-1">Errores encontrados</h4>
                            <ul className="text-sm text-red-800 space-y-1">
                                {errores.map((error, index) => (
                                    <li key={index}>• {error}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            {/* Contenido según paso */}
            {paso === 1 && renderPaso1()}
            {paso === 2 && renderPaso2()}
            {paso === 3 && renderPaso3()}
        </div>
    );
};

export default ImportarExcelPage;
