# Tienda VaPro - Fullstack (React + Spring Boot)

Proyecto de tienda digital de videojuegos desarrollado para la asignatura de Desarrollo Fullstack II en Duoc UC.

## Integrantes 
- Vicente Provoste
- Agustín Vásquez

---

## Descripción del Proyecto
Plataforma web **VaPro** desarrollada con arquitectura Fullstack compuesta por un frontend en **React 19**, **TypeScript** y **Vite**, conectado a una API REST en **Spring Boot (Java 21)** con base de datos **PostgreSQL 15** en **Docker Compose** y documentación de endpoints en **Swagger / OpenAPI**.

### Módulos y Funcionalidades
- **Página Principal (Inicio):** Vitrina interactiva con carrusel de títulos destacados y catálogo con acceso rápido a compra y vista en detalle.
- **Catálogo de Productos:** Listado completo de videojuegos obtenido desde `/api/juegos` con tarjetas interactivas.
- **Detalle de Videojuegos:** Ficha técnica con selector dinámico de miniaturas (portada / captura de gameplay), selector de copias (1 a 10) y adición al carrito.
- **Carrito de Compras:** Gestión de cantidades por producto (`+` / `-`), subtotales en tiempo real, total general, vaciado de carrito y simulación de compra con recibo personalizado.
- **Autenticación (Login):** Validación de correos institucionales (@duoc.cl, @profesor.duoc.cl, @gmail.com), contraseñas de 4 a 10 caracteres y redirección condicionada por rol.
- **Registro de Usuarios (Sign-up):** Validación de RUN chileno con algoritmo de dígito verificador (módulo 11), selectores dinámicos en cascada de regiones y comunas de Chile, términos y condiciones.
- **Panel de Administración (Admin):**
  - **Mantenedor de Juegos:** CRUD completo conectado a `/api/juegos` con búsqueda en tiempo real, alerta visual de stock crítico, carga y vista previa de carátula.
  - **Mantenedor de Usuarios:** CRUD de cuentas conectado a `/api/usuarios` con asignación de roles (Administrador, Vendedor, Cliente), validación de RUN y comuna.
  - **Control de Acceso:** Restricción por rol (el rol Vendedor solo tiene acceso a la gestión de productos).
- **Blog de Noticias:** Publicaciones y artículos detallados de novedades del gaming.
- **Sobre Nosotros:** Historia institucional, misión, visión y equipo de desarrollo.
- **Contacto y Soporte:** Información de atención y formulario con confirmación.

---

## Ramas del Repositorio
- `main`: Versión principal Fullstack (Frontend React + Backend Spring Boot) lista para entrega.
- `Backend`: Rama de desarrollo e integración del Backend Spring Boot con PostgreSQL, Docker Compose y Swagger.
- `React`: Rama con la migración a componentes en React 19 + TypeScript + Vite.
- `Javascript`: Rama con la versión original desarrollada en HTML5, CSS3 y Vanilla JavaScript.

---

## Tecnologías Utilizadas
- **React 19**
- **React Router (react-router-dom)**
- **TypeScript**
- **Vite**
- **Bootstrap 5**
- **Java 21 & Spring Boot**
- **Spring Data JPA & PostgreSQL 15 (Docker Compose)**
- **SpringDoc OpenAPI (Swagger UI)**

---

## Ejecución del Proyecto

### 1. Base de Datos PostgreSQL y Backend (`backend/`)
1. **Levantar contenedor PostgreSQL en Docker (puerto `5433:5432`):**
   ```powershell
   cd backend
   docker compose up -d
   ```
2. **Iniciar servidor Spring Boot (puerto `4040`):**
   ```powershell
   .\mvnw.cmd spring-boot:run
   ```
3. **Abrir Swagger UI:**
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
3. **Compilar y validar código:**
   ```bash
   npm run build
   npm run lint
   ```

---

## Credenciales de Prueba
- **Administrador:** `admin@duoc.cl` | Contraseña: `1234`
- **Vendedor:** `carlos.vargas@profesor.duoc.cl` | Contraseña: `1234`
- **Cliente:** `matias.perez@gmail.com` | Contraseña: `1234`
- **RUN chileno de prueba:** `19011022K`
