# MiTienda: resumen de la estructura del proyecto

Tienda online full stack (ramo Full Stack II, DuocUC).
- **Frontend:** React 19 + Vite + React Router (carpeta `src/`).
- **Backend:** Spring Boot, Java 21, API REST con Swagger (carpeta `backend/`).
- **Pruebas:** Vitest en el frontend (junto a cada componente) y JUnit en el backend.

---

## 1. Base de datos

| Modo | Motor | Cuándo se usa |
|---|---|---|
| **Por defecto (desarrollo)** | **H2**, archivo local `backend/data/mitienda` que se genera al ejecutar (modo compatible con PostgreSQL) | Al ejecutar `npm run dev:full`. No hay que instalar nada. Los datos persisten al reiniciar. |
| **Perfil `postgres` (producción)** | **PostgreSQL 17** | Con `compose.yml` (Docker) y el perfil `postgres`. Requiere `DB_PASSWORD` y `MITIENDA_JWT_SECRET` en `.env`. |

- El esquema se crea con **Flyway**: `backend/src/main/resources/db/migration/V1__esquema_inicial.sql`.
- JPA corre en modo `validate`, o sea que no modifica el esquema por su cuenta.
- Los datos de demo se cargan solo en H2 (`SEED_DEMO=true`) desde `semillas-catalogo.json`. En PostgreSQL vienen desactivados.
- Los datos de H2 son locales: **no se comparten entre compañeros**.
- La carpeta `backend/data/` **no está en git** (está en `.gitignore`). Se crea sola la primera vez que se ejecuta el backend (`npm run dev:full` o `npm run backend`) y contiene `mitienda.mv.db` (la base) y `jwt.key` (la clave de firma de los tokens). Si no la ves, es que aún no has corrido el backend.

### Tablas

| Tabla | Contenido |
|---|---|
| `usuarios` | Nombre, email (único), contraseña en hash BCrypt, rol (`admin`, `vendedor`, `cliente`), RUN, dirección y estado activo. |
| `categorias` | Nombre y `padre_id`, que permite subcategorías. |
| `productos` | Código, nombre, marca, precio, stock, stock crítico, categoría, destacado, activo y `version` (control de concurrencia). |
| `sesiones` | Tokens de renovación (guardados como hash), expiración y si fueron revocados. |
| `pedidos` | Cliente, estado, datos de entrega, método de pago, subtotal, envío, total y clave de idempotencia. |
| `pedido_items` | Líneas de cada pedido, con nombre y precio copiados al momento de la compra. |
| `consultas` | Mensajes del formulario de contacto. |

---

## 2. Cuentas de demostración

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@duoc.cl | Admin123! |
| Cliente | cliente@duoc.cl | Cliente123! |
| Vendedor | vendedor@duoc.cl | Vendedor123! |

Tarjeta de pago simulada: `4242 4242 4242 4242` (aprobada) y `4000 0000 0000 0002` (rechazada).
No se hace ningún cobro real.

---

## 3. Raíz del proyecto

| Archivo o carpeta | Para qué sirve |
|---|---|
| `package.json` | Dependencias y scripts: `dev`, `dev:full`, `test`, `test:coverage`, `test:backend`, `build:full`. |
| `vite.config.js` / `index.html` | Configuración y punto de entrada del frontend. |
| `compose.yml` | Levanta PostgreSQL en Docker. |
| `.env.example` | Plantilla de variables de entorno. |
| `INICIAR_TIENDA.cmd`, `iniciar.sh`, `scripts/iniciar.mjs` | Inician frontend y backend juntos. |
| `scripts/` | Utilidades: `backend.mjs` (Maven), `java-tools.mjs` (Java portátil), `exportar-semillas.mjs`, `generar_documentos.py` (genera los Word), `crear-entrega.py` (empaqueta la entrega), `crear-vista.mjs`. |
| `docs/` | ERS v3, Backend y seguridad, Cobertura de testing, Propuesta Vitest (cada uno en `.md` y `.docx`), requisitos de la rúbrica, evidencia en JSON y carpeta `historico/`. |
| `LEEME_PRIMERO.txt`, `README.md`, `VER_TIENDA.html` | Instrucciones de arranque. |
| `public/` | Imágenes y archivos estáticos. |

