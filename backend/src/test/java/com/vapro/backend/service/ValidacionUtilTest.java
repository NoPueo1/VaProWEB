package com.vapro.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class ValidacionUtilTest {

    @Test
    void validaRunChilenoSinPuntosNiGuion() {
        assertTrue(ValidacionUtil.esRunValido("111111111"));
        assertTrue(ValidacionUtil.esRunValido("222222222"));
        assertTrue(ValidacionUtil.esRunValido("19011022K"));
        assertFalse(ValidacionUtil.esRunValido("11.111.111-1"));
        assertFalse(ValidacionUtil.esRunValido("11111111-1"));
        assertFalse(ValidacionUtil.esRunValido("111111119"));
        assertFalse(ValidacionUtil.esRunValido("123"));
    }

    @Test
    void validaDominiosDeCorreoPermitidos() {
        assertTrue(ValidacionUtil.esCorreoInstitucionalValido("admin@duoc.cl"));
        assertTrue(ValidacionUtil.esCorreoInstitucionalValido("carlos.vargas@profesor.duoc.cl"));
        assertTrue(ValidacionUtil.esCorreoInstitucionalValido("matias.perez@gmail.com"));
        assertFalse(ValidacionUtil.esCorreoInstitucionalValido("@duoc.cl"));
        assertFalse(ValidacionUtil.esCorreoInstitucionalValido("usuario@hotmail.com"));
        assertFalse(ValidacionUtil.esCorreoInstitucionalValido(""));
    }

    @Test
    void validaLongitudDePasswordEntre4Y10() {
        assertTrue(ValidacionUtil.esPasswordValida("1234"));
        assertTrue(ValidacionUtil.esPasswordValida("clave12345"));
        assertFalse(ValidacionUtil.esPasswordValida("123"));
        assertFalse(ValidacionUtil.esPasswordValida("12345678901"));
        assertFalse(ValidacionUtil.esPasswordValida(null));
    }

    @Test
    void limpiaCadenasNulasYEspacios() {
        assertEquals("", ValidacionUtil.limpiar(null));
        assertEquals("VaPro", ValidacionUtil.limpiar("  VaPro  "));
    }
}
