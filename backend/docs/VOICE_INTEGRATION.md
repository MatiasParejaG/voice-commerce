# Guía de Integración Voice Commerce

Este documento describe cómo integrar cualquier asistente de voz con el backend de VoiceCommerce.

## Arquitectura general

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Asistente de  │     │  Adaptador de    │     │   VoiceCommerce │
│     Voz         │────▶│     Voz          │────▶│     Backend     │
│ (Alexa/Google)  │     │ (intentMapper)   │     │  (Node/Express) │
└─────────────────┘     └──────────────────┘     └─────────────────┘
                              │                           │
                              │ 1. Recibe audio           │
                              │ 2. Convierte a texto      │
                              │ 3. Extrae intent + entities
                              │ 4. Llama a /voice/intent  │
                              │ 5. Recibe message + data  │
                              │ 6. Convierte message a voz│
```

## Contrato de intenciones

Todas las peticiones al endpoint `/api/v1/voice/intent` deben seguir este formato:

```json
{
  "intent": "nombre_de_la_intencion",
  "entities": {
    "clave1": "valor1",
    "clave2": "valor2"
  }
}
```

## Intenciones soportadas

### `search_product`

Busca productos en el catálogo por nombre, marca o palabras clave.

**Entities:**

```json
{
  "query": "auriculares",
  "brand": "Sony"
}
```

**Respuesta típica:**

```json
{
  "success": true,
  "message": "He encontrado 1 productos. Los primeros son: Sony WH-1000XM5 Negro a 399 euros.",
  "data": {
    "products": [...],
    "meta": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
  }
}
```

### `add_to_cart`

Añade un producto al carrito del usuario autenticado.

**Entities:**

```json
{
  "productId": "664f...",
  "quantity": 1
}
```

**Respuesta típica:**

```json
{
  "success": true,
  "message": "He añadido Sony WH-1000XM5 Negro al carrito. El total ahora es 399.00 euros.",
  "data": { ... }
}
```

### `remove_from_cart`

Elimina un producto del carrito.

**Entities:**

```json
{
  "productId": "664f..."
}
```

### `get_cart_summary`

Devuelve un resumen del carrito listo para ser leído por TTS.

**Entities:** vacío `{}`

**Respuesta típica:**

```json
{
  "success": true,
  "message": "Tu carrito tiene 2 artículos: AirPods Pro 2, iPhone 15 128GB Negro. El total es 1188.00 euros.",
  "data": { ... }
}
```

### `checkout`

Confirma la compra y crea el pedido.

**Entities:**

```json
{
  "paymentMethod": "simulated"
}
```

**Respuesta típica:**

```json
{
  "success": true,
  "message": "Pedido confirmado con número VC-ABC123. El total es 399.00 euros. Recibirás tu pedido en la dirección indicada.",
  "data": { ... }
}
```

## Flujo de autenticación para voz

1. El usuario vincula su cuenta de VoiceCommerce con el asistente de voz.
2. El backend emite un JWT de corta duración específico para sesiones de voz.
3. El asistente envía ese JWT en el header `Authorization: Bearer <token>`.
4. El backend identifica al usuario y ejecuta la acción sobre su cuenta.

## Recomendaciones para el frontend de voz

- Siempre usa el campo `message` de la respuesta como texto principal para TTS.
- Usa el campo `data` para mostrar información visual complementaria en pantallas.
- En caso de error, lee `message` al usuario y registra `code` para diagnóstico.
- Para búsquedas ambiguas, muestra los primeros 3 resultados y pregunta al usuario cuál quiere.

## Ejemplo completo con cURL

### 1. Login del usuario

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"usuario@ejemplo.com","password":"123456"}'
```

### 2. Buscar producto por voz

```bash
curl -X POST http://localhost:3000/api/v1/voice/search \
  -H "Content-Type: application/json" \
  -d '{"q":"auriculares Sony"}'
```

### 3. Añadir al carrito por voz

```bash
curl -X POST http://localhost:3000/api/v1/voice/intent \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{
    "intent": "add_to_cart",
    "entities": {
      "productId": "<ID_DEL_PRODUCTO>",
      "quantity": 1
    }
  }'
```

### 4. Confirmar compra por voz

```bash
curl -X POST http://localhost:3000/api/v1/voice/intent \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{
    "intent": "checkout",
    "entities": {
      "paymentMethod": "simulated"
    }
  }'
```
