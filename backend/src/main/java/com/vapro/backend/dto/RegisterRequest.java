package com.vapro.backend.dto;

public record RegisterRequest(
        String run,
        String nombre,
        String apellidos,
        String correo,
        String password,
        String fechaNacimiento,
        String telefono,
        String region,
        String comuna,
        String direccion
) {}
