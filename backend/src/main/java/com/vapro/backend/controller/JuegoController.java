package com.vapro.backend.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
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
@CrossOrigin(origins = "http://localhost:5173") // Permite peticiones desde React (vite)
@Tag(name="Juegos", description = "Operaciones del catálogo de juegos de la tienda \"VaPro\"")
public class JuegoController {
    
    @Autowired
    private JuegoService juegoService;

    // Endpoint tipo GET
    @GetMapping
    @Operation(
        summary = "Listar todos los juegos del catálogo",
        description = "Obtiene el catálogo completo de juegos almacenados en la BD"
    )
    @ApiResponse(responseCode = "200", description = "Listado obtenido correctamente")
    public List<Juego> listarJuegos(){
        return juegoService.obtenerTodos();
    }

    // Endpoint tipo GET (id mediante)
    @GetMapping("/{id}")
    @Operation(
        summary = "Obtener juego por ID",
        description = "Busca y devuelve un juego especifico segun su identificador numerico"
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Juego encontrado"),
        @ApiResponse(responseCode = "404", description = "Juego no encontrado")
    })
    public Juego obtenerPorId(@PathVariable Long id){
        return juegoService.obtenerPorId(id);
    }

    // Endpoint tipo POST
    @PostMapping
    @Operation(
        summary = "Crea un nuevo juego",
        description = "Registra un nuevo juego en la BD"
    )
    @ApiResponse(responseCode = "200", description = "Juego creado")
    public Juego crearJuego(@RequestBody Juego juego){
        return juegoService.guardar(juego);
    }

    // Endpoint tipo PUT
    @PutMapping("/{id}")
    @Operation(
        summary = "Actualiza un juego por su ID",
        description = "Busca y actualiza un juego especifico segun su identificador numerico"
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Juego modificado"),
        @ApiResponse(responseCode = "404", description = "Juego no encontrado")
    })
    public Juego actualizarJuego(@PathVariable Long id,@RequestBody Juego nuevosDatos){
        return juegoService.actualizar(id, nuevosDatos);
    }

    // Endpoint tipo DELETE
    @DeleteMapping("/{id}")
    @Operation(
        summary = "Elimina un juego por su ID",
        description = "Busca y elimina un juego especifico segun su identificador numerico"
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Juego eliminado"),
        @ApiResponse(responseCode = "404", description = "Juego no eliminado")
    })
    public void eliminarJuego(@PathVariable Long id){
        juegoService.eliminar(id);
    }
}
