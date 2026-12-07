package com.vapro.backend.service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.vapro.backend.dto.BoletaResponse;
import com.vapro.backend.dto.CarritoItemRequest;
import com.vapro.backend.dto.CarritoItemResponse;
import com.vapro.backend.dto.CheckoutRequest;
import com.vapro.backend.model.Boleta;
import com.vapro.backend.model.DetalleBoleta;
import com.vapro.backend.model.ItemCarrito;
import com.vapro.backend.model.Juego;
import com.vapro.backend.model.Usuario;
import com.vapro.backend.repository.BoletaRepository;
import com.vapro.backend.repository.ItemCarritoRepository;
import com.vapro.backend.repository.JuegoRepository;
import com.vapro.backend.repository.UsuarioRepository;

@Service
public class ItemCarritoService {

    private static final DateTimeFormatter FORMATO_ORDEN = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    private final ItemCarritoRepository itemCarritoRepository;
    private final UsuarioRepository usuarioRepository;
    private final JuegoRepository juegoRepository;
    private final BoletaRepository boletaRepository;

    public ItemCarritoService(
            ItemCarritoRepository itemCarritoRepository,
            UsuarioRepository usuarioRepository,
            JuegoRepository juegoRepository,
            BoletaRepository boletaRepository
    ) {
        this.itemCarritoRepository = itemCarritoRepository;
        this.usuarioRepository = usuarioRepository;
        this.juegoRepository = juegoRepository;
        this.boletaRepository = boletaRepository;
    }

    public List<CarritoItemResponse> obtenerPorCorreo(String correo) {
        Usuario usuario = buscarUsuario(correo);
        return itemCarritoRepository.findByUsuarioOrderByIdAsc(usuario).stream()
                .map(CarritoItemResponse::fromEntity)
                .toList();
    }

    @Transactional
    public List<CarritoItemResponse> agregarItem(String correo, CarritoItemRequest request) {
        if (request == null || request.juegoId() == null) {
            throw new IllegalArgumentException("El identificador del juego es obligatorio.");
        }
        int cantidad = (request.cantidad() == null || request.cantidad() <= 0) ? 1 : request.cantidad();

        Usuario usuario = buscarUsuario(correo);
        Juego juego = juegoRepository.findById(request.juegoId())
                .orElseThrow(() -> new NoSuchElementException("Juego no encontrado con id: " + request.juegoId()));

        if (juego.getStock() <= 0) {
            throw new IllegalArgumentException("No queda stock disponible para " + juego.getNombre() + ".");
        }

        ItemCarrito item = itemCarritoRepository.findByUsuarioAndJuego(usuario, juego)
                .orElseGet(() -> new ItemCarrito(usuario, juego, 0));

        int nuevaCantidad = Math.min(item.getCantidad() + cantidad, juego.getStock());
        item.setCantidad(nuevaCantidad);
        itemCarritoRepository.save(item);

        return obtenerPorCorreo(correo);
    }

    @Transactional
    public List<CarritoItemResponse> actualizarCantidad(String correo, Long itemId, Integer nuevaCantidad) {
        if (nuevaCantidad == null) {
            throw new IllegalArgumentException("La cantidad es obligatoria.");
        }

        Usuario usuario = buscarUsuario(correo);
        ItemCarrito item = buscarItemPropio(usuario, itemId);

        if (nuevaCantidad <= 0) {
            itemCarritoRepository.delete(item);
        } else {
            int stockDisponible = item.getJuego().getStock();
            if (stockDisponible <= 0) {
                itemCarritoRepository.delete(item);
            } else {
                item.setCantidad(Math.min(nuevaCantidad, stockDisponible));
                itemCarritoRepository.save(item);
            }
        }

        return obtenerPorCorreo(correo);
    }

    @Transactional
    public List<CarritoItemResponse> eliminarItem(String correo, Long itemId) {
        Usuario usuario = buscarUsuario(correo);
        ItemCarrito item = buscarItemPropio(usuario, itemId);
        itemCarritoRepository.delete(item);
        return obtenerPorCorreo(correo);
    }

