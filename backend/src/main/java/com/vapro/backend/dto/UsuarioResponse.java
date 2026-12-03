package com.vapro.backend.dto;

import java.util.List;

import com.vapro.backend.model.Rol;
import com.vapro.backend.model.Usuario;

public record UsuarioResponse(
        Long id,
        String run,
        String nombre,
        String apellidos,
        String correo,
        String fechaNacimiento,
        String telefono,
        String region,
        String comuna,
        String direccion,
        List<String> roles
) {
    public static UsuarioResponse fromEntity(Usuario usuario) {
        List<String> roles = usuario.getRoles().stream()
                .map(Rol::getNombre)
                .sorted()
                .toList();

        return new UsuarioResponse(
                usuario.getId(),
                usuario.getRun(),
                usuario.getNombre(),
                usuario.getApellidos(),
                usuario.getCorreo(),
                usuario.getFechaNacimiento(),
                usuario.getTelefono(),
                usuario.getRegion(),
                usuario.getComuna(),
                usuario.getDireccion(),
                roles
        );
    }
}
