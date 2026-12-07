package com.vapro.backend.config;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.vapro.backend.model.Boleta;
import com.vapro.backend.model.Categoria;
import com.vapro.backend.model.DetalleBoleta;
import com.vapro.backend.model.Juego;
import com.vapro.backend.model.Rol;
import com.vapro.backend.model.Usuario;
import com.vapro.backend.repository.BoletaRepository;
import com.vapro.backend.repository.CategoriaRepository;
import com.vapro.backend.repository.JuegoRepository;
import com.vapro.backend.repository.RolRepository;
import com.vapro.backend.repository.UsuarioRepository;

@Component
public class DataInitializer implements CommandLineRunner {

    private final RolRepository rolRepository;
    private final UsuarioRepository usuarioRepository;
    private final CategoriaRepository categoriaRepository;
    private final JuegoRepository juegoRepository;
    private final BoletaRepository boletaRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            RolRepository rolRepository,
            UsuarioRepository usuarioRepository,
            CategoriaRepository categoriaRepository,
            JuegoRepository juegoRepository,
            BoletaRepository boletaRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.rolRepository = rolRepository;
        this.usuarioRepository = usuarioRepository;
        this.categoriaRepository = categoriaRepository;
        this.juegoRepository = juegoRepository;
        this.boletaRepository = boletaRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        Rol rolCliente = crearRolSiNoExiste("ROLE_CLIENTE");
        Rol rolVendedor = crearRolSiNoExiste("ROLE_VENDEDOR");
        Rol rolAdmin = crearRolSiNoExiste("ROLE_ADMIN");

        crearUsuarioSiNoExiste(
                "111111111",
                "Administrador",
                "Principal",
                "admin@duoc.cl",
                "1234",
                "1995-05-15",
                "RM",
                "Santiago",
                "Av. España 8",
                "+56911111111",
                rolAdmin
        );

        crearUsuarioSiNoExiste(
                "222222222",
                "Carlos",
                "Vargas",
                "carlos.vargas@profesor.duoc.cl",
                "1234",
                "1997-08-20",
                "RM",
                "Providencia",
                "Av. Providencia 1200",
                "+56922222222",
                rolVendedor
        );

        Usuario cliente = crearUsuarioSiNoExiste(
                "19011022K",
                "Matias",
                "Perez",
                "matias.perez@gmail.com",
                "1234",
                "2001-11-03",
                "VA",
                "Viña del Mar",
                "Calle Valparaíso 320",
                "+56933333333",
                rolCliente
        );

