package com.vapro.backend.service;

import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.vapro.backend.dto.UsuarioRequest;
import com.vapro.backend.dto.UsuarioResponse;
import com.vapro.backend.model.Rol;
import com.vapro.backend.model.Usuario;
import com.vapro.backend.repository.BoletaRepository;
import com.vapro.backend.repository.ItemCarritoRepository;
import com.vapro.backend.repository.RolRepository;
import com.vapro.backend.repository.UsuarioRepository;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;
    private final ItemCarritoRepository itemCarritoRepository;
    private final BoletaRepository boletaRepository;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            RolRepository rolRepository,
            PasswordEncoder passwordEncoder,
            ItemCarritoRepository itemCarritoRepository,
            BoletaRepository boletaRepository
    ) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
        this.itemCarritoRepository = itemCarritoRepository;
        this.boletaRepository = boletaRepository;
    }

    public List<UsuarioResponse> obtenerTodos() {
        return usuarioRepository.findAll().stream()
                .map(UsuarioResponse::fromEntity)
                .toList();
    }

    public UsuarioResponse obtenerPorId(Long id) {
        return UsuarioResponse.fromEntity(buscarEntidadPorId(id));
    }

    public UsuarioResponse guardar(UsuarioRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("El usuario no puede ser nulo.");
        }

        String run = ValidacionUtil.limpiar(request.run()).toUpperCase();
        String nombre = ValidacionUtil.limpiar(request.nombre());
        String apellidos = ValidacionUtil.limpiar(request.apellidos());
        String correo = ValidacionUtil.limpiar(request.correo()).toLowerCase();
        String region = ValidacionUtil.limpiar(request.region());
        String comuna = ValidacionUtil.limpiar(request.comuna());
        String direccion = ValidacionUtil.limpiar(request.direccion());
        String password = ValidacionUtil.limpiar(request.password()).isEmpty()
                ? "1234"
                : ValidacionUtil.limpiar(request.password());

        if (!ValidacionUtil.esRunValido(run)) {
            throw new IllegalArgumentException("El RUN no es válido. Ingresa de 7 a 9 caracteres sin puntos ni guion.");
        }
        if (nombre.isEmpty() || nombre.length() > 50) {
            throw new IllegalArgumentException("El nombre es obligatorio y no puede superar los 50 caracteres.");
        }
        if (apellidos.isEmpty() || apellidos.length() > 100) {
            throw new IllegalArgumentException("Los apellidos son obligatorios y no pueden superar los 100 caracteres.");
        }
        if (!ValidacionUtil.esCorreoInstitucionalValido(correo)) {
            throw new IllegalArgumentException("El correo debe ser @duoc.cl, @profesor.duoc.cl o @gmail.com (máx. 100 caracteres).");
        }
        if (!ValidacionUtil.esPasswordValida(password)) {
            throw new IllegalArgumentException("La contraseña debe tener entre 4 y 10 caracteres.");
        }
        if (region.isEmpty() || comuna.isEmpty()) {
            throw new IllegalArgumentException("La región y la comuna son obligatorias.");
        }
        if (direccion.isEmpty() || direccion.length() > 300) {
            throw new IllegalArgumentException("La dirección es obligatoria y no puede superar los 300 caracteres.");
        }
        if (usuarioRepository.existsByRunIgnoreCase(run)) {
            throw new IllegalArgumentException("Este RUN ya está registrado.");
        }
        if (usuarioRepository.existsByCorreoIgnoreCase(correo)) {
            throw new IllegalArgumentException("Este correo ya está registrado.");
        }

        Rol rol = resolverRol(request.rol());

        Usuario usuario = new Usuario(
                run,
                nombre,
                apellidos,
                correo,
                passwordEncoder.encode(password),
                ValidacionUtil.limpiar(request.fechaNacimiento()),
                region,
                comuna,
                direccion,
                ValidacionUtil.limpiar(request.telefono())
        );
        usuario.getRoles().add(rol);

        return UsuarioResponse.fromEntity(usuarioRepository.save(usuario));
    }

    public UsuarioResponse actualizar(Long id, UsuarioRequest nuevosDatos) {
        if (nuevosDatos == null) {
            throw new IllegalArgumentException("Los datos de actualización son obligatorios.");
        }

        Usuario usuario = buscarEntidadPorId(id);

        String nuevoRun = ValidacionUtil.limpiar(nuevosDatos.run()).toUpperCase();
        if (!nuevoRun.isEmpty() && !nuevoRun.equalsIgnoreCase(usuario.getRun())) {
            if (!ValidacionUtil.esRunValido(nuevoRun)) {
                throw new IllegalArgumentException("El RUN ingresado no es válido.");
            }
            if (usuarioRepository.existsByRunIgnoreCase(nuevoRun)) {
                throw new IllegalArgumentException("Ya existe otro usuario con este RUN.");
            }
            usuario.setRun(nuevoRun);
        }

        if (nuevosDatos.nombre() != null && !nuevosDatos.nombre().trim().isEmpty()) {
            String nuevoNombre = nuevosDatos.nombre().trim();
            if (nuevoNombre.length() > 50) {
                throw new IllegalArgumentException("El nombre no puede superar los 50 caracteres.");
            }
            usuario.setNombre(nuevoNombre);
        }
        if (nuevosDatos.apellidos() != null && !nuevosDatos.apellidos().trim().isEmpty()) {
            String nuevosApellidos = nuevosDatos.apellidos().trim();
            if (nuevosApellidos.length() > 100) {
                throw new IllegalArgumentException("Los apellidos no pueden superar los 100 caracteres.");
            }
            usuario.setApellidos(nuevosApellidos);
        }
        if (nuevosDatos.correo() != null && !nuevosDatos.correo().trim().isEmpty()) {
            String nuevoCorreo = nuevosDatos.correo().trim().toLowerCase();
            if (!ValidacionUtil.esCorreoInstitucionalValido(nuevoCorreo)) {
                throw new IllegalArgumentException("El correo debe ser @duoc.cl, @profesor.duoc.cl o @gmail.com.");
            }
            if (!nuevoCorreo.equalsIgnoreCase(usuario.getCorreo())
                    && usuarioRepository.existsByCorreoIgnoreCase(nuevoCorreo)) {
                throw new IllegalArgumentException("Ya existe otro usuario con este correo.");
            }
            usuario.setCorreo(nuevoCorreo);
        }
        if (nuevosDatos.password() != null && !nuevosDatos.password().trim().isEmpty()) {
            String nuevaPassword = nuevosDatos.password().trim();
            if (!ValidacionUtil.esPasswordValida(nuevaPassword)) {
                throw new IllegalArgumentException("La contraseña debe tener entre 4 y 10 caracteres.");
            }
            usuario.setPassword(passwordEncoder.encode(nuevaPassword));
        }
        if (nuevosDatos.fechaNacimiento() != null) {
            usuario.setFechaNacimiento(nuevosDatos.fechaNacimiento().trim());
        }
        if (nuevosDatos.region() != null && !nuevosDatos.region().trim().isEmpty()) {
            usuario.setRegion(nuevosDatos.region().trim());
        }
        if (nuevosDatos.comuna() != null && !nuevosDatos.comuna().trim().isEmpty()) {
            usuario.setComuna(nuevosDatos.comuna().trim());
        }
        if (nuevosDatos.direccion() != null && !nuevosDatos.direccion().trim().isEmpty()) {
            String nuevaDireccion = nuevosDatos.direccion().trim();
            if (nuevaDireccion.length() > 300) {
                throw new IllegalArgumentException("La dirección no puede superar los 300 caracteres.");
            }
            usuario.setDireccion(nuevaDireccion);
        }
        if (nuevosDatos.telefono() != null) {
            usuario.setTelefono(nuevosDatos.telefono().trim());
        }
        if (nuevosDatos.rol() != null && !nuevosDatos.rol().trim().isEmpty()) {
            Rol rol = resolverRol(nuevosDatos.rol());
            usuario.getRoles().clear();
            usuario.getRoles().add(rol);
        }

        return UsuarioResponse.fromEntity(usuarioRepository.save(usuario));
    }

    @Transactional
    public void eliminar(Long id, String correoAutenticado) {
        Usuario usuario = buscarEntidadPorId(id);
        if (correoAutenticado != null && usuario.getCorreo().equalsIgnoreCase(correoAutenticado)) {
            throw new IllegalArgumentException("No puedes eliminar tu propia cuenta de administrador en sesión.");
        }
        itemCarritoRepository.deleteByUsuarioId(id);
        boletaRepository.deleteByUsuarioId(id);
        usuarioRepository.deleteById(id);
    }

    private Usuario buscarEntidadPorId(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Usuario no encontrado con id: " + id));
    }

    private Rol resolverRol(String rolSolicitado) {
        String normalizado = ValidacionUtil.limpiar(rolSolicitado).toUpperCase();
        String nombreRol = switch (normalizado) {
            case "ROLE_ADMIN", "ADMIN", "ADMINISTRADOR" -> "ROLE_ADMIN";
            case "ROLE_VENDEDOR", "VENDEDOR" -> "ROLE_VENDEDOR";
            case "ROLE_CLIENTE", "CLIENTE", "" -> "ROLE_CLIENTE";
            default -> throw new IllegalArgumentException("Rol inválido: " + rolSolicitado);
        };

        return rolRepository.findByNombre(nombreRol)
                .orElseThrow(() -> new IllegalStateException("Rol no encontrado en BD: " + nombreRol));
    }
}
