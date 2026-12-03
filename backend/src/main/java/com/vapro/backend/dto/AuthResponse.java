package com.vapro.backend.dto;

import java.util.List;

public record AuthResponse(
        String token,
        Long id,
        String run,
        String nombre,
        String apellidos,
        String correo,
        List<String> roles
) {}
