import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { voiceApi } from '../api/voice';
import { useCart } from './CartContext';

const VoiceContext = createContext(null);

export function VoiceProvider({ children }) {
  const { fetchCart } = useCart();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [status, setStatus] = useState('idle');
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [audioDevices, setAudioDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [currentDeviceLabel, setCurrentDeviceLabel] = useState('');

  const recognitionRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const timeoutRef = useRef(null);
  const finalTranscriptRef = useRef('');

  // ── Helpers ──────────────────────────────────────────────

  const clearAutoStop = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const stopVolumeVisualizer = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    analyserRef.current = null;
    setVolumeLevel(0);
  }, []);

  const stopAll = useCallback(() => {
    clearAutoStop();
    try { recognitionRef.current?.stop(); } catch {}
    stopVolumeVisualizer();
    setIsListening(false);
    setInterimTranscript('');
  }, [clearAutoStop, stopVolumeVisualizer]);

  // ── Enumerar micrófonos ──────────────────────────────────

  const enumerateAudioDevices = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      const devices = await navigator.mediaDevices.enumerateDevices();
      const inputs = devices.filter((d) => d.kind === 'audioinput');
      setAudioDevices(inputs);
      if (inputs.length > 0 && !selectedDeviceId) {
        const pref = inputs.find((d) => d.deviceId !== 'default' && d.deviceId !== 'communications') || inputs[0];
        setSelectedDeviceId(pref.deviceId);
        setCurrentDeviceLabel(pref.label || 'Micrófono predeterminado');
      }
    } catch (err) {
      console.error('[Voice] Error enumerando:', err);
    }
  }, [selectedDeviceId]);

  useEffect(() => {
    const handler = () => enumerateAudioDevices();
    navigator.mediaDevices.addEventListener('devicechange', handler);
    return () => navigator.mediaDevices.removeEventListener('devicechange', handler);
  }, [enumerateAudioDevices]);

  // ── Visualizador de volumen (independiente) ──────────────

  const startVolumeVisualizer = useCallback(async () => {
    try {
      const constraints = { audio: selectedDeviceId ? { deviceId: { exact: selectedDeviceId } } : true };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      mediaStreamRef.current = stream;

      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.8;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const update = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        setVolumeLevel(Math.min(100, Math.max(0, (avg / 128) * 100)));
        animationFrameRef.current = requestAnimationFrame(update);
      };
      update();
    } catch (err) {
      console.warn('[Voice] Visualizador no disponible:', err.message);
    }
  }, [selectedDeviceId]);

  // ── TTS ──────────────────────────────────────────────────

  const speak = useCallback((text) => {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'es-ES';
    u.rate = 1;
    window.speechSynthesis.speak(u);
  }, []);

  // ── Procesar comando ─────────────────────────────────────

  const processVoiceCommand = useCallback(async (text) => {
    console.log('[Voice] Procesando:', text);
    setStatus('processing');
    setResponse({ type: 'loading', message: 'Procesando...' });

    try {
      const lower = text.toLowerCase().trim();
      let intent = 'search_product';
      const entities = {};

      if (/carrito|cesta/.test(lower)) intent = 'get_cart_summary';
      else if (/comprar|pedido|checkout|confirmar/.test(lower)) intent = 'checkout';
      else if (/añadir|agregar|poner|mete/.test(lower)) {
        intent = 'add_to_cart';
        entities.quantity = 1;
        // Extraer el nombre del producto después de la palabra clave
        const match = lower.match(/(?:añadir|agregar|poner|mete)\s+(?:al\s+carrito\s+)?(?:el\s+|la\s+|los\s+|las\s+)?(.+)/);
        if (match) {
          entities.query = match[1].trim();
        }
        // Detectar cantidades simples
        const qtyMap = { uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5 };
        for (const [word, num] of Object.entries(qtyMap)) {
          if (lower.includes(word)) {
            entities.quantity = num;
            break;
          }
        }
      }

      if (intent === 'search_product') {
        const res = await voiceApi.search(text);
        setResponse({ type: 'success', ...res.data });
        speak(res.data.message);
      } else if (intent === 'get_cart_summary') {
        const res = await voiceApi.getCartSummary();
        setResponse({ type: 'success', ...res.data });
        speak(res.data.message);
      } else {
        const res = await voiceApi.processIntent(intent, entities);
        setResponse({ type: 'success', ...res.data });
        speak(res.data.message);
        // Refrescar carrito tras operaciones que lo modifiquen
        if (intent === 'add_to_cart' || intent === 'checkout' || intent === 'remove_from_cart') {
          fetchCart();
        }
      }
      setStatus('success');
    } catch (err) {
      console.error('[Voice] Error:', err);
      const msg = err.response?.data?.message || 'Error al procesar el comando';
      setResponse({ type: 'error', message: msg });
      speak(msg);
      setStatus('error');
    }
  }, [speak, fetchCart]);

  // ── Iniciar escucha ──────────────────────────────────────

  const startListening = useCallback(async () => {
    console.log('[Voice] ===== startListening =====');
    stopAll();
    setError(null);
    setResponse(null);
    setTranscript('');
    setInterimTranscript('');
    finalTranscriptRef.current = '';
    setStatus('idle');
    setPanelOpen(true);

    // 1. Comprobar soporte
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setError('Tu navegador no soporta reconocimiento de voz. Usa Chrome, Edge o Safari.');
      setStatus('error');
      return;
    }

    // 2. Comprobar conexión (Chrome la necesita)
    if (!navigator.onLine) {
      setError('Necesitas conexión a internet para el reconocimiento de voz.');
      setStatus('error');
      return;
    }

    // 3. Iniciar visualizador de volumen (opcional, no bloquea)
    startVolumeVisualizer();

    // 4. Crear recognition
    const recognition = new SR();
    recognition.lang = 'es-ES';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      console.log('[Voice] onstart');
      setIsListening(true);
      setStatus('listening');
    };

    recognition.onresult = (event) => {
      let interim = '';
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const r = event.results[i];
        if (r.isFinal) final += r[0].transcript;
        else interim += r[0].transcript;
      }
      if (final) {
        finalTranscriptRef.current += final;
        setTranscript(finalTranscriptRef.current);
        console.log('[Voice] onresult final:', final);
      }
      setInterimTranscript(interim);
    };

    recognition.onspeechend = () => {
      console.log('[Voice] onspeechend (usuario dejó de hablar)');
    };

    recognition.onend = () => {
      console.log('[Voice] onend. Transcript:', JSON.stringify(finalTranscriptRef.current));
      clearAutoStop();
      stopVolumeVisualizer();
      setIsListening(false);
      setInterimTranscript('');

      const txt = finalTranscriptRef.current.trim();
      if (txt) {
        processVoiceCommand(txt);
      } else {
        setStatus('idle');
        setError('No se detectó ninguna frase. Habla más cerca del micrófono o verifica los permisos.');
      }
    };

    recognition.onerror = (event) => {
      console.error('[Voice] onerror:', event.error, event.message);
      clearAutoStop();
      stopVolumeVisualizer();
      setIsListening(false);

      switch (event.error) {
        case 'no-speech':
          setError('No detecté voz. Habla más cerca del micrófono.');
          break;
        case 'audio-capture':
          setError('No se pudo acceder al micrófono.');
          break;
        case 'not-allowed':
          setError('Permiso de micrófono denegado. Actívalo en la barra de direcciones (icono 🔒).');
          break;
        case 'network':
          setError('Error de red. El reconocimiento de voz de Chrome necesita internet.');
          break;
        case 'aborted':
          // Silencio, fue detención manual
          break;
        default:
          setError(`Error de reconocimiento: ${event.error}`);
      }
      if (event.error !== 'aborted') setStatus('error');
    };

    recognitionRef.current = recognition;

    // 5. Iniciar
    try {
      recognition.start();
      timeoutRef.current = setTimeout(() => {
        console.log('[Voice] Auto-stop por timeout');
        try { recognition.stop(); } catch {}
      }, 12000);
    } catch (err) {
      console.error('[Voice] Error al iniciar:', err);
      setError('No se pudo iniciar el reconocimiento.');
      setStatus('error');
      stopVolumeVisualizer();
    }
  }, [stopAll, clearAutoStop, stopVolumeVisualizer, startVolumeVisualizer, processVoiceCommand]);

  const stopListening = useCallback(() => {
    console.log('[Voice] ===== stopListening (manual) =====');
    clearAutoStop();
    try { recognitionRef.current?.stop(); } catch {}
  }, [clearAutoStop]);

  const handleDeviceChange = useCallback((deviceId) => {
    setSelectedDeviceId(deviceId);
    const d = audioDevices.find((x) => x.deviceId === deviceId);
    if (d) setCurrentDeviceLabel(d.label || 'Micrófono');
  }, [audioDevices]);

  return (
    <VoiceContext.Provider
      value={{
        isListening, transcript, interimTranscript, response, error,
        panelOpen, status, volumeLevel,
        audioDevices, selectedDeviceId, currentDeviceLabel,
        setPanelOpen, startListening, stopListening, speak,
        handleDeviceChange, enumerateAudioDevices,
      }}
    >
      {children}
    </VoiceContext.Provider>
  );
}

export const useVoice = () => useContext(VoiceContext);
