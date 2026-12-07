package com.vapro.backend.dto;

import java.time.LocalDateTime;
import java.util.List;

import com.vapro.backend.model.Boleta;

public record BoletaResponse(
        Long id,
        String numeroOrden,
        LocalDateTime fecha,
        Integer total,
        String nombreCliente,
        String correoCliente,
        String direccionEntrega,
        String regionEntrega,
        String comunaEntrega,
        String indicaciones,
        List<DetalleBoletaResponse> detalles
) {
    public static BoletaResponse fromEntity(Boleta b) {
        List<DetalleBoletaResponse> items = b.getDetalles().stream()
                .map(DetalleBoletaResponse::fromEntity)
                .toList();

        return new BoletaResponse(
                b.getId(),
                b.getNumeroOrden(),
                b.getFecha(),
                b.getTotal(),
                b.getNombreCliente(),
                b.getCorreoCliente(),
                b.getDireccionEntrega(),
                b.getRegionEntrega(),
                b.getComunaEntrega(),
                b.getIndicaciones(),
                items
        );
    }
}
