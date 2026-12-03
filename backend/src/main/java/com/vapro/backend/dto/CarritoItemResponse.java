package com.vapro.backend.dto;

import com.vapro.backend.model.ItemCarrito;
import com.vapro.backend.model.Juego;

public record CarritoItemResponse(
        Long id,
        Long juegoId,
        String nombre,
        Integer precio,
        String imagen,
        Integer cantidad,
        Integer stock
) {
    public static CarritoItemResponse fromEntity(ItemCarrito item) {
        Juego juego = item.getJuego();
        return new CarritoItemResponse(
                item.getId(),
                juego.getId(),
                juego.getNombre(),
                juego.getPrecio(),
                juego.getImagen(),
                item.getCantidad(),
                juego.getStock()
        );
    }
}
