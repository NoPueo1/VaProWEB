package com.vapro.backend.dto;

import java.util.List;

public record AuthResponse(
        String token,
        Long id,
        String run,
        String nombre,
        String apellidos,
        String correo,
        String region,
        String comuna,
        String direccion,
        String telefono,
        List<String> roles
) {}