    @Transactional
    public void vaciarCarrito(String correo) {
        Usuario usuario = buscarUsuario(correo);
        itemCarritoRepository.deleteByUsuarioId(usuario.getId());
    }

    @Transactional
    public BoletaResponse finalizarCompra(String correo, CheckoutRequest request) {
        Usuario usuario = buscarUsuario(correo);
        List<ItemCarrito> items = itemCarritoRepository.findByUsuarioOrderByIdAsc(usuario);

        if (items.isEmpty()) {
            throw new IllegalArgumentException("El carrito está vacío.");
        }

        String direccion = (request != null && !ValidacionUtil.limpiar(request.direccionEntrega()).isEmpty())
                ? ValidacionUtil.limpiar(request.direccionEntrega())
                : usuario.getDireccion();
        String region = (request != null && !ValidacionUtil.limpiar(request.regionEntrega()).isEmpty())
                ? ValidacionUtil.limpiar(request.regionEntrega())
                : usuario.getRegion();
        String comuna = (request != null && !ValidacionUtil.limpiar(request.comunaEntrega()).isEmpty())
                ? ValidacionUtil.limpiar(request.comunaEntrega())
                : usuario.getComuna();
        String indicaciones = (request != null) ? ValidacionUtil.limpiar(request.indicaciones()) : "";

        if (direccion.isEmpty() || direccion.length() > 300) {
            throw new IllegalArgumentException("La dirección de entrega es obligatoria y no puede superar los 300 caracteres.");
        }
        if (region.isEmpty() || comuna.isEmpty()) {
            throw new IllegalArgumentException("La región y comuna de entrega son obligatorias.");
        }
        if (indicaciones.length() > 300) {
            throw new IllegalArgumentException("Las indicaciones no pueden superar los 300 caracteres.");
        }

        LocalDateTime ahora = LocalDateTime.now();
        Boleta boleta = new Boleta();
        boleta.setNumeroOrden("ORD-" + ahora.format(FORMATO_ORDEN) + "-" + usuario.getId());
        boleta.setFecha(ahora);
        boleta.setUsuario(usuario);
        boleta.setNombreCliente(usuario.getNombre() + " " + usuario.getApellidos());
        boleta.setCorreoCliente(usuario.getCorreo());
        boleta.setDireccionEntrega(direccion);
        boleta.setRegionEntrega(region);
        boleta.setComunaEntrega(comuna);
        boleta.setIndicaciones(indicaciones);

        int total = 0;
        for (ItemCarrito item : items) {
            Juego juego = item.getJuego();
            if (juego.getStock() < item.getCantidad()) {
                throw new IllegalArgumentException(
                        "Stock insuficiente para " + juego.getNombre() + " (disponible: " + juego.getStock() + ")."
                );
            }
            juego.setStock(juego.getStock() - item.getCantidad());
            juegoRepository.save(juego);

            int subtotal = juego.getPrecio() * item.getCantidad();
            total += subtotal;

            boleta.agregarDetalle(new DetalleBoleta(
                    juego,
                    juego.getCodigo(),
                    juego.getNombre(),
                    juego.getImagen(),
                    juego.getPrecio(),
                    item.getCantidad(),
                    subtotal
            ));
        }

        boleta.setTotal(total);
        Boleta guardada = boletaRepository.save(boleta);
        itemCarritoRepository.deleteByUsuarioId(usuario.getId());

        return BoletaResponse.fromEntity(guardada);
    }

    private Usuario buscarUsuario(String correo) {
        return usuarioRepository.findByCorreoIgnoreCase(correo)
                .orElseThrow(() -> new NoSuchElementException("Usuario autenticado no encontrado."));
    }

    private ItemCarrito buscarItemPropio(Usuario usuario, Long itemId) {
        ItemCarrito item = itemCarritoRepository.findById(itemId)
                .orElseThrow(() -> new NoSuchElementException("Item del carrito no encontrado con id: " + itemId));
        if (!item.getUsuario().getId().equals(usuario.getId())) {
            throw new IllegalArgumentException("No tienes permiso para modificar este item del carrito.");
        }
        return item;
    }
}
