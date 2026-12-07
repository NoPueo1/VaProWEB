package com.vapro.backend.controller;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.vapro.backend.dto.BoletaResponse;
import com.vapro.backend.service.BoletaService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/boletas")
@Tag(name = "Boletas y Órdenes", description = "Consulta de órdenes de compra y su detalle (ROLE_ADMIN, ROLE_VENDEDOR y compras propias)")
public class BoletaController {

    private final BoletaService boletaService;

    public BoletaController(BoletaService boletaService) {
        this.boletaService = boletaService;
    }

    @GetMapping
    @Operation(summary = "Listar todas las órdenes", description = "Devuelve todas las boletas registradas en PostgreSQL (requiere ROLE_ADMIN o ROLE_VENDEDOR).")
    public List<BoletaResponse> listarTodas() {
        return boletaService.obtenerTodas();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener detalle de una boleta", description = "Devuelve una boleta específica y sus líneas de detalle (requiere ROLE_ADMIN o ROLE_VENDEDOR).")
    public BoletaResponse obtenerPorId(@PathVariable Long id) {
        return boletaService.obtenerPorId(id);
    }

    @GetMapping("/mis-boletas")
    @Operation(summary = "Historial de compras del cliente autenticado", description = "Devuelve las boletas emitidas para el usuario en sesión.")
    public List<BoletaResponse> listarMisBoletas(Authentication authentication) {
        return boletaService.obtenerPorCorreoUsuario(authentication.getName());
    }
}
