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

import com.vapro.backend.model.ItemCarrito;
import com.vapro.backend.service.ItemCarritoService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/carrito")
@CrossOrigin(origins = "http://localhost:5173") // Permite peticiones desde React (vite)
@Tag(name="Carrito", description = "Operaciones de los items del carrito de compras de la tienda \"VaPro\"")
public class ItemCarritoController {
    
    @Autowired
    private ItemCarritoService itemCarritoService;

    // Endpoint tipo GET
    @GetMapping
    @Operation(
        summary = "Listar todos los items del carrito",
        description = "Obtiene todos los items del carrito almacenados en la BD"
    )
    @ApiResponse(responseCode = "200", description = "Listado obtenido correctamente")
    public List<ItemCarrito> listarItemsCarrito(){
        return itemCarritoService.obtenerTodos();
    }

    // Endpoint tipo GET (id mediante)
    @GetMapping("/{id}")
    @Operation(
        summary = "Obtener item del carrito por ID",
        description = "Busca y devuelve un item especifico del carrito segun su identificador numerico"
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Item encontrado"),
        @ApiResponse(responseCode = "404", description = "Item no encontrado")
    })
    public ItemCarrito obtenerPorId(@PathVariable Long id){
        return itemCarritoService.obtenerPorId(id);
    }

    // Endpoint tipo POST
    @PostMapping
    @Operation(
        summary = "Crea un nuevo item en el carrito",
        description = "Registra un nuevo item del carrito en la BD"
    )
    @ApiResponse(responseCode = "200", description = "Item creado")
    public ItemCarrito crearItemCarrito(@RequestBody ItemCarrito item){
        return itemCarritoService.guardar(item);
    }

    // Endpoint tipo PUT
    @PutMapping("/{id}")
    @Operation(
        summary = "Actualiza un item del carrito por su ID",
        description = "Busca y actualiza un item especifico del carrito segun su identificador numerico"
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Item modificado"),
        @ApiResponse(responseCode = "404", description = "Item no encontrado")
    })
    public ItemCarrito actualizarItemCarrito(@PathVariable Long id,@RequestBody ItemCarrito nuevosDatos){
        return itemCarritoService.actualizar(id, nuevosDatos);
    }

    // Endpoint tipo DELETE
    @DeleteMapping("/{id}")
    @Operation(
        summary = "Elimina un item del carrito por su ID",
        description = "Busca y elimina un item especifico del carrito segun su identificador numerico"
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Item eliminado"),
        @ApiResponse(responseCode = "404", description = "Item no eliminado")
    })
    public void eliminarItemCarrito(@PathVariable Long id){
        itemCarritoService.eliminar(id);
    }
}
