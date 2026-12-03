# Tienda VaPro - Fullstack (React + Spring Boot + JWT)

Proyecto de tienda digital de videojuegos desarrollado para la asignatura de Desarrollo Fullstack II en Duoc UC.

## Integrantes
- Vicente Provoste
- Agustín Vásquez

---

## Descripción del Proyecto
Plataforma web **VaPro** desarrollada con arquitectura Fullstack compuesta por un frontend en **React 19**, **TypeScript** y **Vite**, conectado a una API REST en **Spring Boot 4.1.3 (Java 21)** asegurada con **Spring Security + JWT (JJWT 0.13.0)**, base de datos **PostgreSQL 15** en **Docker Compose** y documentación interactiva en **Swagger / OpenAPI**.

### Módulos y Funcionalidades
- **Página Principal (Inicio) y Catálogo:** Vitrina interactiva y catálogo completo obtenidos en tiempo real desde `/api/juegos` en PostgreSQL, con filtro por categoría y vista en detalle.
- **Detalle de Videojuegos:** Ficha técnica con selector de miniaturas (portada / captura de gameplay), selector de copias y adición al carrito en PostgreSQL.
- **Carrito de Compras Persistente (`/api/carrito`):** Asociado al usuario autenticado mediante JWT, con actualización de cantidades, eliminación, vaciado y checkout con descuento de stock en PostgreSQL.
- **Autenticación y Registro con JWT (`/api/auth/login` y `/api/auth/register`):** Contraseñas cifradas con **BCrypt**, emisión de tokens JWT firmados (HMAC-SHA) y control de acceso por roles (`ROLE_ADMIN`, `ROLE_VENDEDOR`, `ROLE_CLIENTE`) almacenados en tablas `roles` y `usuario_roles`.
- **Panel de Administración (Admin):**
  - **Mantenedor de Juegos:** CRUD completo conectado a `/api/juegos` (protegido para `ROLE_ADMIN` y `ROLE_VENDEDOR`).
  - **Mantenedor de Usuarios:** CRUD de cuentas conectado a `/api/usuarios` (protegido exclusivamente para `ROLE_ADMIN`) con validación de RUN chileno, correos institucionales, roles y comunas.
- **Blog, Sobre Nosotros y Contacto:** Secciones informativas y formulario de contacto.

---

## Tecnologías Utilizadas
- **React 19**, **React Router (`react-router-dom`)**, **TypeScript**, **Vite**, **Bootstrap 5**
- **Java 21 & Spring Boot 4.1.3**
- **Spring Security 7 + JJWT 0.13.0 + BCrypt**
- **Spring Data JPA & PostgreSQL 15 (Docker Compose)**
- **SpringDoc OpenAPI (Swagger UI con Authorize Bearer JWT)**

---

## Ejecución del Proyecto

### 1. Base de Datos PostgreSQL y Backend (`backend/`)
1. **Levantar contenedor PostgreSQL en Docker (puerto `5433:5432`):**
   ```powershell
   cd backend
   docker compose down -v
   docker compose up -d
   ```
   *(El `down -v` inicial asegura aplicar el esquema actualizado de `backup.sql` con `roles`, `usuarios` y `usuario_roles` en un volumen limpio.)*
2. **Iniciar servidor Spring Boot (puerto `4040`):**
   ```powershell
   .\mvnw.cmd spring-boot:run
   ```
3. **Abrir Swagger UI (con botón Authorize Bearer JWT):**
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
   npm run lint
   npm run build
   ```

---

## Credenciales Iniciales en PostgreSQL (Contraseña cifrada con BCrypt)
- **Administrador (`ROLE_ADMIN`):** `admin@duoc.cl` | Contraseña: `1234`
- **Vendedor (`ROLE_VENDEDOR`):** `carlos.vargas@profesor.duoc.cl` | Contraseña: `1234`
- **Cliente (`ROLE_CLIENTE`):** `matias.perez@gmail.com` | Contraseña: `1234`
- **RUN chileno de prueba:** `19011022K`
