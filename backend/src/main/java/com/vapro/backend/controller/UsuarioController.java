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

import com.vapro.backend.model.Usuario;
import com.vapro.backend.service.UsuarioService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "http://localhost:5173") // Permite peticiones desde React (vite)
@Tag(name="Usuarios", description = "Operaciones de gestión de usuarios de la tienda \"VaPro\"")
public class UsuarioController {
    
    @Autowired
    private UsuarioService usuarioService;

    // Endpoint tipo GET
    @GetMapping
    @Operation(
        summary = "Listar todos los usuarios registrados",
        description = "Obtiene el listado completo de usuarios almacenados en la BD"
    )
    @ApiResponse(responseCode = "200", description = "Listado obtenido correctamente")
    public List<Usuario> listarUsuarios(){
        return usuarioService.obtenerTodos();
    }

    // Endpoint tipo GET (id mediante)
    @GetMapping("/{id}")
    @Operation(
        summary = "Obtener usuario por ID",
        description = "Busca y devuelve un usuario especifico segun su identificador numerico"
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Usuario encontrado"),
        @ApiResponse(responseCode = "404", description = "Usuario no encontrado")
    })
    public Usuario obtenerPorId(@PathVariable Long id){
        return usuarioService.obtenerPorId(id);
    }

    // Endpoint tipo POST
    @PostMapping
    @Operation(
        summary = "Crea un nuevo usuario",
        description = "Registra un nuevo usuario en la BD"
    )
    @ApiResponse(responseCode = "200", description = "Usuario creado")
    public Usuario crearUsuario(@RequestBody Usuario usuario){
        return usuarioService.guardar(usuario);
    }

    // Endpoint tipo PUT
    @PutMapping("/{id}")
    @Operation(
        summary = "Actualiza un usuario por su ID",
        description = "Busca y actualiza un usuario especifico segun su identificador numerico"
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Usuario modificado"),
        @ApiResponse(responseCode = "404", description = "Usuario no encontrado")
    })
    public Usuario actualizarUsuario(@PathVariable Long id,@RequestBody Usuario nuevosDatos){
        return usuarioService.actualizar(id, nuevosDatos);
    }

    // Endpoint tipo DELETE
    @DeleteMapping("/{id}")
    @Operation(
        summary = "Elimina un usuario por su ID",
        description = "Busca y elimina un usuario especifico segun su identificador numerico"
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Usuario eliminado"),
        @ApiResponse(responseCode = "404", description = "Usuario no eliminado")
    })
    public void eliminarUsuario(@PathVariable Long id){
        usuarioService.eliminar(id);
    }
}
