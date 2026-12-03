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
import com.vapro.backend.repository.ItemCarritoRepository;
import com.vapro.backend.repository.RolRepository;
import com.vapro.backend.repository.UsuarioRepository;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;
    private final ItemCarritoRepository itemCarritoRepository;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            RolRepository rolRepository,
            PasswordEncoder passwordEncoder,
            ItemCarritoRepository itemCarritoRepository
    ) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
        this.itemCarritoRepository = itemCarritoRepository;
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

        String run = limpiarTexto(request.run()).replaceAll("[^0-9kK]", "").toUpperCase();
        String nombre = limpiarTexto(request.nombre());
        String apellidos = limpiarTexto(request.apellidos());
        String correo = limpiarTexto(request.correo()).toLowerCase();
        String region = limpiarTexto(request.region());
        String comuna = limpiarTexto(request.comuna());
        String direccion = limpiarTexto(request.direccion());
        String password = (request.password() == null || request.password().trim().isEmpty())
                ? "1234"
                : request.password().trim();

        if (run.isEmpty()) {
            throw new IllegalArgumentException("El RUN del usuario es obligatorio.");
        }
        if (nombre.isEmpty() || apellidos.isEmpty()) {
            throw new IllegalArgumentException("El nombre y los apellidos son obligatorios.");
        }
        if (correo.isEmpty()) {
            throw new IllegalArgumentException("El correo del usuario es obligatorio.");
        }
        if (region.isEmpty() || comuna.isEmpty() || direccion.isEmpty()) {
            throw new IllegalArgumentException("La región, comuna y dirección son obligatorias.");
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
                limpiarTexto(request.fechaNacimiento()),
                region,
                comuna,
                direccion,
                limpiarTexto(request.telefono())
        );
        usuario.getRoles().add(rol);

        return UsuarioResponse.fromEntity(usuarioRepository.save(usuario));
    }

    public UsuarioResponse actualizar(Long id, UsuarioRequest nuevosDatos) {
        if (nuevosDatos == null) {
            throw new IllegalArgumentException("Los datos de actualización son obligatorios.");
        }

        Usuario usuario = buscarEntidadPorId(id);

        if (nuevosDatos.nombre() != null && !nuevosDatos.nombre().trim().isEmpty()) {
            usuario.setNombre(nuevosDatos.nombre().trim());
        }
        if (nuevosDatos.apellidos() != null && !nuevosDatos.apellidos().trim().isEmpty()) {
            usuario.setApellidos(nuevosDatos.apellidos().trim());
        }
        if (nuevosDatos.correo() != null && !nuevosDatos.correo().trim().isEmpty()) {
            String nuevoCorreo = nuevosDatos.correo().trim().toLowerCase();
            if (!nuevoCorreo.equalsIgnoreCase(usuario.getCorreo())
                    && usuarioRepository.existsByCorreoIgnoreCase(nuevoCorreo)) {
                throw new IllegalArgumentException("Ya existe otro usuario con este correo.");
            }
            usuario.setCorreo(nuevoCorreo);
        }
        if (nuevosDatos.password() != null && !nuevosDatos.password().trim().isEmpty()) {
            usuario.setPassword(passwordEncoder.encode(nuevosDatos.password().trim()));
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
            usuario.setDireccion(nuevosDatos.direccion().trim());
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
    public void eliminar(Long id) {
        if (!usuarioRepository.existsById(id)) {
            throw new NoSuchElementException("Usuario no encontrado con id: " + id);
        }
        itemCarritoRepository.deleteByUsuarioId(id);
        usuarioRepository.deleteById(id);
    }

    private Usuario buscarEntidadPorId(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Usuario no encontrado con id: " + id));
    }

    private Rol resolverRol(String rolSolicitado) {
        String normalizado = limpiarTexto(rolSolicitado).toUpperCase();
        String nombreRol = switch (normalizado) {
            case "ROLE_ADMIN", "ADMIN", "ADMINISTRADOR" -> "ROLE_ADMIN";
            case "ROLE_VENDEDOR", "VENDEDOR" -> "ROLE_VENDEDOR";
            case "ROLE_CLIENTE", "CLIENTE", "" -> "ROLE_CLIENTE";
            default -> throw new IllegalArgumentException("Rol inválido: " + rolSolicitado);
        };

        return rolRepository.findByNombre(nombreRol)
                .orElseThrow(() -> new IllegalStateException("Rol no encontrado en BD: " + nombreRol));
    }

    private String limpiarTexto(String valor) {
        return valor == null ? "" : valor.trim();
    }
}
