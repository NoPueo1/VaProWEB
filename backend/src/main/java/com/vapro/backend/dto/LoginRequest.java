package com.vapro.backend.dto;

public record LoginRequest(
        String correo,
        String password
) {}
