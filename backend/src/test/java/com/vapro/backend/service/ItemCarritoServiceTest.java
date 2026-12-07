package com.vapro.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.vapro.backend.dto.BoletaResponse;
import com.vapro.backend.dto.CheckoutRequest;
import com.vapro.backend.model.Boleta;
import com.vapro.backend.model.ItemCarrito;
import com.vapro.backend.model.Juego;
import com.vapro.backend.model.Usuario;
import com.vapro.backend.repository.BoletaRepository;
import com.vapro.backend.repository.ItemCarritoRepository;
import com.vapro.backend.repository.JuegoRepository;
import com.vapro.backend.repository.UsuarioRepository;

@ExtendWith(MockitoExtension.class)
class ItemCarritoServiceTest {

    @Mock
    private ItemCarritoRepository itemCarritoRepository;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private JuegoRepository juegoRepository;

    @Mock
    private BoletaRepository boletaRepository;

    @InjectMocks
    private ItemCarritoService itemCarritoService;

    @Test
    void finalizarCompraDescuentaStockYGeneraBoleta() {
        Usuario cliente = new Usuario(
                "19011022K",
                "Matias",
                "Perez",
                "matias.perez@gmail.com",
                "hash",
                "2001-11-03",
                "VA",
                "Viña del Mar",
                "Calle Valparaíso 320",
                "+56933333333"
        );
        cliente.setId(3L);

        Juego juego = new Juego(
                "CP2099",
                "Cyberpunk 2099",
                "RPG",
                29990,
                39990,
                10,
                3,
                "Acción",
                "/Assets/juegos/cyberpunk2099.png",
                "/Assets/juegos/cyberpunk2099.png",
                "Acción"
        );
        juego.setId(1L);

        ItemCarrito item = new ItemCarrito(cliente, juego, 2);
        item.setId(100L);

        when(usuarioRepository.findByCorreoIgnoreCase("matias.perez@gmail.com"))
                .thenReturn(Optional.of(cliente));
        when(itemCarritoRepository.findByUsuarioOrderByIdAsc(cliente))
                .thenReturn(List.of(item));
        when(boletaRepository.save(any(Boleta.class))).thenAnswer(inv -> {
            Boleta b = inv.getArgument(0);
            b.setId(50L);
            return b;
        });

        BoletaResponse respuesta = itemCarritoService.finalizarCompra(
                "matias.perez@gmail.com",
                new CheckoutRequest("Av. Libertad 500", "VA", "Viña del Mar", "Dejar en recepción")
        );

        assertNotNull(respuesta.numeroOrden());
        assertEquals(8, juego.getStock());
        assertEquals(59980, respuesta.total());
        assertEquals(1, respuesta.detalles().size());
        verify(itemCarritoRepository).deleteByUsuarioId(3L);
    }

    @Test
    void rechazaCheckoutSiStockEsInsuficiente() {
        Usuario cliente = new Usuario(
                "19011022K",
                "Matias",
                "Perez",
                "matias.perez@gmail.com",
                "hash",
                "2001-11-03",
                "VA",
                "Viña del Mar",
                "Calle Valparaíso 320",
                ""
        );
        cliente.setId(3L);

        Juego juego = new Juego("MS2000", "Mariana Sisters 2", "", 9990, 0, 1, 2, "Casual", "/img.png", "/img.png", "Casual");
        ItemCarrito item = new ItemCarrito(cliente, juego, 3);

        when(usuarioRepository.findByCorreoIgnoreCase("matias.perez@gmail.com"))
                .thenReturn(Optional.of(cliente));
        when(itemCarritoRepository.findByUsuarioOrderByIdAsc(cliente))
                .thenReturn(List.of(item));

        assertThrows(
                IllegalArgumentException.class,
                () -> itemCarritoService.finalizarCompra("matias.perez@gmail.com", null)
        );
    }
}
