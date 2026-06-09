# Guía de la API — VoiceCommerce Backend

API RESTful para un ecommerce de tecnología preparada para la integración con **Voice Commerce**.

---

## Requisitos

- Node.js 18+
- MongoDB 6+ (local o Docker)

## Instalación rápida

```bash
npm install
```

### Opción A — MongoDB con Docker

```bash
docker-compose up -d
```

### Opción B — MongoDB local

Asegúrate de que MongoDB esté corriendo en `mongodb://localhost:27017/voicecommerce`.

## Variables de entorno

Copia `.env.example` a `.env` y ajusta los valores:

```bash
cp .env.example .env
```

| Variable | Descripción |
|----------|-------------|
| `PORT` | Puerto del servidor (por defecto 3000) |
| `MONGODB_URI` | URI de conexión a MongoDB |
| `JWT_SECRET` | Clave secreta para firmar tokens |
| `JWT_EXPIRES_IN` | Tiempo de expiración del JWT |

## Scripts

```bash
npm run dev        # Iniciar en modo desarrollo con nodemon
npm start          # Iniciar en producción
npm test           # Ejecutar tests de integración
npm run seed       # Poblar la base de datos con productos de ejemplo
```

## Documentación Swagger

Una vez arrancado el servidor, accede a:

```
http://localhost:3000/api-docs
```

---

## Endpoints principales

### Autenticación

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Registrar usuario |
| POST | `/api/v1/auth/login` | Iniciar sesión |
| GET | `/api/v1/auth/me` | Perfil del usuario |

**Ejemplo de registro:**

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"usuario@ejemplo.com","password":"123456","firstName":"Ana","lastName":"López"}'
```

### Productos

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/v1/products` | Listado paginado |
| GET | `/api/v1/products/search?q=iphone` | Búsqueda por voz/texto |
| GET | `/api/v1/products/:id` | Detalle de producto |

### Carrito

Requiere autenticación (`Authorization: Bearer <token>`).

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/v1/cart` | Ver carrito |
| POST | `/api/v1/cart/items` | Añadir producto |
| PATCH | `/api/v1/cart/items/:productId` | Cambiar cantidad |
| DELETE | `/api/v1/cart/items/:productId` | Eliminar producto |
| DELETE | `/api/v1/cart` | Vaciar carrito |

### Checkout

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/v1/checkout` | Confirmar compra y crear pedido |

### Pedidos

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/v1/orders` | Listar pedidos |
| GET | `/api/v1/orders/:id` | Detalle de pedido |

---

## Endpoints de voz (preparados para Voice Commerce)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/v1/voice/intent` | Ejecuta una intención parseada |
| POST | `/api/v1/voice/search` | Búsqueda conversacional |
| GET | `/api/v1/voice/cart-summary` | Resumen del carrito listo para TTS |

### Ejemplo: intención de búsqueda

```bash
curl -X POST http://localhost:3000/api/v1/voice/search \
  -H "Content-Type: application/json" \
  -d '{"q":"auriculares Sony"}'
```

**Respuesta:**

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

### Ejemplo: intención para añadir al carrito

```bash
curl -X POST http://localhost:3000/api/v1/voice/intent \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "intent": "add_to_cart",
    "entities": {
      "productId": "<id-del-producto>",
      "quantity": 1
    }
  }'
```

### Ejemplo: resumen del carrito por voz

```bash
curl -X GET http://localhost:3000/api/v1/voice/cart-summary \
  -H "Authorization: Bearer <token>"
```

**Respuesta típica:**

```json
{
  "success": true,
  "message": "Tu carrito tiene 2 artículos: AirPods Pro 2, iPhone 15 128GB Negro. El total es 1188.00 euros.",
  "data": { ... }
}
```

---

## Intenciones soportadas por `/voice/intent`

| Intención | Entidades esperadas | Acción |
|-----------|---------------------|--------|
| `search_product` | `query`, `product`, `brand` | Busca productos por texto |
| `add_to_cart` | `productId`, `quantity` | Añade producto al carrito |
| `remove_from_cart` | `productId` | Elimina producto del carrito |
| `get_cart_summary` | — | Devuelve resumen del carrito |
| `checkout` | `paymentMethod` | Crea el pedido |

---

## Notas de integración para Voice Commerce

1. **La API es agnóstica al proveedor de voz.** Alexa, Google Assistant, Whisper, etc., solo tienen que enviar intenciones normalizadas a `/voice/intent`.
2. **Todas las respuestas relevantes incluyen `message`.** El campo `message` está pensado para ser leído directamente por un servicio TTS.
3. **El frontend web y el asistente de voz usan los mismos servicios.** No hay lógica de negocio duplicada.
4. **Autenticación stateless con JWT.** El asistente de voz puede autenticar al usuario con un token de corta duración obtenido tras vincular la cuenta.
5. **Búsqueda enriquecida.** El modelo `Product` incluye `keywords` y `voiceFriendlyDescription` para mejorar la interpretación de comandos de voz.

---

## Seed de datos

El proyecto incluye 20 productos de tecnología/electrónica y 8 categorías de ejemplo. Para poblar la base de datos:

```bash
npm run seed
```
