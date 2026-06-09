# VoiceCommerce

Ecommerce de tecnología con integración de **Voice Commerce** (compras por voz). Permite a los usuarios navegar por un catálogo de productos electrónicos, gestionar un carrito de compras y realizar pedidos tanto de forma tradicional como mediante comandos de voz.

> 🔊 **Diferenciador clave:** Interactúa con toda la tienda usando tu voz. Busca productos, añádelos al carrito, consulta el total y confirma tu compra sin tocar el teclado.

---

## 📑 Tabla de contenidos

- [Descripción general](#-descripción-general)
- [Características principales](#-características-principales)
- [Stack tecnológico](#-stack-tecnológico)
- [Arquitectura general](#-arquitectura-general)
- [Requisitos previos](#-requisitos-previos)
- [Guía de instalación](#-guía-de-instalación)
- [Guía de uso](#-guía-de-uso)
  - [Uso tradicional](#uso-tradicional)
  - [Uso por voz](#uso-por-voz)
- [Comandos de voz disponibles](#-comandos-de-voz-disponibles)
- [Tests](#-tests)
- [Estructura del proyecto](#-estructura-del-proyecto)
- [Consideraciones importantes](#-consideraciones-importantes)
- [Autor](#-autor)

---

## 📝 Descripción general

VoiceCommerce es un prototipo funcional de ecommerce especializado en productos de tecnología que explora el paradigma del **Voice Commerce**. El sistema combina una interfaz web moderna y responsive con un backend robusto, y añade una capa de interacción por voz que permite a los usuarios realizar operaciones de compra de forma conversacional.

El proyecto está diseñado como demostración de concepto, priorizando la funcionalidad de voz mientras mantiene un ecommerce completo y operativo.

---

## ✨ Características principales

### Ecommerce tradicional
- **Catálogo de productos:** 20 productos de tecnología reales (smartphones, portátiles, auriculares, tablets, monitores, periféricos, televisores, cámaras).
- **Autenticación JWT:** Registro e inicio de sesión seguro.
- **Carrito persistente:** Los items se guardan en la base de datos y persisten entre sesiones.
- **Checkout simplificado:** Confirmación en un solo paso, sin necesidad de configurar dirección de envío (modo prototipo).
- **Panel de pedidos:** Historial de compras del usuario.

### Voice Commerce
- **Botón flotante de micrófono** en toda la aplicación.
- **Transcripción en tiempo real** con indicador visual de volumen.
- **Búsqueda por voz:** *"Buscar auriculares Bose"*.
- **Añadir al carrito por nombre:** *"Añadir iPhone"* — el sistema busca el producto y lo añade.
- **Consultar carrito:** *"Carrito"*.
- **Comprar por voz:** *"Comprar"* o *"Checkout"* — confirma el pedido y vacía el carrito.
- **Respuestas habladas:** El sistema responde en voz alta confirmando cada acción.

### Técnicas
- **API RESTful** documentada con Swagger (`/api-docs`).
- **Tests de integración** con Jest + Supertest (26 tests).
- **Seed de datos** automático para poblar MongoDB.

---

## 🛠 Stack tecnológico

| Capa | Tecnología | Versión |
|---|---|---|
| **Frontend** | React + Vite + Tailwind CSS | React 18, Vite 6, Tailwind 3 |
| **Backend** | Node.js + Express + Mongoose | Node 18+, Express 5, Mongoose 9 |
| **Base de datos** | MongoDB | 6+ |
| **Autenticación** | JWT + bcryptjs | — |
| **Voz (navegador)** | Web Speech API | STT + TTS nativos |
| **Testing** | Jest + Supertest | — |
| **Documentación** | Swagger UI | — |

---

## 🏗 Arquitectura general

```
┌─────────────────────────────────────────────────────────────┐
│                         CLIENTE                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  React 18 + Vite + Tailwind CSS   (Puerto 5173)    │   │
│  │  • Web Speech API (SpeechRecognition / TTS)         │   │
│  │  • Axios → Proxy → Backend                          │   │
│  └─────────────────────────────────────────────────────┘   │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP / JSON + Bearer Token
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                        SERVIDOR                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Node.js + Express                 (Puerto 3000)   │   │
│  │  ┌─────────┐ ┌──────────┐ ┌────────┐ ┌──────────┐  │   │
│  │  │  Auth   │ │ Products │ │  Cart  │ │ Checkout │  │   │
│  │  │ (JWT)   │ │ (CRUD)   │ │ (REST) │ │ (Orders) │  │   │
│  │  └─────────┘ └──────────┘ └────────┘ └──────────┘  │   │
│  │  ┌───────────────────────────────────────────────┐  │   │
│  │  │  Voice Module: intentMapper + responseBuilder │  │   │
│  │  │  • search_product  • add_to_cart              │  │   │
│  │  │  • get_cart_summary • checkout                │  │   │
│  │  └───────────────────────────────────────────────┘  │   │
│  └─────────────────────────────────────────────────────┘   │
└──────────────────────────┬──────────────────────────────────┘
                           │ Mongoose ODM
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                      BASE DE DATOS                           │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  MongoDB  (local: mongodb://localhost:27017/...)   │   │
│  │  • Users  • Products  • Cart  • Orders  • Categories│   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Flujo de Voice Commerce (detalle)

```
Usuario habla
    │
    ▼
[ Navegador ] ──Web Speech API (STT)──► Texto transcrito
    │
    ▼
[ Frontend ] ──Clasifica intent (regex)──► Intent + Entities
    │
    ▼
[ Backend  ] ──POST /voice/intent──────► intentMapper
    │                                         │
    │    ┌────────────────────────────────────┘
    │    ▼
    │  productService.search()
    │  cartService.addItem()
    │  checkoutService.checkout()
    │    │
    │    ▼
    │  responseBuilder (mensaje TTS)
    │    │
    └────┘
         ▼
[ Frontend ] ──SpeechSynthesis──► Respuesta hablada al usuario
         │
         ▼
    fetchCart() → UI actualizada
```

---

## 📋 Requisitos previos

- **Node.js** 18 o superior
- **MongoDB** 6 o superior (instalación local)
  - Windows: servicio `MongoDB` ejecutándose
  - macOS/Linux: `mongod` corriendo en el puerto por defecto
- **Navegador compatible con Web Speech API**
  - ✅ Google Chrome / Microsoft Edge (recomendado)
  - ❌ Firefox (no soporta SpeechRecognition)
  - ⚠️ Safari (soporte parcial)

> 💡 **Nota:** La Web Speech API requiere conexión a internet para el reconocimiento de voz, aunque la app corra en `localhost`.

---

## 🚀 Guía de instalación

### 1. Clonar el repositorio

```bash
git clone <URL-del-repo>
cd voice-commerce
```

### 2. Configurar el Backend

```bash
cd backend
cp .env.example .env
npm install
```

El archivo `.env` por defecto apunta a MongoDB local:
```
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/voicecommerce
JWT_SECRET=tu_clave_secreta
JWT_EXPIRES_IN=7d
```

> ⚠️ **Importante:** Cambia `JWT_SECRET` por una clave segura antes de usar en producción.

**Poblar la base de datos:**
```bash
npm run seed
```

### 3. Configurar el Frontend

```bash
cd ../frontend
npm install
```

El proxy ya está configurado en `vite.config.js` para apuntar a `http://localhost:3000`.

---

## ▶️ Guía de uso

### Iniciar el Backend

```bash
cd backend
npm start
```
- API REST: `http://localhost:3000`
- Documentación Swagger: `http://localhost:3000/api-docs`

### Iniciar el Frontend

```bash
cd frontend
npm run dev
```
- Aplicación web: `http://localhost:5173`

### Uso tradicional

1. **Registro/Login:** Crea una cuenta o inicia sesión.
2. **Explorar productos:** Navega por categorías o usa la barra de búsqueda.
3. **Añadir al carrito:** Desde la ficha de producto, pulsa "Añadir al carrito".
4. **Ver carrito:** Icono del carrito en la navbar.
5. **Confirmar compra:** En checkout, pulsa "Confirmar compra". El pedido se crea como simulado.
6. **Ver pedidos:** En tu perfil puedes ver el historial.

### Uso por voz

1. Pulsa el **botón flotante del micrófono** (esquina inferior derecha).
2. Concede permiso de micrófono cuando el navegador lo solicite.
3. Habla uno de los [comandos de voz](#-comandos-de-voz-disponibles).
4. El sistema transcribe, procesa, ejecuta la acción y responde en voz alta.

---

## 🎤 Comandos de voz disponibles

| Comando de ejemplo | Intent | Resultado |
|---|---|---|
| *"Buscar auriculares Bose"* | `search_product` | Muestra resultados de búsqueda |
| *"Añadir iPhone"* | `add_to_cart` | Busca "iPhone" y lo añade al carrito |
| *"Agregar dos auriculares"* | `add_to_cart` | Añade 2 unidades del mejor match |
| *"Carrito"* / *"Cesta"* | `get_cart_summary` | Lee el contenido y total del carrito |
| *"Comprar"* / *"Checkout"* | `checkout` | Crea el pedido y vacía el carrito |

### Cómo funciona por detrás

1. **Captura:** El navegador usa `SpeechRecognition` (Web Speech API) para transcribir audio a texto.
2. **Clasificación:** El frontend detecta la intención con expresiones regulares sobre el texto.
3. **Procesamiento:** El backend recibe el intent normalizado, ejecuta la lógica de negocio y devuelve una respuesta estructurada con mensaje para voz.
4. **Feedback:** El frontend reproduce la respuesta con `SpeechSynthesis` y actualiza la UI (carrito, resultados, etc.).

---

## 🧪 Tests

### Backend

```bash
cd backend
npm test
```

**Resultado esperado:** 26 tests pasando en 6 suites (auth, products, cart, checkout, voice, responseBuilder).

```
Test Suites: 6 passed, 6 total
Tests:       26 passed, 26 total
```

### Frontend

```bash
cd frontend
npm run build
```

El build debe completarse sin errores.

---

## 📁 Estructura del proyecto

```
voice-commerce/
├── backend/
│   ├── src/
│   │   ├── config/           # Configuración (DB, logger)
│   │   ├── controllers/      # Controladores REST
│   │   ├── middlewares/      # Auth, validación, errores
│   │   ├── models/           # Esquemas Mongoose
│   │   ├── routes/           # Definición de rutas
│   │   ├── services/         # Lógica de negocio
│   │   ├── tests/            # Tests de integración
│   │   ├── utils/            # Utilidades (API response, errores)
│   │   ├── voice/            # Módulo Voice Commerce
│   │   │   ├── intentMapper.js
│   │   │   ├── responseBuilder.js
│   │   │   └── voice.controller.js
│   │   ├── scripts/          # Seed de datos
│   │   └── server.js         # Punto de entrada
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/              # Clientes Axios
│   │   ├── components/       # Componentes reutilizables
│   │   ├── context/          # AuthContext, CartContext, VoiceContext
│   │   ├── pages/            # Páginas de la app
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
└── README.md
```

---

## ⚠️ Consideraciones importantes

- **Modo prototipo:** El checkout no procesa pagos reales ni requiere dirección de envío. Los pedidos se crean con estado `simulated` y una dirección dummy para facilitar la demostración.
- **Web Speech API:** El reconocimiento de voz requiere conexión a internet y funciona mejor en Chrome/Edge. En Firefox no está disponible.
- **Micrófono:** La primera vez que se usa la voz, el navegador solicitará permiso de micrófono. Si se deniega, el panel de voz muestra instrucciones para rehabilitarlo.
- **MongoDB local:** Asegúrate de que el servicio de MongoDB esté corriendo antes de iniciar el backend.

---

## 👤 Autor

Proyecto académico desarrollado como prototipo de Voice Commerce.
