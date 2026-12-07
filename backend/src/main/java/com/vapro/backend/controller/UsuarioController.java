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

import com.vapro.backend.dto.UsuarioRequest;
import com.vapro.backend.dto.UsuarioResponse;
import com.vapro.backend.service.UsuarioService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/usuarios")
@Tag(name = "Usuarios", description = "Operaciones de gestión de usuarios de la tienda VaPro (requiere ROLE_ADMIN)")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping
    @Operation(summary = "Listar todos los usuarios", description = "Obtiene el listado de usuarios registrados sin exponer contraseñas.")
    @ApiResponse(responseCode = "200", description = "Listado obtenido correctamente")
    public List<UsuarioResponse> listarUsuarios() {
        return usuarioService.obtenerTodos();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener usuario por ID", description = "Busca y devuelve un usuario específico según su identificador.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Usuario encontrado"),
        @ApiResponse(responseCode = "404", description = "Usuario no encontrado")
    })
    public UsuarioResponse obtenerPorId(@PathVariable Long id) {
        return usuarioService.obtenerPorId(id);
    }

    @PostMapping
    @Operation(summary = "Crear nuevo usuario", description = "Registra un usuario con contraseña cifrada en BCrypt y rol asignado.")
    @ApiResponse(responseCode = "201", description = "Usuario creado")
    public ResponseEntity<UsuarioResponse> crearUsuario(@RequestBody UsuarioRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioService.guardar(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar usuario por ID", description = "Actualiza los datos y rol de un usuario existente.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Usuario modificado"),
        @ApiResponse(responseCode = "404", description = "Usuario no encontrado")
    })
    public UsuarioResponse actualizarUsuario(@PathVariable Long id, @RequestBody UsuarioRequest nuevosDatos) {
        return usuarioService.actualizar(id, nuevosDatos);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar usuario por ID", description = "Elimina un usuario de la BD impidiendo eliminar la sesión actual.")
    @ApiResponses({
        @ApiResponse(responseCode = "204", description = "Usuario eliminado"),
        @ApiResponse(responseCode = "404", description = "Usuario no encontrado")
    })
    public ResponseEntity<Void> eliminarUsuario(@PathVariable Long id, Authentication authentication) {
        String correoActual = authentication != null ? authentication.getName() : null;
        usuarioService.eliminar(id, correoActual);
        return ResponseEntity.noContent().build();
    }
}
