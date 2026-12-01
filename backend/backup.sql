-- Respaldo logico PostgreSQL 15 Alpine - Base de datos: vapro_db

CREATE TABLE IF NOT EXISTS juegos (
    id BIGSERIAL PRIMARY KEY,
    codigo VARCHAR(255) NOT NULL,
    nombre VARCHAR(255) NOT NULL,
    descripcion VARCHAR(255),
    precio INTEGER NOT NULL,
    stock INTEGER NOT NULL,
    stock_critico INTEGER,
    categoria VARCHAR(255) NOT NULL,
    imagen VARCHAR(255) NOT NULL,
    gameplay VARCHAR(255),
    etiquetas VARCHAR(255),
    enlace VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS usuarios (
    id BIGSERIAL PRIMARY KEY,
    run VARCHAR(255) NOT NULL,
    nombre VARCHAR(255) NOT NULL,
    apellidos VARCHAR(255) NOT NULL,
    correo VARCHAR(255) NOT NULL,
    password VARCHAR(255),
    fecha_nacimiento VARCHAR(255),
    rol VARCHAR(255) NOT NULL,
    region VARCHAR(255) NOT NULL,
    comuna VARCHAR(255) NOT NULL,
    direccion VARCHAR(255) NOT NULL,
    telefono VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS items_carrito (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    precio INTEGER NOT NULL,
    imagen VARCHAR(255) NOT NULL,
    cantidad INTEGER NOT NULL
);

TRUNCATE TABLE juegos, usuarios, items_carrito RESTART IDENTITY CASCADE;

INSERT INTO juegos (codigo, nombre, descripcion, precio, stock, stock_critico, categoria, imagen, gameplay, etiquetas, enlace) VALUES
('CP2099', 'Cyberpunk 2099', 'Entra en el distopico mundo de Cyberpunk 2099.', 29990, 20, 5, 'Acción', '/Assets/juegos/cyberpunk2099.png', '/Assets/juegos/galeria/cyberpunk2099-gameplay.jpg', 'Acción, RPG', '/Sitio-Juegos/Cyberpunk2099.html'),
('PC2000', 'Pickcraft 2', 'Mas bloques que nunca, la aventura te espera.', 14990, 15, 3, 'Aventura', '/Assets/juegos/pickcraft2.png', '/Assets/juegos/galeria/pickcraft2-gameplay.jpg', 'Aventura, Indie', '/Sitio-Juegos/Pickcraft2.html'),
('RG4000', 'Resident Good 4', 'Leon nunca fue tan feliz como en Resident Good 4.', 39990, 10, 4, 'Horror', '/Assets/juegos/residentgood4.png', '/Assets/juegos/galeria/residentgood4-gameplay.jpg', 'Horror, Supervivencia', '/Sitio-Juegos/ResidentGood4.html'),
('F3000', 'Fifa 3000', 'El simulador de futbol definitivo de Provoste-Vasquez.', 59990, 30, 5, 'Deportes', '/Assets/juegos/fifa3000.png', '/Assets/juegos/galeria/fifa3000-gameplay.jpg', 'Deportes', '/Sitio-Juegos/Fifa3000.html'),
('OF6000', 'Office Fighter 6', 'El torneo de lucha definitivo entre colegas de oficina.', 59990, 12, 3, 'Lucha', '/Assets/juegos/officefighter6.png', '/Assets/juegos/galeria/officefighter6-gameplay.jpg', 'Lucha', '/Sitio-Juegos/OfficeFighter6.html'),
('MS2000', 'Mariana Sisters 2', 'Aventura de plataformas y saltos de Mariana y sus hermanas.', 9990, 8, 2, 'Casual', '/Assets/juegos/marianasisters2.png', '/Assets/juegos/galeria/marianasisters2-gameplay.jpg', 'Casual', '/Sitio-Juegos/MarianaSisters2.html'),
('TUNELS', 'Tunels', 'Explora laberintos subterraneos y supera desafiantes niveles de plataformas.', 29990, 14, 3, 'Aventura', '/Assets/juegos/tunels.png', '/Assets/juegos/galeria/tunels-gameplay.jpg', 'Plataformas', '/Sitio-Juegos/Tunels.html'),
('L4L200', 'Left 4 Live 2', 'Juego cooperativo para sobrevivir a hordas de personas comunes.', 7990, 25, 5, 'Acción', '/Assets/juegos/left4live2.png', '/Assets/juegos/galeria/left4live2-gameplay.jpg', 'Acción, Cooperativo', '/Sitio-Juegos/Left4Live2.html'),
('AOK200', 'Age of Kingdom 2', 'Estrategia en tiempo real con batallas de castillos medievales.', 14990, 22, 5, 'Estrategia', '/Assets/juegos/ageofkingdom2.png', '/Assets/juegos/galeria/ageofkingdom2-gameplay.jpg', 'Estrategia', '/Sitio-Juegos/AgeOfKingdom2.html');

INSERT INTO usuarios (run, nombre, apellidos, correo, password, fecha_nacimiento, rol, region, comuna, direccion, telefono) VALUES
('111111111', 'Administrador', 'Principal', 'admin@duoc.cl', '1234', '1995-05-15', 'Administrador', 'RM', 'Santiago', 'Av. España 8', '+56911111111'),
('222222222', 'Carlos', 'Vargas', 'carlos.vargas@profesor.duoc.cl', '1234', '1997-08-20', 'Vendedor', 'RM', 'Providencia', 'Av. Providencia 1200', '+56922222222'),
('19011022K', 'Matias', 'Perez', 'matias.perez@gmail.com', '1234', '2001-11-03', 'Cliente', 'VA', 'Viña del Mar', 'Calle Valparaíso 320', '+56933333333');
