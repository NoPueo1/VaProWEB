package com.vapro.backend.dto;

import com.vapro.backend.model.DetalleBoleta;

public record DetalleBoletaResponse(
        Long id,
        String codigoJuego,
        String nombreJuego,
        String imagenJuego,
        Integer precioUnitario,
        Integer cantidad,
        Integer subtotal
) {
    public static DetalleBoletaResponse fromEntity(DetalleBoleta d) {
        return new DetalleBoletaResponse(
                d.getId(),
                d.getCodigoJuego(),
                d.getNombreJuego(),
                d.getImagenJuego(),
                d.getPrecioUnitario(),
                d.getCantidad(),
                d.getSubtotal()
        );
    }
}
