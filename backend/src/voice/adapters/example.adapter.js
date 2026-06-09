/**
 * Ejemplo de adaptador para un asistente de voz.
 *
 * Este archivo sirve como plantilla para futuros adaptadores
 * (Alexa Skills Kit, Google Actions, Whisper, etc.)
 *
 * Un adaptador debe:
 * 1. Recibir la entrada cruda del proveedor de voz.
 * 2. Extraer la intención y las entidades.
 * 3. Enviar un POST a /api/v1/voice/intent con el usuario autenticado.
 * 4. Convertir la respuesta en formato adecuado para el proveedor.
 */

const buildVoiceRequest = (rawInput) => {
  // Ejemplo simplificado
  return {
    intent: rawInput.intent || 'unknown',
    entities: rawInput.entities || {},
  };
};

module.exports = {
  buildVoiceRequest,
};
