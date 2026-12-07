# Tienda VaPro — Fullstack (React + Spring Boot + PostgreSQL + JWT)

Plataforma e-commerce de videojuegos digitales desarrollada para la asignatura **DSY1104 — Desarrollo Fullstack II** en **Duoc UC**.

## Integrantes
- **Vicente Provoste**
- **Agustín Vásquez**

---

## Arquitectura y Módulos

- **Vitrina Pública (`React 19` + `TypeScript` + `React Router` + `Bootstrap 5`):**
  - **Inicio, Catálogo, Categorías y Ofertas:** Catálogo dinámico consumido en tiempo real desde PostgreSQL (`/api/juegos` y `/api/categorias`), con búsqueda, filtro por género, descuentos porcentuales y soporte de juegos gratuitos (`FREE`).
  - **Detalle de Videojuego:** Galería interactiva de capturas, disponibilidad de inventario y adición al carrito.
  - **Carrito Persistente y Checkout (`/api/carrito` y `/api/boletas`):** Carrito vinculado al usuario autenticado en PostgreSQL, autocompletado de datos de cliente en Checkout, descuento transaccional de stock y emisión de boleta electrónica con número de orden.
  - **Blog, Sobre Nosotros y Contacto:** Contenido semántico HTML5 (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`), video embebido y formulario de contacto validado.
- **Seguridad y Roles (`Spring Security` + `JWT` + `BCrypt`):**
  - **`ROLE_ADMIN` (Administrador):** Acceso completo a Dashboard con métricas en tiempo real, Órdenes/Boletas, Mantenedor de Productos (con filtro y alertas de stock crítico), Mantenedor de Categorías, Mantenedor de Usuarios y Perfil.
  - **`ROLE_VENDEDOR` (Vendedor):** Acceso restringido exclusivamente a la visualización del inventario de productos y detalle, junto con las órdenes/boletas emitidas y su desglose.
  - **`ROLE_CLIENTE` (Cliente):** Acceso a la tienda, carrito persistente y proceso de compra.
- **Testing Automatizado:**
  - **Frontend (`Vitest` + `React Testing Library`):** Pruebas unitarias sobre validaciones, renderizado de listas, renderizado condicional, propiedades (`props`), gestión de estado (`state`) y simulación de eventos.
  - **Backend (`JUnit 5` + `Mockito`):** Pruebas unitarias sobre reglas de negocio, firma/validación JWT, inventario y checkout con generación de boletas.

---

## Tecnologías Utilizadas
- **Frontend:** React 19, React Router 7, TypeScript 6, Vite 8, Bootstrap 5, Vitest & Testing Library
- **Backend:** Java 21, Spring Boot 4.1.3, Spring Security 7, Spring Data JPA, JJWT 0.13.0, BCrypt, SpringDoc OpenAPI (Swagger UI)
- **Base de Datos:** PostgreSQL 15 Alpine en Docker Compose

---

## Ejecución del Proyecto

### 1. Base de Datos PostgreSQL y Backend (`backend/`)
1. **Levantar contenedor PostgreSQL en Docker (puerto `5433:5432`):**
   ```powershell
   cd backend
   docker compose down -v
   docker compose up -d
   ```
2. **Iniciar servidor Spring Boot (puerto `4040`):**
   ```powershell
   .\mvnw.cmd spring-boot:run
   ```
3. **Ejecutar pruebas unitarias del Backend:**
   ```powershell
   .\mvnw.cmd test
   ```
4. **Documentación interactiva Swagger UI (con botón `Authorize` Bearer JWT):**
   `http://localhost:4040/swagger-ui/index.html`

### 2. Frontend React (puerto `5173`)
1. **Instalar dependencias:**
   ```bash
   npm install
   ```
2. **Iniciar servidor de desarrollo:**
   ```bash
   npm run dev
   ```
3. **Ejecutar pruebas unitarias, linter y compilación:**
   ```bash
   npm test
   npm run lint
   npm run build
   ```

---

## Cuentas Iniciales en PostgreSQL (Contraseña cifrada con BCrypt)
- **Administrador (`ROLE_ADMIN`):** `admin@duoc.cl` | Contraseña: `1234`
- **Vendedor (`ROLE_VENDEDOR`):** `carlos.vargas@profesor.duoc.cl` | Contraseña: `1234`
- **Cliente (`ROLE_CLIENTE`):** `matias.perez@gmail.com` | Contraseña: `1234` | RUN: `19011022K`
