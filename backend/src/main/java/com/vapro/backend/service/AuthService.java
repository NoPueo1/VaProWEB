package com.vapro.backend.service;

import java.util.List;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.vapro.backend.dto.AuthResponse;
import com.vapro.backend.dto.LoginRequest;
import com.vapro.backend.dto.RegisterRequest;
import com.vapro.backend.model.Rol;
import com.vapro.backend.model.Usuario;
import com.vapro.backend.repository.RolRepository;
import com.vapro.backend.repository.UsuarioRepository;
import com.vapro.backend.security.CustomUserDetailsService;
import com.vapro.backend.security.JwtService;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;

    public AuthService(
            UsuarioRepository usuarioRepository,
            RolRepository rolRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager,
            CustomUserDetailsService userDetailsService
    ) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
    }

    public AuthResponse registrar(RegisterRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("La solicitud de registro es obligatoria.");
        }

        String runLimpio = limpiarTexto(request.run()).replaceAll("[^0-9kK]", "").toUpperCase();
        String correoLimpio = limpiarTexto(request.correo()).toLowerCase();
        String nombreLimpio = limpiarTexto(request.nombre());
        String apellidosLimpios = limpiarTexto(request.apellidos());
        String password = request.password() != null ? request.password().trim() : "";

        if (runLimpio.isEmpty()) {
            throw new IllegalArgumentException("El RUN es obligatorio.");
        }
        if (nombreLimpio.isEmpty() || apellidosLimpios.isEmpty()) {
            throw new IllegalArgumentException("El nombre y los apellidos son obligatorios.");
        }
        if (correoLimpio.isEmpty()) {
            throw new IllegalArgumentException("El correo es obligatorio.");
        }
        if (password.length() < 4 || password.length() > 10) {
            throw new IllegalArgumentException("La contraseña debe tener entre 4 y 10 caracteres.");
        }
        if (limpiarTexto(request.region()).isEmpty()
                || limpiarTexto(request.comuna()).isEmpty()
                || limpiarTexto(request.direccion()).isEmpty()) {
            throw new IllegalArgumentException("La región, comuna y dirección son obligatorias.");
        }

        if (usuarioRepository.existsByCorreoIgnoreCase(correoLimpio)) {
            throw new IllegalArgumentException("Ya existe una cuenta con este correo.");
        }
        if (usuarioRepository.existsByRunIgnoreCase(runLimpio)) {
            throw new IllegalArgumentException("Este RUN ya está registrado en el sistema.");
        }

        Rol rolCliente = rolRepository.findByNombre("ROLE_CLIENTE")
                .orElseThrow(() -> new IllegalStateException("Rol ROLE_CLIENTE no encontrado en la base de datos."));

        Usuario usuario = new Usuario(
                runLimpio,
                nombreLimpio,
                apellidosLimpios,
                correoLimpio,
                passwordEncoder.encode(password),
                limpiarTexto(request.fechaNacimiento()),
                limpiarTexto(request.region()),
                limpiarTexto(request.comuna()),
                limpiarTexto(request.direccion()),
                limpiarTexto(request.telefono())
        );
        usuario.getRoles().add(rolCliente);

        usuarioRepository.save(usuario);

        UserDetails userDetails = userDetailsService.loadUserByUsername(usuario.getCorreo());
        String token = jwtService.generarToken(userDetails);

        return construirRespuesta(usuario, token);
    }

    public AuthResponse login(LoginRequest request) {
        if (request == null || request.correo() == null || request.password() == null) {
            throw new IllegalArgumentException("Debe ingresar correo y contraseña.");
        }

        String correoLimpio = request.correo().trim().toLowerCase();

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(correoLimpio, request.password().trim())
        );

        Usuario usuario = usuarioRepository.findByCorreoIgnoreCase(correoLimpio)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado."));

        UserDetails userDetails = userDetailsService.loadUserByUsername(usuario.getCorreo());
        String token = jwtService.generarToken(userDetails);

        return construirRespuesta(usuario, token);
    }

    private AuthResponse construirRespuesta(Usuario usuario, String token) {
        List<String> roles = usuario.getRoles().stream()
                .map(Rol::getNombre)
                .sorted()
                .toList();

        return new AuthResponse(
                token,
                usuario.getId(),
                usuario.getRun(),
                usuario.getNombre(),
                usuario.getApellidos(),
                usuario.getCorreo(),
                roles
        );
    }

    private String limpiarTexto(String valor) {
        return valor == null ? "" : valor.trim();
    }
}