---

## 4. Frontend (`src/`)

### 4.1 Páginas de la tienda (layout `TiendaLayout`)

| Ruta | Archivo | Qué hace | Acceso |
|---|---|---|---|
| `/` | `pages/home/Home.jsx` | Portada con carrusel, destacados y categorías. | Público |
| `/products` | `pages/products/Products.jsx` | Catálogo con filtros y búsqueda. | Público |
| `/products/:id` | `pages/products/ProductDetail.jsx` | Detalle del producto y botón de agregar al carrito. | Público |
| `/categories`, `/categories/:id` | `pages/products/Categories.jsx` | Navegación por categoría. | Público |
| `/cart` | `pages/checkout/Cart.jsx` | Carrito de compras. | Público |
| `/checkout`, `/payment` | `pages/checkout/Payment.jsx` | Datos de entrega y pago simulado. | Sesión iniciada |
| `/my-orders` | `pages/checkout/MyOrders.jsx` | Historial de compras del cliente. | Sesión iniciada |
| `/login` | `pages/auth/Login.jsx` | Inicio de sesión. | Público |
| `/signup` | `pages/auth/Signup.jsx` | Registro (siempre crea rol cliente). | Público |
| `/about` | `pages/company/About.jsx` | Quiénes somos. | Público |
| `/contact` | `pages/company/Contact.jsx` | Formulario de contacto (se guarda en la BD). | Público |
| `/blog`, `/blog/:id` | `pages/blog/Posts.jsx`, `Post.jsx` | Blog. Los textos están en `data/posts.js`, no vienen del backend. | Público |
| `*` | (en `App.jsx`) | Página "no encontrada". | Público |

### 4.2 Panel de administración (layout `AdminLayout`, rutas `/admin/...`)

| Ruta | Archivo | Qué hace | Roles |
|---|---|---|---|
| `/admin` | `admin/Dashboard.jsx` | Resumen general. | admin |
| `/admin/products` | `admin/Products.jsx` | Lista de productos. | admin, vendedor |
| `/admin/products/new`, `/:id/edit` | `admin/ProductForm.jsx` | Crear o editar producto. | admin, vendedor |
| `/admin/products/:id` | `admin/ProductDetail.jsx` | Detalle del producto. | admin, vendedor |
| `/admin/products/reports` | `admin/ProductReports.jsx` | Reportes de inventario. | admin, vendedor |
| `/admin/categories` (+ `new`, `:id/edit`) | `admin/Categories.jsx`, `CategoryForm.jsx` | CRUD de categorías. | admin |
| `/admin/orders` | `admin/Orders.jsx` | Lista de pedidos y cambio de estado. | admin, vendedor |
| `/admin/orders/new` | `admin/OrderForm.jsx` | Venta manual. | admin |
| `/admin/orders/:id` | `admin/OrderDetail.jsx` | Detalle del pedido. | admin, vendedor |
| `/admin/users` (+ `new`, `:id`, `:id/edit`) | `admin/Users.jsx`, `UserForm.jsx`, `UserDetail.jsx` | CRUD de usuarios y roles. | admin |
| `/admin/users/:id/orders` | `admin/UserOrders.jsx` | Pedidos de un usuario. | admin |
| `/admin/reports` | `admin/Reports.jsx` | Reporte de ventas. | admin |
| `/admin/profile` | `admin/Profile.jsx` | Perfil propio. | cualquier rol con acceso al panel |

> `AdminLayout.jsx` envuelve todo `/admin` en `RequireRole` para admin y vendedor. Por eso las rutas de productos, pedidos y perfil no repiten esa protección en `App.jsx`. Las de solo admin sí la repiten. El backend vuelve a comprobar los permisos en cada endpoint.

### 4.3 Componentes (`src/components/`)

