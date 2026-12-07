package com.vapro.backend.dto;

public record CheckoutRequest(
        String direccionEntrega,
        String regionEntrega,
        String comunaEntrega,
        String indicaciones
) {}
