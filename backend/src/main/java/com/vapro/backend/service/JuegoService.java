package com.vapro.backend.service;

import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.vapro.backend.model.Juego;
import com.vapro.backend.repository.ItemCarritoRepository;
import com.vapro.backend.repository.JuegoRepository;

@Service
public class JuegoService {

    private final JuegoRepository juegoRepository;
    private final ItemCarritoRepository itemCarritoRepository;

    public JuegoService(JuegoRepository juegoRepository, ItemCarritoRepository itemCarritoRepository) {
        this.juegoRepository = juegoRepository;
        this.itemCarritoRepository = itemCarritoRepository;
    }

    public List<Juego> obtenerTodos() {
        return juegoRepository.findAll();
    }

    public Juego obtenerPorId(Long id) {
        return juegoRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Juego no encontrado con id: " + id));
    }

    public Juego guardar(Juego juego) {
        if (juego == null) {
            throw new IllegalArgumentException("El juego no puede ser nulo.");
        }
        String codigo = limpiarTexto(juego.getCodigo()).toUpperCase();
        String nombre = limpiarTexto(juego.getNombre());
        String categoria = limpiarTexto(juego.getCategoria());
        String imagen = limpiarTexto(juego.getImagen());

        if (codigo.isEmpty()) {
            throw new IllegalArgumentException("El código del juego es obligatorio.");
        }
        if (juegoRepository.existsByCodigoIgnoreCase(codigo)) {
            throw new IllegalArgumentException("Ya existe un juego con el código: " + codigo);
        }
        if (nombre.isEmpty()) {
            throw new IllegalArgumentException("El nombre del juego es obligatorio.");
        }
        if (juego.getPrecio() == null || juego.getPrecio() <= 0) {
            throw new IllegalArgumentException("El precio del juego debe ser mayor a 0.");
        }
        if (juego.getStock() == null || juego.getStock() < 0) {
            throw new IllegalArgumentException("El stock del juego no puede ser negativo.");
        }
        if (categoria.isEmpty()) {
            throw new IllegalArgumentException("La categoría del juego es obligatoria.");
        }
        if (imagen.isEmpty()) {
            throw new IllegalArgumentException("La imagen del juego es obligatoria.");
        }

        juego.setCodigo(codigo);
        juego.setNombre(nombre);
        juego.setCategoria(categoria);
        juego.setImagen(imagen);
        if (juego.getGameplay() == null || juego.getGameplay().trim().isEmpty()) {
            juego.setGameplay(imagen);
        }
        if (juego.getStockCritico() == null || juego.getStockCritico() < 0) {
            juego.setStockCritico(0);
        }

        return juegoRepository.save(juego);
    }

    public Juego actualizar(Long id, Juego nuevosDatos) {
        if (nuevosDatos == null) {
            throw new IllegalArgumentException("Los datos de actualización son obligatorios.");
        }

        Juego juego = obtenerPorId(id);

        if (nuevosDatos.getCodigo() != null && !nuevosDatos.getCodigo().trim().isEmpty()) {
            String nuevoCodigo = nuevosDatos.getCodigo().trim().toUpperCase();
            if (!nuevoCodigo.equalsIgnoreCase(juego.getCodigo())
                    && juegoRepository.existsByCodigoIgnoreCase(nuevoCodigo)) {
                throw new IllegalArgumentException("Ya existe otro juego con el código: " + nuevoCodigo);
            }
            juego.setCodigo(nuevoCodigo);
        }
        if (nuevosDatos.getNombre() != null && !nuevosDatos.getNombre().trim().isEmpty()) {
            juego.setNombre(nuevosDatos.getNombre().trim());
        }
        if (nuevosDatos.getDescripcion() != null) {
            juego.setDescripcion(nuevosDatos.getDescripcion().trim());
        }
        if (nuevosDatos.getPrecio() != null && nuevosDatos.getPrecio() > 0) {
            juego.setPrecio(nuevosDatos.getPrecio());
        }
        if (nuevosDatos.getStock() != null && nuevosDatos.getStock() >= 0) {
            juego.setStock(nuevosDatos.getStock());
        }
        if (nuevosDatos.getStockCritico() != null && nuevosDatos.getStockCritico() >= 0) {
            juego.setStockCritico(nuevosDatos.getStockCritico());
        }
        if (nuevosDatos.getCategoria() != null && !nuevosDatos.getCategoria().trim().isEmpty()) {
            juego.setCategoria(nuevosDatos.getCategoria().trim());
        }
        if (nuevosDatos.getImagen() != null && !nuevosDatos.getImagen().trim().isEmpty()) {
            juego.setImagen(nuevosDatos.getImagen().trim());
        }
        if (nuevosDatos.getGameplay() != null && !nuevosDatos.getGameplay().trim().isEmpty()) {
            juego.setGameplay(nuevosDatos.getGameplay().trim());
        }
        if (nuevosDatos.getEtiquetas() != null && !nuevosDatos.getEtiquetas().trim().isEmpty()) {
            juego.setEtiquetas(nuevosDatos.getEtiquetas().trim());
        }

        return juegoRepository.save(juego);
    }

    @Transactional
    public void eliminar(Long id) {
        if (!juegoRepository.existsById(id)) {
            throw new NoSuchElementException("Juego no encontrado con id: " + id);
        }
        itemCarritoRepository.deleteByJuegoId(id);
        juegoRepository.deleteById(id);
    }

    private String limpiarTexto(String valor) {
        return valor == null ? "" : valor.trim();
    }
}
