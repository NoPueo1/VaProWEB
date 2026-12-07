package com.vapro.backend.service;

import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.vapro.backend.model.Categoria;
import com.vapro.backend.model.Juego;
import com.vapro.backend.repository.CategoriaRepository;
import com.vapro.backend.repository.JuegoRepository;

@Service
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;
    private final JuegoRepository juegoRepository;

    public CategoriaService(CategoriaRepository categoriaRepository, JuegoRepository juegoRepository) {
        this.categoriaRepository = categoriaRepository;
        this.juegoRepository = juegoRepository;
    }

    public List<Categoria> obtenerTodas() {
        return categoriaRepository.findAllByOrderByIdAsc();
    }

    public Categoria obtenerPorId(Long id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Categoría no encontrada con id: " + id));
    }

    public Categoria guardar(Categoria categoria) {
        if (categoria == null) {
            throw new IllegalArgumentException("La categoría es obligatoria.");
        }
        String nombre = ValidacionUtil.limpiar(categoria.getNombre());
        String descripcion = ValidacionUtil.limpiar(categoria.getDescripcion());

        if (nombre.isEmpty() || nombre.length() > 100) {
            throw new IllegalArgumentException("El nombre de la categoría es obligatorio y no puede superar los 100 caracteres.");
        }
        if (descripcion.length() > 300) {
            throw new IllegalArgumentException("La descripción de la categoría no puede superar los 300 caracteres.");
        }
        if (categoriaRepository.existsByNombreIgnoreCase(nombre)) {
            throw new IllegalArgumentException("Ya existe una categoría con el nombre: " + nombre);
        }

        return categoriaRepository.save(new Categoria(nombre, descripcion));
    }

    @Transactional
    public Categoria actualizar(Long id, Categoria nuevosDatos) {
        if (nuevosDatos == null) {
            throw new IllegalArgumentException("Los datos de actualización son obligatorios.");
        }

        Categoria categoria = obtenerPorId(id);
        String nombreAnterior = categoria.getNombre();
        String nuevoNombre = ValidacionUtil.limpiar(nuevosDatos.getNombre());
        String nuevaDescripcion = ValidacionUtil.limpiar(nuevosDatos.getDescripcion());

        if (!nuevoNombre.isEmpty()) {
            if (nuevoNombre.length() > 100) {
                throw new IllegalArgumentException("El nombre no puede superar los 100 caracteres.");
            }
            if (!nuevoNombre.equalsIgnoreCase(nombreAnterior)
                    && categoriaRepository.existsByNombreIgnoreCase(nuevoNombre)) {
                throw new IllegalArgumentException("Ya existe otra categoría con el nombre: " + nuevoNombre);
            }
            categoria.setNombre(nuevoNombre);

            if (!nuevoNombre.equals(nombreAnterior)) {
                List<Juego> juegosAsociados = juegoRepository.findByCategoriaIgnoreCase(nombreAnterior);
                for (Juego juego : juegosAsociados) {
                    juego.setCategoria(nuevoNombre);
                }
                juegoRepository.saveAll(juegosAsociados);
            }
        }

        if (nuevosDatos.getDescripcion() != null) {
            if (nuevaDescripcion.length() > 300) {
                throw new IllegalArgumentException("La descripción no puede superar los 300 caracteres.");
            }
            categoria.setDescripcion(nuevaDescripcion);
        }

        return categoriaRepository.save(categoria);
    }

    @Transactional
    public void eliminar(Long id) {
        Categoria categoria = obtenerPorId(id);
        if (juegoRepository.existsByCategoriaIgnoreCase(categoria.getNombre())) {
            throw new IllegalArgumentException(
                    "No se puede eliminar la categoría \"" + categoria.getNombre() + "\" porque tiene juegos asociados."
            );
        }
        categoriaRepository.delete(categoria);
    }
}
