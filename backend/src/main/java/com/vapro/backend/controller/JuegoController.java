package com.vapro.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.vapro.backend.model.Juego;
import com.vapro.backend.service.JuegoService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/juegos")
@Tag(name = "Juegos", description = "Operaciones del catálogo de juegos de la tienda VaPro")
public class JuegoController {

    private final JuegoService juegoService;

    public JuegoController(JuegoService juegoService) {
        this.juegoService = juegoService;
    }

    @GetMapping
    @Operation(summary = "Listar todos los juegos", description = "Obtiene el catálogo completo de juegos almacenados en PostgreSQL.")
    @ApiResponse(responseCode = "200", description = "Listado obtenido correctamente")
    public List<Juego> listarJuegos() {
        return juegoService.obtenerTodos();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener juego por ID", description = "Busca y devuelve un juego específico según su identificador.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Juego encontrado"),
        @ApiResponse(responseCode = "404", description = "Juego no encontrado")
    })
    public Juego obtenerPorId(@PathVariable Long id) {
        return juegoService.obtenerPorId(id);
    }

    @PostMapping
    @Operation(summary = "Crear un nuevo juego", description = "Registra un nuevo juego en la BD (requiere ROLE_ADMIN o ROLE_VENDEDOR).")
    @ApiResponse(responseCode = "201", description = "Juego creado")
    public ResponseEntity<Juego> crearJuego(@RequestBody Juego juego) {
        return ResponseEntity.status(HttpStatus.CREATED).body(juegoService.guardar(juego));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar un juego por ID", description = "Actualiza los datos de un juego existente (requiere ROLE_ADMIN o ROLE_VENDEDOR).")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Juego modificado"),
        @ApiResponse(responseCode = "404", description = "Juego no encontrado")
    })
    public Juego actualizarJuego(@PathVariable Long id, @RequestBody Juego nuevosDatos) {
        return juegoService.actualizar(id, nuevosDatos);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar un juego por ID", description = "Elimina un juego de la BD (requiere ROLE_ADMIN o ROLE_VENDEDOR).")
    @ApiResponses({
        @ApiResponse(responseCode = "204", description = "Juego eliminado"),
        @ApiResponse(responseCode = "404", description = "Juego no encontrado")
    })
    public ResponseEntity<Void> eliminarJuego(@PathVariable Long id) {
        juegoService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
