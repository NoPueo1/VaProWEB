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

        String runLimpio = ValidacionUtil.limpiar(request.run()).toUpperCase();
        String correoLimpio = ValidacionUtil.limpiar(request.correo()).toLowerCase();
        String nombreLimpio = ValidacionUtil.limpiar(request.nombre());
        String apellidosLimpios = ValidacionUtil.limpiar(request.apellidos());
        String password = ValidacionUtil.limpiar(request.password());
        String region = ValidacionUtil.limpiar(request.region());
        String comuna = ValidacionUtil.limpiar(request.comuna());
        String direccion = ValidacionUtil.limpiar(request.direccion());

        if (!ValidacionUtil.esRunValido(runLimpio)) {
            throw new IllegalArgumentException("El RUN no es válido. Ingresa de 7 a 9 caracteres sin puntos ni guion.");
        }
        if (nombreLimpio.isEmpty() || nombreLimpio.length() > 50) {
            throw new IllegalArgumentException("El nombre es obligatorio y no puede superar los 50 caracteres.");
        }
        if (apellidosLimpios.isEmpty() || apellidosLimpios.length() > 100) {
            throw new IllegalArgumentException("Los apellidos son obligatorios y no pueden superar los 100 caracteres.");
        }
        if (!ValidacionUtil.esCorreoInstitucionalValido(correoLimpio)) {
            throw new IllegalArgumentException("El correo debe ser @duoc.cl, @profesor.duoc.cl o @gmail.com (máx. 100 caracteres).");
        }
        if (!ValidacionUtil.esPasswordValida(password)) {
            throw new IllegalArgumentException("La contraseña debe tener entre 4 y 10 caracteres.");
        }
        if (region.isEmpty() || comuna.isEmpty()) {
            throw new IllegalArgumentException("La región y la comuna son obligatorias.");
        }
        if (direccion.isEmpty() || direccion.length() > 300) {
            throw new IllegalArgumentException("La dirección es obligatoria y no puede superar los 300 caracteres.");
        }

        if (usuarioRepository.existsByCorreoIgnoreCase(correoLimpio)) {
            throw new IllegalArgumentException("Ya existe una cuenta registrada con este correo.");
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
                ValidacionUtil.limpiar(request.fechaNacimiento()),
                region,
                comuna,
                direccion,
                ValidacionUtil.limpiar(request.telefono())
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

        String correoLimpio = ValidacionUtil.limpiar(request.correo()).toLowerCase();
        String passwordLimpia = ValidacionUtil.limpiar(request.password());

        if (!ValidacionUtil.esCorreoInstitucionalValido(correoLimpio)) {
            throw new IllegalArgumentException("El correo debe pertenecer a @duoc.cl, @profesor.duoc.cl o @gmail.com.");
        }
        if (!ValidacionUtil.esPasswordValida(passwordLimpia)) {
            throw new IllegalArgumentException("La contraseña debe tener entre 4 y 10 caracteres.");
        }

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(correoLimpio, passwordLimpia)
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
                usuario.getRegion(),
                usuario.getComuna(),
                usuario.getDireccion(),
                usuario.getTelefono(),
                roles
        );
    }
}
