# Tienda VaPro — Fullstack (React + Spring Boot + PostgreSQL + JWT)

Proyecto de tienda digital de videojuegos desarrollado para la asignatura **DSY1104 — Desarrollo Fullstack II** en **Duoc UC**.

## Integrantes
- **Vicente Provoste**
- **Agustín Vásquez**

---

## Descripción y Módulos

- **Vitrina Pública (`React 19` + `TypeScript` + `React Router` + `Bootstrap 5`):**
  - **Tienda Digital (`/`):** Vitrina principal de destacados con previsualización de gameplay, franja de ofertas especiales y explorador interactivo con pestañas (`Todos`, `Ofertas`, `Gratuitos`), filtro desplegable por categoría, buscador y panel lateral de vista previa consumidos desde PostgreSQL (`/api/juegos`).
  - **Detalle de Videojuego:** Ficha con visor de capturas (portada y gameplay) y selector de copias.
  - **Carrito Persistente y Checkout (`/api/carrito` y `/api/boletas`):** Carrito guardado en PostgreSQL para el usuario autenticado, autocompletado de datos en Checkout, descuento transaccional de stock y emisión de boleta electrónica.
  - **Blog, Sobre Nosotros y Contacto:** Secciones semánticas HTML5 y formulario de contacto validado.
- **Seguridad y Roles (`Spring Security` + `JWT` + `BCrypt`):**
  - **`ROLE_ADMIN` (Administrador):** Acceso completo a resumen del panel, Órdenes/Boletas, Mantenedor de Productos y Mantenedor de Usuarios.
  - **`ROLE_VENDEDOR` (Vendedor):** Acceso de visualización a Productos (y su detalle) y Órdenes/Boletas (y su desglose).
  - **`ROLE_CLIENTE` (Cliente):** Acceso a la tienda, carrito y compra.
- **Pruebas Unitarias:**
  - **Frontend (`Vitest` + `React Testing Library`):** 16 pruebas unitarias en `src/tests/`.
  - **Backend (`JUnit 5` + `Mockito`):** 12 pruebas unitarias en `backend/src/test/`.

---

## Ejecución del Proyecto

### 1. Base de Datos PostgreSQL y Backend (`backend/`)
```powershell
cd backend
docker compose down -v
docker compose up -d
.\mvnw.cmd spring-boot:run
```
- **Swagger UI:** `http://localhost:4040/swagger-ui/index.html`
- **Tests Backend:** `.\mvnw.cmd test`

### 2. Frontend React
```bash
npm install
npm test
npm run dev
```

---

## Cuentas Iniciales en PostgreSQL (Clave: `1234`)
- **Administrador (`ROLE_ADMIN`):** `admin@duoc.cl`
- **Vendedor (`ROLE_VENDEDOR`):** `carlos.vargas@profesor.duoc.cl`
- **Cliente (`ROLE_CLIENTE`):** `matias.perez@gmail.com` | RUN: `19011022K`
