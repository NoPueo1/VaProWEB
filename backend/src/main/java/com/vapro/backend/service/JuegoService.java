package com.vapro.backend.service;

import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.vapro.backend.model.Juego;
import com.vapro.backend.repository.DetalleBoletaRepository;
import com.vapro.backend.repository.ItemCarritoRepository;
import com.vapro.backend.repository.JuegoRepository;

@Service
public class JuegoService {

    private static final String IMAGEN_POR_DEFECTO = "/Assets/logo.png";

    private final JuegoRepository juegoRepository;
    private final ItemCarritoRepository itemCarritoRepository;
    private final DetalleBoletaRepository detalleBoletaRepository;

    public JuegoService(
            JuegoRepository juegoRepository,
            ItemCarritoRepository itemCarritoRepository,
            DetalleBoletaRepository detalleBoletaRepository
    ) {
        this.juegoRepository = juegoRepository;
        this.itemCarritoRepository = itemCarritoRepository;
        this.detalleBoletaRepository = detalleBoletaRepository;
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

        String codigo = ValidacionUtil.limpiar(juego.getCodigo()).toUpperCase();
        String nombre = ValidacionUtil.limpiar(juego.getNombre());
        String descripcion = ValidacionUtil.limpiar(juego.getDescripcion());
        String categoria = ValidacionUtil.limpiar(juego.getCategoria());
        String imagen = ValidacionUtil.limpiar(juego.getImagen());
        String gameplay = ValidacionUtil.limpiar(juego.getGameplay());
        String etiquetas = ValidacionUtil.limpiar(juego.getEtiquetas());

        if (codigo.length() < 3) {
            throw new IllegalArgumentException("El código del juego es obligatorio y debe tener al menos 3 caracteres.");
        }
        if (juegoRepository.existsByCodigoIgnoreCase(codigo)) {
            throw new IllegalArgumentException("Ya existe un juego con el código: " + codigo);
        }
        if (nombre.isEmpty() || nombre.length() > 100) {
            throw new IllegalArgumentException("El nombre del juego es obligatorio y no puede superar los 100 caracteres.");
        }
        if (descripcion.length() > 500) {
            throw new IllegalArgumentException("La descripción no puede superar los 500 caracteres.");
        }
        if (juego.getPrecio() == null || juego.getPrecio() < 0) {
            throw new IllegalArgumentException("El precio del juego debe ser mayor o igual a 0.");
        }
        if (juego.getStock() == null || juego.getStock() < 0) {
            throw new IllegalArgumentException("El stock del juego debe ser un número entero mayor o igual a 0.");
        }
        if (categoria.isEmpty()) {
            throw new IllegalArgumentException("La categoría del juego es obligatoria.");
        }

        int stockCritico = (juego.getStockCritico() == null) ? 0 : juego.getStockCritico();
        if (stockCritico < 0) {
            throw new IllegalArgumentException("El stock crítico no puede ser negativo.");
        }

        int precioActual = juego.getPrecio();
        Integer normalRecibido = juego.getPrecioNormal();
        int precioNormalFinal = (precioActual == 0 || normalRecibido == null || normalRecibido < precioActual)
                ? precioActual
                : normalRecibido;

        String imagenFinal = imagen.isEmpty() ? IMAGEN_POR_DEFECTO : imagen;

        juego.setCodigo(codigo);
        juego.setNombre(nombre);
        juego.setDescripcion(descripcion);
        juego.setPrecioNormal(precioNormalFinal);
        juego.setStockCritico(stockCritico);
        juego.setCategoria(categoria);
        juego.setImagen(imagenFinal);
        juego.setGameplay(gameplay.isEmpty() ? imagenFinal : gameplay);
        juego.setEtiquetas(etiquetas.isEmpty() ? categoria : etiquetas);

        return juegoRepository.save(juego);
    }

    public Juego actualizar(Long id, Juego nuevosDatos) {
        if (nuevosDatos == null) {
            throw new IllegalArgumentException("Los datos de actualización son obligatorios.");
        }

        Juego juego = obtenerPorId(id);

        if (nuevosDatos.getCodigo() != null && !nuevosDatos.getCodigo().trim().isEmpty()) {
            String nuevoCodigo = nuevosDatos.getCodigo().trim().toUpperCase();
            if (nuevoCodigo.length() < 3) {
                throw new IllegalArgumentException("El código del juego debe tener al menos 3 caracteres.");
            }
            if (!nuevoCodigo.equalsIgnoreCase(juego.getCodigo())
                    && juegoRepository.existsByCodigoIgnoreCase(nuevoCodigo)) {
                throw new IllegalArgumentException("Ya existe otro juego con el código: " + nuevoCodigo);
            }
            juego.setCodigo(nuevoCodigo);
        }
        if (nuevosDatos.getNombre() != null && !nuevosDatos.getNombre().trim().isEmpty()) {
            String nuevoNombre = nuevosDatos.getNombre().trim();
            if (nuevoNombre.length() > 100) {
                throw new IllegalArgumentException("El nombre del juego no puede superar los 100 caracteres.");
            }
            juego.setNombre(nuevoNombre);
        }
        if (nuevosDatos.getDescripcion() != null) {
            String nuevaDesc = nuevosDatos.getDescripcion().trim();
            if (nuevaDesc.length() > 500) {
                throw new IllegalArgumentException("La descripción no puede superar los 500 caracteres.");
            }
            juego.setDescripcion(nuevaDesc);
        }
        if (nuevosDatos.getPrecio() != null) {
            int nuevoPrecio = nuevosDatos.getPrecio();
            if (nuevoPrecio < 0) {
                throw new IllegalArgumentException("El precio del juego no puede ser negativo.");
            }
            int precioAnterior = juego.getPrecio();
            int baseNormal = Math.max(juego.getPrecioNormal(), precioAnterior);

            if (nuevoPrecio == 0 || nuevoPrecio > precioAnterior) {
                // Si sube el precio (o pasa a gratis), deja de figurar con rebaja anterior
                juego.setPrecioNormal(nuevoPrecio);
            } else if (nuevoPrecio < precioAnterior) {
                // Si baja el precio, conserva el precio normal más alto como referencia de oferta
                juego.setPrecioNormal(baseNormal);
            }
            juego.setPrecio(nuevoPrecio);
        }
        if (nuevosDatos.getStock() != null) {
            if (nuevosDatos.getStock() < 0) {
                throw new IllegalArgumentException("El stock no puede ser negativo.");
            }
            juego.setStock(nuevosDatos.getStock());
        }
        if (nuevosDatos.getStockCritico() != null) {
            if (nuevosDatos.getStockCritico() < 0) {
                throw new IllegalArgumentException("El stock crítico no puede ser negativo.");
            }
            juego.setStockCritico(nuevosDatos.getStockCritico());
        }
        if (nuevosDatos.getCategoria() != null && !nuevosDatos.getCategoria().trim().isEmpty()) {
            juego.setCategoria(nuevosDatos.getCategoria().trim());
        }
        if (nuevosDatos.getImagen() != null) {
            String nuevaImagen = nuevosDatos.getImagen().trim();
            juego.setImagen(nuevaImagen.isEmpty() ? IMAGEN_POR_DEFECTO : nuevaImagen);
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
        detalleBoletaRepository.desvincularJuego(id);
        juegoRepository.deleteById(id);
    }
}
