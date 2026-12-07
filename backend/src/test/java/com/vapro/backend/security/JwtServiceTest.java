package com.vapro.backend.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();
        ReflectionTestUtils.setField(
                jwtService,
                "secretKey",
                "vapro_clave_secreta_super_segura_2026_minimo_32_caracteres"
        );
        ReflectionTestUtils.setField(jwtService, "jwtExpiration", 86400000L);
    }

    @Test
    void generaYValidaTokenJwtConRoles() {
        UserDetails admin = new User(
                "admin@duoc.cl",
                "hash",
                List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
        );

        String token = jwtService.generarToken(admin);

        assertNotNull(token);
        assertEquals("admin@duoc.cl", jwtService.extraerCorreo(token));
        assertTrue(jwtService.esTokenValido(token, admin));
    }

    @Test
    void rechazaTokenParaOtroUsuario() {
        UserDetails admin = new User(
                "admin@duoc.cl",
                "hash",
                List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
        );
        UserDetails otro = new User(
                "otro@duoc.cl",
                "hash",
                List.of(new SimpleGrantedAuthority("ROLE_CLIENTE"))
        );

        String token = jwtService.generarToken(admin);
        assertFalse(jwtService.esTokenValido(token, otro));
    }
}
