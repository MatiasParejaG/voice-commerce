import { useEffect } from 'react';
import { X, Mic, MicOff, Loader2, Search, ShoppingCart, Package, AlertCircle, Volume2, RefreshCw, ChevronDown, Headphones } from 'lucide-react';
import { useVoice } from '../context/VoiceContext';
import { Link } from 'react-router-dom';

function VolumeVisualizer({ level }) {
  const bars = 12;
  return (
    <div className="flex items-end justify-center gap-1 h-16">
      {Array.from({ length: bars }).map((_, i) => {
        const threshold = (i / bars) * 100;
        const isActive = level >= threshold;
        const barHeight = isActive ? Math.max(20, ((i + 1) / bars) * 100) : 8;
        return (
          <div
            key={i}
            className={`w-2 rounded-full transition-all duration-75 ${
              isActive
                ? level > 70
                  ? 'bg-red-400'
                  : level > 40
                  ? 'bg-primary-400'
                  : 'bg-primary-300'
                : 'bg-gray-200'
            }`}
            style={{ height: `${barHeight}%` }}
          />
        );
      })}
    </div>
  );
}

export default function VoicePanel() {
  const {
    panelOpen, setPanelOpen, isListening, transcript, interimTranscript,
    response, error, micPermission, status, volumeLevel,
    audioDevices, selectedDeviceId, currentDeviceLabel,
    startListening, stopListening, handleDeviceChange, enumerateAudioDevices
  } = useVoice();

  // Enumerar dispositivos al abrir el panel
  useEffect(() => {
    if (panelOpen && audioDevices.length === 0) {
      enumerateAudioDevices();
    }
  }, [panelOpen, audioDevices.length, enumerateAudioDevices]);

  if (!panelOpen) return null;

  const showListeningAnimation = isListening || status === 'listening';
  const showProcessing = status === 'processing' || response?.type === 'loading';
  const fullTranscript = transcript + (interimTranscript ? ' ' + interimTranscript : '');

  // Filtrar dispositivos duplicados (default y communications apuntan al mismo hardware)
  const uniqueDevices = audioDevices.filter((d, i, arr) =>
    arr.findIndex((t) => t.label === d.label) === i
  );

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setPanelOpen(false)} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
              showListeningAnimation ? 'bg-red-100 text-red-600' :
              showProcessing ? 'bg-amber-100 text-amber-600' :
              error ? 'bg-red-100 text-red-600' :
              'bg-primary-100 text-primary-600'
            }`}>
              {showListeningAnimation ? <Mic className="w-5 h-5" /> :
               error ? <AlertCircle className="w-5 h-5" /> :
               <Volume2 className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Voice Commerce</h3>
              <p className="text-sm text-gray-500">
                {showListeningAnimation ? 'Escuchando...' :
                 showProcessing ? 'Procesando...' :
                 error ? 'Ha ocurrido un error' :
                 'Listo para escuchar'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setPanelOpen(false)}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">

          {/* Selector de micrófono */}
          {uniqueDevices.length > 0 && (
            <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <Headphones className="w-3.5 h-3.5" />
                  Micrófono activo
                </div>
                <button
                  onClick={enumerateAudioDevices}
                  className="p-1 rounded hover:bg-gray-200 text-gray-400 hover:text-gray-600 transition-colors"
                  title="Refrescar dispositivos"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              {uniqueDevices.length === 1 ? (
                <p className="text-sm font-medium text-gray-800 truncate">
                  {currentDeviceLabel || uniqueDevices[0].label || 'Micrófono predeterminado'}
                </p>
              ) : (
                <div className="relative">
                  <select
                    value={selectedDeviceId}
                    onChange={(e) => handleDeviceChange(e.target.value)}
                    disabled={isListening}
                    className="w-full appearance-none bg-white border border-gray-300 rounded-lg px-3 py-2 pr-8 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uniqueDevices.map((device) => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label || `Micrófono ${device.deviceId.slice(0, 8)}...`}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              )}
            </div>
          )}

          {/* Estado: Sin permiso */}
          {micPermission === 'denied' && !isListening && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Permiso de micrófono denegado</p>
                  <p className="text-sm mt-1">
                    El navegador bloqueó el acceso al micrófono. Para usar Voice Commerce:
                  </p>
                  <ol className="text-sm mt-2 ml-4 list-decimal space-y-1">
                    <li>Haz clic en el icono 🔒 o 🛡️ al lado de la URL</li>
                    <li>Busca "Micrófono" o "Permisos"</li>
                    <li>Cámbialo a "Permitir"</li>
                    <li>Recarga la página y vuelve a intentarlo</li>
                  </ol>
                </div>
              </div>
            </div>
          )}

          {/* Estado: Escuchando con visualizador */}
          {showListeningAnimation && (
            <div className="flex flex-col items-center py-2">
              <VolumeVisualizer level={volumeLevel} />

              <div className="flex items-center gap-2 mt-3">
                <div className={`w-2 h-2 rounded-full ${
                  volumeLevel > 10 ? (volumeLevel > 70 ? 'bg-red-500 animate-pulse' : 'bg-primary-500') : 'bg-gray-300'
                }`} />
                <span className={`text-xs font-medium ${
                  volumeLevel > 10 ? 'text-gray-700' : 'text-gray-400'
                }`}>
                  {volumeLevel > 10
                    ? volumeLevel > 70
                      ? 'Volumen alto'
                      : 'Recibiendo audio'
                    : 'Silencio'}
                </span>
              </div>

              {fullTranscript && (
                <div className="mt-4 text-center">
                  <p className="text-xl text-gray-900 font-medium">
                    "{fullTranscript}"
                    {interimTranscript && <span className="text-gray-400 animate-pulse">|</span>}
                  </p>
                </div>
              )}

              {!fullTranscript && (
                <>
                  <p className="text-gray-700 font-medium text-center text-lg mt-2">Escuchando...</p>
                  <p className="text-gray-400 text-sm text-center mt-1">Habla ahora</p>
                </>
              )}
            </div>
          )}

          {/* Transcripción final */}
          {!showListeningAnimation && transcript && (
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Has dicho</p>
              <p className="text-lg text-gray-900 font-medium leading-relaxed">"{transcript}"</p>
            </div>
          )}

          {/* Error */}
          {error && !showListeningAnimation && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            </div>
          )}

          {/* Procesando */}
          {showProcessing && (
            <div className="flex items-center justify-center gap-3 py-6">
              <Loader2 className="w-6 h-6 text-primary-600 animate-spin" />
              <span className="text-gray-700 font-medium">{response?.message || 'Procesando...'}</span>
            </div>
          )}

          {/* Respuesta exitosa */}
          {response?.type === 'success' && response.message && !showProcessing && (
            <div className="bg-primary-50 border border-primary-200 rounded-xl p-4">
              <p className="text-primary-800 font-medium leading-relaxed">{response.message}</p>
            </div>
          )}

          {/* Resultados de búsqueda */}
          {response?.data?.products && response.data.products.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                <Search className="w-4 h-4" />
                Productos encontrados
              </h4>
              <div className="space-y-3">
                {response.data.products.slice(0, 3).map((product) => (
                  <Link
                    key={product._id}
                    to={`/products/${product._id}`}
                    onClick={() => setPanelOpen(false)}
                    className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-gray-50 transition-all"
                  >
                    <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden shrink-0 flex items-center justify-center">
                      {product.images?.[0] ? (
                        <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-lg">📦</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{product.name}</p>
                      <p className="text-sm text-primary-600">{product.price.toFixed(2)} €</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Sin resultados */}
          {response?.data?.products && response.data.products.length === 0 && (
            <div className="text-center py-4 text-gray-500">
              No se encontraron productos para tu búsqueda.
            </div>
          )}

          {/* Carrito */}
          {response?.data?.items && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" />
                Tu carrito
              </h4>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-gray-600">{response.data.itemCount} artículos</p>
                <p className="text-xl font-bold text-gray-900 mt-1">
                  {response.data.totalAmount?.toFixed(2)} €
                </p>
              </div>
            </div>
          )}

          {/* Pedido */}
          {response?.data?.orderNumber && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                <Package className="w-4 h-4" />
                Pedido confirmado
              </h4>
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <p className="text-green-800 font-medium">Número: {response.data.orderNumber}</p>
                <p className="text-green-700">Total: {response.data.totalAmount?.toFixed(2)} €</p>
              </div>
            </div>
          )}

          {/* Botón de acción */}
          <div className="pt-2">
            {showListeningAnimation ? (
              <button
                onClick={stopListening}
                className="w-full py-3 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <MicOff className="w-4 h-4" />
                Detener escucha
              </button>
            ) : (
              <button
                onClick={startListening}
                disabled={micPermission === 'denied'}
                className="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Mic className="w-4 h-4" />
                {transcript ? 'Hablar de nuevo' : 'Pulsa y habla'}
              </button>
            )}
          </div>

          {/* Sugerencias */}
          {!isListening && !showProcessing && (
            <div className="text-center">
              <p className="text-xs text-gray-400 mb-2">Prueba diciendo:</p>
              <div className="flex flex-wrap justify-center gap-2">
                {['"Busca auriculares Sony"', '"Ver mi carrito"', '"Añade un iPhone"'].map((example) => (
                  <span key={example} className="text-xs bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full">
                    {example}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