- **`layout/` (estructura de la página):** `Header`, `Footer`, `PageTransition`, `ScrollToTop`, `CartMessage`, `ConnectionBoundary` (muestra error si no carga el catálogo).
- **`navigation/` (búsqueda y categorías):** `SearchBar`, `CategoryMenu`, `CategoryDropdown`, `Breadcrumb`.
- **`products/`:** `ProductCard`, `ProductImage`, `ProductFilters`.
- **`auth/`:** `AuthDialog`, `RequireRole` (protege rutas por rol).
- **`common/`:** `ConfirmDialog`.
- **`home/`:** `HeroCarousel` (hoy ninguna página lo usa).
- **`admin/`:** `AdminSidebar`, `AdminTitle`, `AdminIcon`.
- **`pedidos/` (los usan la tienda y el panel):** `EstadoBadge`, `EstadoSelect`, `OrderInfo`, `OrderItemsTable`, `OrderTable`, `OrderProductPicker`.

### 4.4 Estado global (`src/context/`)

Orden de los providers en `main.jsx`: Auth → Category → Product → Pedido → Usuarios → Cart → ConnectionBoundary.

| Contexto | Función |
|---|---|
| `AuthContext` | Sesión del usuario: login, registro, logout y restaurar sesión al recargar. |
| `CategoryContext` | Lista y CRUD de categorías. |
| `ProductContext` | Lista y CRUD de productos. |
| `PedidoContext` | Pedidos, compra, cambio de estado y eliminación. |
| `UsuariosContext` | CRUD de usuarios (solo admin). |
| `CartContext` | Carrito. Se guarda en `localStorage` solo con id y cantidad. Precio y stock se leen del catálogo. |

### 4.5 Otras carpetas

| Carpeta | Contenido |
|---|---|
| `services/api.js` | Cliente HTTP. Guarda el JWT en memoria, maneja CSRF, renueva la sesión y traduce errores. |
| `hooks/` | `useApiList` (carga listas desde la API), `useLocalStorage`, `useTitulo`. |
| `layouts/` | `TiendaLayout` (tienda) y `AdminLayout` (panel). |
| `utils/` | `permisos.js` (a dónde redirigir tras el login), `checkout.js`, `filtrarProductos.js`, `inventario.js`, `reporteVentas.js`, `formatearFecha.js`. |
| `data/` | Datos estáticos: posts del blog, estados de pedido, imágenes por categoría y producto. |
| `styles/` | CSS por página o componente. |
| `test/` | Utilidades de prueba: `render.jsx`, `server.js` (mock de la API), `setup.js`. |

---

## 5. Backend (`backend/src/main/java/cl/mitienda/`)

| Archivo | Función |
|---|---|
| `MiTiendaApplication` | Arranque de Spring Boot. |
| `AuthController` / `AuthService` | Registro, login, refresh, logout y `/me`. |
| `ProductoController`, `CategoriaController`, `UsuarioController`, `PedidoController`, `ConsultaController`, `SaludController` | Un controlador por recurso: productos, categorías, usuarios, pedidos, consultas y `/api/health`. |
| `CatalogoService` | Lógica de productos y categorías. |
| `UsuariosService` | Lógica de usuarios. |
| `PedidosService` | Compra, stock, envío, idempotencia y estados. |
| `SecurityConfig` | JWT HS256, BCrypt, CORS, CSRF y reglas de acceso por ruta. |
| `JwtAuthFilter` | Lee el JWT de cada petición. |
| `OpenApiConfig` | Configuración de Swagger. |
| `FrontendController` | Entrega `index.html` en las rutas del frontend, para cuando todo corre desde un solo JAR. |
| `dto/request`, `dto/response`, `DtoMapper` | Objetos de entrada (validados) y de salida de la API, y el conversor entidad a DTO. |
| `ApiErrorHandler`, `ApiException` | Errores en formato `application/problem+json`. |
| Entidades (`model/`) | `Usuario`, `Categoria`, `Producto`, `Pedido`, `PedidoItem`, `Sesion`, `Consulta`. |
| `repository/` | Una interfaz JPA por entidad. |
| `Semillas` | Carga los datos de demo. |

**Pruebas del backend:** `ApiIntegrationTest` y `MiTiendaApplicationTests`.

### Reglas de negocio importantes
- El **precio, el envío y el stock los calcula el servidor**. El frontend no puede manipularlos.
- Envío a domicilio: **$4.990**, gratis si el subtotal es de **$100.000 o más**. El retiro en tienda no tiene costo.
- Estados de pedido: `pagado` → `en preparación` → `entregado`, o `cancelado`. Cancelar **repone el stock** una sola vez.
- Las compras llevan el header `Idempotency-Key` para evitar pedidos duplicados.
- Eliminar un producto o un usuario lo **desactiva** (no lo borra). Solo se puede eliminar un pedido si está cancelado.
- Seguridad: el JWT dura 10 min. La renovación va en una cookie HttpOnly (`mitienda_refresh`, 7 días). Todo lo que modifica datos lleva protección CSRF.

