-- Respaldo lógico PostgreSQL 15 Alpine - Base de datos: vapro_db

CREATE TABLE IF NOT EXISTS roles (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS usuarios (
    id BIGSERIAL PRIMARY KEY,
    run VARCHAR(9) NOT NULL UNIQUE,
    nombre VARCHAR(50) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    correo VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    fecha_nacimiento VARCHAR(255),
    region VARCHAR(255) NOT NULL,
    comuna VARCHAR(255) NOT NULL,
    direccion VARCHAR(300) NOT NULL,
    telefono VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS usuario_roles (
    usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    rol_id BIGINT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    PRIMARY KEY (usuario_id, rol_id)
);

CREATE TABLE IF NOT EXISTS categorias (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion VARCHAR(300)
);

CREATE TABLE IF NOT EXISTS juegos (
    id BIGSERIAL PRIMARY KEY,
    codigo VARCHAR(255) NOT NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    precio INTEGER NOT NULL,
    descuento INTEGER DEFAULT 0,
    stock INTEGER NOT NULL,
    stock_critico INTEGER,
    categoria VARCHAR(255) NOT NULL,
    imagen TEXT NOT NULL,
    gameplay TEXT,
    etiquetas VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS items_carrito (
    id BIGSERIAL PRIMARY KEY,
    usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    juego_id BIGINT NOT NULL REFERENCES juegos(id) ON DELETE CASCADE,
    cantidad INTEGER NOT NULL,
    UNIQUE (usuario_id, juego_id)
);

CREATE TABLE IF NOT EXISTS boletas (
    id BIGSERIAL PRIMARY KEY,
    numero_orden VARCHAR(255) NOT NULL UNIQUE,
    fecha TIMESTAMP NOT NULL,
    total INTEGER NOT NULL,
    usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    nombre_cliente VARCHAR(150) NOT NULL,
    correo_cliente VARCHAR(100) NOT NULL,
    direccion_entrega VARCHAR(300) NOT NULL,
    region_entrega VARCHAR(255) NOT NULL,
    comuna_entrega VARCHAR(255) NOT NULL,
    indicaciones VARCHAR(300)
);

CREATE TABLE IF NOT EXISTS detalles_boleta (
    id BIGSERIAL PRIMARY KEY,
    boleta_id BIGINT NOT NULL REFERENCES boletas(id) ON DELETE CASCADE,
    juego_id BIGINT REFERENCES juegos(id) ON DELETE SET NULL,
    codigo_juego VARCHAR(255) NOT NULL,
    nombre_juego VARCHAR(100) NOT NULL,
    imagen_juego TEXT,
    precio_unitario INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,
    subtotal INTEGER NOT NULL
);

TRUNCATE TABLE detalles_boleta, boletas, items_carrito, usuario_roles, usuarios, roles, juegos, categorias RESTART IDENTITY CASCADE;

INSERT INTO roles (nombre) VALUES
('ROLE_CLIENTE'),
('ROLE_VENDEDOR'),
('ROLE_ADMIN');

-- Contraseña inicial para pruebas: "1234" cifrada con BCrypt
INSERT INTO usuarios (run, nombre, apellidos, correo, password, fecha_nacimiento, region, comuna, direccion, telefono) VALUES
('111111111', 'Administrador', 'Principal', 'admin@duoc.cl', '$2a$10$OtkvhpEhrXAwjLzzbs0haOH0Bzamp7A.1j8gxOBeGOikx53T6FiXO', '1995-05-15', 'RM', 'Santiago', 'Av. España 8', '+56911111111'),
('222222222', 'Carlos', 'Vargas', 'carlos.vargas@profesor.duoc.cl', '$2a$10$OtkvhpEhrXAwjLzzbs0haOH0Bzamp7A.1j8gxOBeGOikx53T6FiXO', '1997-08-20', 'RM', 'Providencia', 'Av. Providencia 1200', '+56922222222'),
('19011022K', 'Matias', 'Perez', 'matias.perez@gmail.com', '$2a$10$OtkvhpEhrXAwjLzzbs0haOH0Bzamp7A.1j8gxOBeGOikx53T6FiXO', '2001-11-03', 'VA', 'Viña del Mar', 'Calle Valparaíso 320', '+56933333333');

INSERT INTO usuario_roles (usuario_id, rol_id)
SELECT u.id, r.id FROM usuarios u JOIN roles r ON
    (u.correo = 'admin@duoc.cl' AND r.nombre = 'ROLE_ADMIN')
 OR (u.correo = 'carlos.vargas@profesor.duoc.cl' AND r.nombre = 'ROLE_VENDEDOR')
 OR (u.correo = 'matias.perez@gmail.com' AND r.nombre = 'ROLE_CLIENTE');

INSERT INTO categorias (nombre, descripcion) VALUES
('Acción', 'Combate intenso, disparos y adrenalina en tiempo real.'),
('Aventura', 'Exploración de mundos abiertos y narrativas inmersivas.'),
('Horror', 'Terror psicológico y supervivencia extrema.'),
('Deportes', 'Simuladores deportivos y competencias multijugador.'),
('Lucha', 'Combates uno contra uno y torneos competitivos.'),
('Casual', 'Experiencias accesibles y divertidas para todo público.'),
('Estrategia', 'Gestión táctica de recursos, imperios y batallas.'),
('Carreras', 'Velocidad arcade, circuitos extremos y acrobacias.'),
('Plataformas', 'Desafíos de precisión, saltos y laberintos.');

INSERT INTO juegos (codigo, nombre, descripcion, precio, descuento, stock, stock_critico, categoria, imagen, gameplay, etiquetas) VALUES
('CP2099', 'Cyberpunk 2099', 'Entra en el distópico mundo de Cyberpunk 2099.', 29990, 20, 20, 5, 'Acción', '/Assets/juegos/cyberpunk2099.png', '/Assets/juegos/galeria/cyberpunk2099-gameplay.jpg', 'Acción, RPG'),
('PC2000', 'Pickcraft 2', 'Más bloques que nunca, la aventura te espera.', 14990, 30, 15, 3, 'Aventura', '/Assets/juegos/pickcraft2.png', '/Assets/juegos/galeria/pickcraft2-gameplay.jpg', 'Aventura, Indie'),
('RG4000', 'Resident Good 4', 'Leon nunca fue tan feliz como en Resident Good 4.', 39990, 0, 10, 4, 'Horror', '/Assets/juegos/residentgood4.png', '/Assets/juegos/galeria/residentgood4-gameplay.jpg', 'Horror, Supervivencia'),
('F3000', 'Fifa 3000', 'El simulador de fútbol definitivo de Provoste-Vasquez.', 59990, 0, 30, 5, 'Deportes', '/Assets/juegos/fifa3000.png', '/Assets/juegos/galeria/fifa3000-gameplay.jpg', 'Deportes'),
('OF6000', 'Office Fighter 6', 'El torneo de lucha definitivo entre colegas de oficina.', 59990, 0, 12, 3, 'Lucha', '/Assets/juegos/officefighter6.png', '/Assets/juegos/galeria/officefighter6-gameplay.jpg', 'Lucha'),
('MS2000', 'Mariana Sisters 2', 'Aventura de plataformas y saltos de Mariana y sus hermanas.', 9990, 0, 8, 2, 'Casual', '/Assets/juegos/marianasisters2.png', '/Assets/juegos/galeria/marianasisters2-gameplay.jpg', 'Casual'),
('TUNELS', 'Tunels', 'Explora laberintos subterráneos y supera desafiantes niveles de plataformas.', 29990, 0, 14, 3, 'Plataformas', '/Assets/juegos/tunels.png', '/Assets/juegos/galeria/tunels-gameplay.jpg', 'Plataformas'),
('L4L200', 'Left 4 Live 2', 'Juego cooperativo para sobrevivir a hordas de personas comunes.', 7990, 25, 25, 5, 'Acción', '/Assets/juegos/left4live2.png', '/Assets/juegos/galeria/left4live2-gameplay.jpg', 'Acción, Cooperativo'),
('AOK200', 'Age of Kingdom 2', 'Estrategia en tiempo real con batallas de castillos medievales.', 14990, 0, 22, 5, 'Estrategia', '/Assets/juegos/ageofkingdom2.png', '/Assets/juegos/galeria/ageofkingdom2-gameplay.jpg', 'Estrategia'),
('CF2026', 'Coches Flipantes', 'Carreras arcade extremas con acrobacias y pistas imposibles.', 24990, 15, 18, 4, 'Carreras', '/Assets/juegos/cochesflipantes.png', '/Assets/juegos/galeria/cochesflipantes-gameplay.jpg', 'Carreras, Arcade'),
('ETF100', 'Enter the Frontrooms', 'Sobrevive a pasillos infinitos y descubre el misterio de las Frontrooms.', 0, 0, 16, 4, 'Horror', '/Assets/juegos/enterthefrontrooms.png', '/Assets/juegos/galeria/enterthefrontrooms-gameplay.jpg', 'Horror, Misterio, Free to Play'),
('HD3000', 'Half Dead 3', 'La esperada tercera entrega del clásico shooter de ciencia ficción.', 44990, 0, 3, 5, 'Acción', '/Assets/juegos/halfdead3.png', '/Assets/juegos/galeria/halfdead3-gameplay.jpg', 'Acción, Sci-Fi');

INSERT INTO boletas (numero_orden, fecha, total, usuario_id, nombre_cliente, correo_cliente, direccion_entrega, region_entrega, comuna_entrega, indicaciones)
SELECT 'ORD-20261201-0001', '2026-12-01 15:30:00', 44980, u.id, 'Matias Perez', u.correo, u.direccion, u.region, u.comuna, 'Entrega digital inmediata en biblioteca VaPro.'
FROM usuarios u WHERE u.correo = 'matias.perez@gmail.com';

INSERT INTO detalles_boleta (boleta_id, juego_id, codigo_juego, nombre_juego, imagen_juego, precio_unitario, cantidad, subtotal)
SELECT b.id, j.id, j.codigo, j.nombre, j.imagen, j.precio, 1, j.precio
FROM boletas b, juegos j
WHERE b.numero_orden = 'ORD-20261201-0001' AND j.codigo IN ('CP2099', 'PC2000');
