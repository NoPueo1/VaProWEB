package com.vapro.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.vapro.backend.dto.BoletaResponse;
import com.vapro.backend.dto.CarritoItemRequest;
import com.vapro.backend.dto.CarritoItemResponse;
import com.vapro.backend.dto.CheckoutRequest;
import com.vapro.backend.service.ItemCarritoService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/carrito")
@Tag(name = "Carrito", description = "Gestión persistente del carrito del usuario autenticado")
public class ItemCarritoController {

    private final ItemCarritoService itemCarritoService;

    public ItemCarritoController(ItemCarritoService itemCarritoService) {
        this.itemCarritoService = itemCarritoService;
    }

    @GetMapping
    @Operation(summary = "Obtener carrito del usuario actual", description = "Devuelve los items del carrito almacenados en PostgreSQL para el usuario autenticado.")
    public List<CarritoItemResponse> listarItemsCarrito(Authentication authentication) {
        return itemCarritoService.obtenerPorCorreo(authentication.getName());
    }

    @PostMapping
    @Operation(summary = "Agregar juego al carrito", description = "Agrega un juego o incrementa su cantidad en el carrito del usuario.")
    public List<CarritoItemResponse> agregarItem(
            Authentication authentication,
            @RequestBody CarritoItemRequest request
    ) {
        return itemCarritoService.agregarItem(authentication.getName(), request);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar cantidad de un item", description = "Modifica la cantidad de un item del carrito (si es <= 0 lo elimina).")
    public List<CarritoItemResponse> actualizarCantidad(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody CarritoItemRequest request
    ) {
        return itemCarritoService.actualizarCantidad(authentication.getName(), id, request.cantidad());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar un item del carrito", description = "Elimina un item específico del carrito del usuario.")
    public List<CarritoItemResponse> eliminarItem(Authentication authentication, @PathVariable Long id) {
        return itemCarritoService.eliminarItem(authentication.getName(), id);
    }

    @DeleteMapping
    @Operation(summary = "Vaciar carrito", description = "Elimina todos los items del carrito del usuario autenticado.")
    public ResponseEntity<Void> vaciarCarrito(Authentication authentication) {
        itemCarritoService.vaciarCarrito(authentication.getName());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/checkout")
    @Operation(summary = "Finalizar compra y emitir boleta", description = "Descuenta stock, genera la boleta con su detalle en PostgreSQL y vacía el carrito.")
    public ResponseEntity<BoletaResponse> finalizarCompra(
            Authentication authentication,
            @RequestBody(required = false) CheckoutRequest request
    ) {
        BoletaResponse boleta = itemCarritoService.finalizarCompra(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(boleta);
    }
}
