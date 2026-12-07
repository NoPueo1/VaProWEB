package com.vapro.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.vapro.backend.model.Juego;
import com.vapro.backend.repository.DetalleBoletaRepository;
import com.vapro.backend.repository.ItemCarritoRepository;
import com.vapro.backend.repository.JuegoRepository;

@ExtendWith(MockitoExtension.class)
class JuegoServiceTest {

    @Mock
    private JuegoRepository juegoRepository;

    @Mock
    private ItemCarritoRepository itemCarritoRepository;

    @Mock
    private DetalleBoletaRepository detalleBoletaRepository;

    @InjectMocks
    private JuegoService juegoService;

    @Test
    void permiteGuardarJuegoGratisConPrecioCeroYImagenPorDefecto() {
        Juego nuevo = new Juego("FREE01", "Juego Gratis", "Demo gratuita", 0, 0, 10, 2, "Casual", "", "", "");
        when(juegoRepository.existsByCodigoIgnoreCase("FREE01")).thenReturn(false);
        when(juegoRepository.save(any(Juego.class))).thenAnswer(inv -> inv.getArgument(0));

        Juego guardado = juegoService.guardar(nuevo);

        assertEquals(0, guardado.getPrecio());
        assertEquals(0, guardado.getPrecioNormal());
        assertEquals("/Assets/logo.png", guardado.getImagen());
        assertEquals("Casual", guardado.getEtiquetas());
    }

    @Test
    void alSubirPrecioDeUnaOfertaDejaDeEstarEnOferta() {
        Juego oferta = new Juego("CF2026", "Coches Flipantes", "", 24990, 29990, 18, 4, "Carreras", "/img.png", "/img.png", "Carreras");
        oferta.setId(10L);
        when(juegoRepository.findById(10L)).thenReturn(Optional.of(oferta));
        when(juegoRepository.save(any(Juego.class))).thenAnswer(inv -> inv.getArgument(0));

        Juego edicion = new Juego();
        edicion.setPrecio(44990);

        Juego actualizado = juegoService.actualizar(10L, edicion);

        assertEquals(44990, actualizado.getPrecio());
        assertEquals(44990, actualizado.getPrecioNormal());
    }

    @Test
    void rechazaCodigoMenorATresCaracteres() {
        Juego invalido = new Juego("AB", "Juego Corto", "", 1000, 1000, 5, 1, "Acción", "", "", "");
        assertThrows(IllegalArgumentException.class, () -> juegoService.guardar(invalido));
    }

    @Test
    void desvinculaDetallesDeBoletaAlEliminarJuego() {
        when(juegoRepository.existsById(7L)).thenReturn(true);

        juegoService.eliminar(7L);

        verify(itemCarritoRepository).deleteByJuegoId(7L);
        verify(detalleBoletaRepository).desvincularJuego(7L);
        verify(juegoRepository).deleteById(7L);
    }
}