        inicializarCategorias();
        inicializarJuegos();
        inicializarBoletaEjemplo(cliente);
    }

    private Rol crearRolSiNoExiste(String nombre) {
        return rolRepository.findByNombre(nombre)
                .orElseGet(() -> rolRepository.save(new Rol(nombre)));
    }

    private Usuario crearUsuarioSiNoExiste(
            String run,
            String nombre,
            String apellidos,
            String correo,
            String passwordPlana,
            String fechaNacimiento,
            String region,
            String comuna,
            String direccion,
            String telefono,
            Rol rol
    ) {
        return usuarioRepository.findByCorreoIgnoreCase(correo).orElseGet(() -> {
            Usuario usuario = new Usuario(
                    run,
                    nombre,
                    apellidos,
                    correo,
                    passwordEncoder.encode(passwordPlana),
                    fechaNacimiento,
                    region,
                    comuna,
                    direccion,
                    telefono
            );
            usuario.getRoles().add(rol);
            return usuarioRepository.save(usuario);
        });
    }

    private void inicializarCategorias() {
        crearCategoriaSiNoExiste("Acción", "Combate intenso, disparos y adrenalina en tiempo real.");
        crearCategoriaSiNoExiste("Aventura", "Exploración de mundos abiertos y narrativas inmersivas.");
        crearCategoriaSiNoExiste("Horror", "Terror psicológico y supervivencia extrema.");
        crearCategoriaSiNoExiste("Deportes", "Simuladores deportivos y competencias multijugador.");
        crearCategoriaSiNoExiste("Lucha", "Combates uno contra uno y torneos competitivos.");
        crearCategoriaSiNoExiste("Casual", "Experiencias accesibles y divertidas para todo público.");
        crearCategoriaSiNoExiste("Estrategia", "Gestión táctica de recursos, imperios y batallas.");
        crearCategoriaSiNoExiste("Carreras", "Velocidad arcade, circuitos extremos y acrobacias.");
        crearCategoriaSiNoExiste("Plataformas", "Desafíos de precisión, saltos y laberintos.");
    }

    private void crearCategoriaSiNoExiste(String nombre, String descripcion) {
        if (!categoriaRepository.existsByNombreIgnoreCase(nombre)) {
            categoriaRepository.save(new Categoria(nombre, descripcion));
        }
    }

    private void inicializarJuegos() {
        if (juegoRepository.count() == 0) {
            juegoRepository.saveAll(List.of(
                    new Juego("CP2099", "Cyberpunk 2099", "Entra en el distópico mundo de Cyberpunk 2099.", 29990, 20, 20, 5, "Acción", "/Assets/juegos/cyberpunk2099.png", "/Assets/juegos/galeria/cyberpunk2099-gameplay.jpg", "Acción, RPG"),
                    new Juego("PC2000", "Pickcraft 2", "Más bloques que nunca, la aventura te espera.", 14990, 30, 15, 3, "Aventura", "/Assets/juegos/pickcraft2.png", "/Assets/juegos/galeria/pickcraft2-gameplay.jpg", "Aventura, Indie"),
                    new Juego("RG4000", "Resident Good 4", "Leon nunca fue tan feliz como en Resident Good 4.", 39990, 0, 10, 4, "Horror", "/Assets/juegos/residentgood4.png", "/Assets/juegos/galeria/residentgood4-gameplay.jpg", "Horror, Supervivencia"),
                    new Juego("F3000", "Fifa 3000", "El simulador de fútbol definitivo de Provoste-Vasquez.", 59990, 0, 30, 5, "Deportes", "/Assets/juegos/fifa3000.png", "/Assets/juegos/galeria/fifa3000-gameplay.jpg", "Deportes"),
                    new Juego("OF6000", "Office Fighter 6", "El torneo de lucha definitivo entre colegas de oficina.", 59990, 0, 12, 3, "Lucha", "/Assets/juegos/officefighter6.png", "/Assets/juegos/galeria/officefighter6-gameplay.jpg", "Lucha"),
                    new Juego("MS2000", "Mariana Sisters 2", "Aventura de plataformas y saltos de Mariana y sus hermanas.", 9990, 0, 8, 2, "Casual", "/Assets/juegos/marianasisters2.png", "/Assets/juegos/galeria/marianasisters2-gameplay.jpg", "Casual"),
                    new Juego("TUNELS", "Tunels", "Explora laberintos subterráneos y supera desafiantes niveles de plataformas.", 29990, 0, 14, 3, "Plataformas", "/Assets/juegos/tunels.png", "/Assets/juegos/galeria/tunels-gameplay.jpg", "Plataformas"),
                    new Juego("L4L200", "Left 4 Live 2", "Juego cooperativo para sobrevivir a hordas de personas comunes.", 7990, 25, 25, 5, "Acción", "/Assets/juegos/left4live2.png", "/Assets/juegos/galeria/left4live2-gameplay.jpg", "Acción, Cooperativo"),
                    new Juego("AOK200", "Age of Kingdom 2", "Estrategia en tiempo real con batallas de castillos medievales.", 14990, 0, 22, 5, "Estrategia", "/Assets/juegos/ageofkingdom2.png", "/Assets/juegos/galeria/ageofkingdom2-gameplay.jpg", "Estrategia"),
                    new Juego("CF2026", "Coches Flipantes", "Carreras arcade extremas con acrobacias y pistas imposibles.", 24990, 15, 18, 4, "Carreras", "/Assets/juegos/cochesflipantes.png", "/Assets/juegos/galeria/cochesflipantes-gameplay.jpg", "Carreras, Arcade"),
                    new Juego("ETF100", "Enter the Frontrooms", "Sobrevive a pasillos infinitos y descubre el misterio de las Frontrooms.", 0, 0, 16, 4, "Horror", "/Assets/juegos/enterthefrontrooms.png", "/Assets/juegos/galeria/enterthefrontrooms-gameplay.jpg", "Horror, Misterio, Free to Play"),
                    new Juego("HD3000", "Half Dead 3", "La esperada tercera entrega del clásico shooter de ciencia ficción.", 44990, 0, 3, 5, "Acción", "/Assets/juegos/halfdead3.png", "/Assets/juegos/galeria/halfdead3-gameplay.jpg", "Acción, Sci-Fi")
            ));
            return;
        }

        List<Juego> existentes = juegoRepository.findAll();
        boolean sinOfertas = existentes.stream().allMatch(j -> j.getDescuento() == 0);
        if (sinOfertas) {
            for (Juego j : existentes) {
                switch (j.getCodigo()) {
                    case "CP2099" -> j.setDescuento(20);
                    case "PC2000" -> j.setDescuento(30);
                    case "L4L200" -> j.setDescuento(25);
                    case "CF2026" -> j.setDescuento(15);
                    default -> {
                    }
                }
            }
            juegoRepository.saveAll(existentes);
        }
    }

    private void inicializarBoletaEjemplo(Usuario cliente) {
        if (boletaRepository.count() > 0 || cliente == null) {
            return;
        }

        List<Juego> catalogo = juegoRepository.findAll();
        if (catalogo.size() < 2) {
            return;
        }

        Juego j1 = catalogo.get(0);
        Juego j2 = catalogo.get(1);

        Boleta boleta = new Boleta();
        boleta.setNumeroOrden("ORD-20261201-0001");
        boleta.setFecha(LocalDateTime.of(2026, 12, 1, 15, 30));
        boleta.setUsuario(cliente);
        boleta.setNombreCliente(cliente.getNombre() + " " + cliente.getApellidos());
        boleta.setCorreoCliente(cliente.getCorreo());
        boleta.setDireccionEntrega(cliente.getDireccion());
        boleta.setRegionEntrega(cliente.getRegion());
        boleta.setComunaEntrega(cliente.getComuna());
        boleta.setIndicaciones("Entrega digital inmediata en biblioteca VaPro.");

        int sub1 = j1.getPrecio();
        int sub2 = j2.getPrecio();
        boleta.agregarDetalle(new DetalleBoleta(j1, j1.getCodigo(), j1.getNombre(), j1.getImagen(), sub1, 1, sub1));
        boleta.agregarDetalle(new DetalleBoleta(j2, j2.getCodigo(), j2.getNombre(), j2.getImagen(), sub2, 1, sub2));
        boleta.setTotal(sub1 + sub2);

        boletaRepository.save(boleta);
    }
}
