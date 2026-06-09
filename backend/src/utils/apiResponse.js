/**
 * Construye una respuesta API estandarizada.
 * Incluye un campo `message` legible, útil para respuestas de voz (TTS).
 */
const apiResponse = (res, statusCode, message, data = null, meta = null) => {
  const response = {
    success: statusCode >= 200 && statusCode < 300,
    message,
  };

  if (data !== null && data !== undefined) {
    response.data = data;
  }

  if (meta !== null && meta !== undefined) {
    response.meta = meta;
  }

  return res.status(statusCode).json(response);
};

module.exports = apiResponse;