---

## 6. Endpoints de la API

Base: `/api`. Documentación interactiva en `http://127.0.0.1:8080/swagger-ui.html`.

### 6.1 Autenticación (`/api/auth`)

| Método | Ruta | Función | Acceso |
|---|---|---|---|
| GET | `/auth/csrf` | Entrega el token CSRF que se envía antes de los formularios. | Público |
| POST | `/auth/registro` | Crea una cuenta. Siempre con rol cliente. | Público |
| POST | `/auth/login` | Inicia sesión: devuelve el JWT y deja la cookie de renovación. | Público |
| POST | `/auth/refresh` | Restaura la sesión y rota la cookie de renovación. | Público (con cookie) |
| POST | `/auth/logout` | Revoca la sesión y borra la cookie. | Público |
| GET | `/auth/me` | Datos de la cuenta autenticada, sin contraseña. | Sesión |

### 6.2 Utilidad

| Método | Ruta | Función | Acceso |
|---|---|---|---|
| GET | `/health` | Comprueba que la API está arriba. | Público |

### 6.3 Productos

| Método | Ruta | Función | Acceso |
|---|---|---|---|
| GET | `/productos` | Lista el catálogo público. | Público |
| GET | `/productos/{id}` | Consulta un producto. | Público |
| POST | `/productos` | Crea un producto. | admin, vendedor |
| PUT | `/productos/{id}` | Edita un producto. | admin, vendedor |
| DELETE | `/productos/{id}` | Retira (desactiva) un producto. | admin |

### 6.4 Categorías

| Método | Ruta | Función | Acceso |
|---|---|---|---|
| GET | `/categorias` | Lista categorías y subcategorías. | Público |
| POST | `/categorias` | Crea una categoría. | admin |
| PUT | `/categorias/{id}` | Edita una categoría. | admin |
| DELETE | `/categorias/{id}` | Elimina una categoría sin dependencias. | admin |

### 6.5 Usuarios

| Método | Ruta | Función | Acceso |
|---|---|---|---|
| GET | `/usuarios` | Lista usuarios, sin contraseñas. | admin |
| GET | `/usuarios/{id}` | Consulta un usuario. | admin |
| POST | `/usuarios` | Crea un usuario y le asigna rol. | admin |
| PUT | `/usuarios/{id}` | Edita datos y rol. Revoca sus sesiones si cambia la seguridad. | admin |
| DELETE | `/usuarios/{id}` | Desactiva al usuario y revoca sus sesiones. | admin |

### 6.6 Pedidos

| Método | Ruta | Función | Acceso |
|---|---|---|---|
| GET | `/pedidos` | Lista pedidos. El cliente solo ve los suyos. | Sesión |
| GET | `/pedidos/{id}` | Consulta un pedido (el cliente, solo el propio). | Sesión |
| POST | `/pedidos` | Compra. Requiere header `Idempotency-Key`. Valida precios y stock en el servidor. | Sesión |
| POST | `/admin/pedidos` | Registra una venta manual a un cliente registrado. Requiere `Idempotency-Key`. | admin |
| PATCH | `/pedidos/{id}/estado` | Cambia el estado. Si es cancelación, repone stock. | admin, vendedor |
| DELETE | `/pedidos/{id}` | Elimina un pedido cancelado. | admin |

### 6.7 Consultas de contacto

| Método | Ruta | Función | Acceso |
|---|---|---|---|
| POST | `/consultas` | Guarda un mensaje del formulario de contacto. | Público |
| GET | `/consultas` | Lista las consultas recibidas. | admin |

**Total: 30 endpoints.**

> No hay un endpoint para modificar el contenido de un pedido, solo su estado.
> `POST /consultas` lo usa `pages/company/Contact.jsx`. Ninguna pantalla del panel lee `GET /consultas`, así que esas consultas solo se ven por Swagger o directo en la BD.
