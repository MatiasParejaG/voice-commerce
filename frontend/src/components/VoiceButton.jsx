import { Mic, MicOff, Volume2 } from 'lucide-react';
import { useVoice } from '../context/VoiceContext';

export default function VoiceButton() {
  const { isListening, status, startListening, stopListening } = useVoice();

  const isActive = isListening || status === 'listening';
  const isProcessing = status === 'processing';

  return (
    <button
      onClick={isActive ? stopListening : startListening}
      className={`fixed bottom-8 right-8 z-50 w-16 h-16 rounded-full shadow-xl flex items-center justify-center transition-all duration-300 ${
        isActive
          ? 'bg-red-500 hover:bg-red-600 text-white scale-110'
          : isProcessing
          ? 'bg-amber-500 hover:bg-amber-600 text-white'
          : 'bg-primary-600 hover:bg-primary-700 text-white'
      }`}
      title={isActive ? 'Detener' : isProcessing ? 'Procesando...' : 'Buscar por voz'}
    >
      {isActive ? (
        <div className="relative">
          <MicOff className="w-7 h-7" />
          <div className="absolute inset-0 rounded-full bg-white animate-ping opacity-30"></div>
        </div>
      ) : isProcessing ? (
        <Volume2 className="w-7 h-7 animate-pulse" />
      ) : (
        <Mic className="w-7 h-7" />
      )}

      {/* Indicador de estado */}
      {isActive && (
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500"></span>
        </span>
      )}
    </button>
  );
}
