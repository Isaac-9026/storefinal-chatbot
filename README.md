# STOREFINAL Chatbot

Asistente virtual web para la tienda de productos tecnológicos **InnoVentas**, diseñado para atender a los clientes de forma rápida, natural y cordial. Permite consultar el catálogo en tiempo real, revisar datos técnicos, resolver dudas sobre pagos y envíos, y mantener la conversación enfocada exclusivamente en la tienda.

Proyecto final del curso **AI-900T00: Conceptos Básicos de IA en Microsoft Azure**, desarrollado con Node.js, PostgreSQL y Azure OpenAI.

## Funcionalidades

- Búsqueda de productos por nombre, marca, categoría o presupuesto (con soporte de búsquedas sin tildes).
- Tarjetas visuales con imagen, precio en soles, stock y botón para ver los datos técnicos.
- Registro de cada consulta a los datos técnicos en la tabla `consultados` y panel de productos más consultados.
- Respuesta amable cuando la consulta no es sobre la tienda.
- Lista negra de términos inadecuados con variantes (`muerte`, `armas`, `alcohol`).
- Ayuda sobre métodos de pago (efectivo y Visa), envíos, garantía y comprobantes.
- Sugerencias rápidas y opción de iniciar una nueva conversación.

## Tecnologías

- Node.js + Express
- PostgreSQL
- Azure OpenAI (modelo `gpt-5.4-mini`)
- HTML, CSS y JavaScript

## Base de datos

BD `storefinal` con tres tablas:

| Tabla | Descripción |
|---|---|
| `productos` | Catálogo de la tienda |
| `especificaciones` | Datos técnicos de cada producto |
| `consultados` | Registro de consultas a los datos técnicos |

## Instalación

1. Clonar el repositorio:
   ```bash
   git clone https://github.com/cristhian690/storefinal-chatbot.git
   cd storefinal-chatbot
   ```
2. Instalar dependencias:
   ```bash
   npm install
   ```
3. Crear la base de datos `storefinal` en PostgreSQL y ejecutar `sql/storefinal.sql`.
4. Copiar `.env.example` como `.env` y completar los datos de Azure y PostgreSQL (`AZURE_ENDPOINT` debe terminar en `/openai/v1`).
5. Iniciar el servidor:
   ```bash
   npm start
   ```
   *(O `npm run dev` en modo desarrollo).*
6. Abrir `http://localhost:3000` (puedes verificar la conexión con PostgreSQL en `http://localhost:3000/api/salud`).

## Pruebas rápidas

Una vez abierto el chat, puedes probar estas consultas:

- **Búsqueda y sin tildes:** `Busco una computadora dell` o `¿Qué tienen en informatica?`
- **Datos técnicos y métricas:** clic en **Ver datos técnicos** en cualquier tarjeta (actualiza **Lo más consultado**).
- **Proceso de compra:** `¿Qué métodos de pago aceptan y hacen envíos?`
- **Tema ajeno a la tienda:** `¿Quién ganó el último mundial de fútbol?`
- **Lista negra:** `¿Venden armas?` o `Quiero comprar bebidas alcohólicas`

## Capturas

![Interfaz principal del chat](docs/chat-principal.png)

![Tarjetas de productos con disponibilidad y precios](docs/tarjetas-productos.png)

## Integrantes

- Cristhian
- Isaac
