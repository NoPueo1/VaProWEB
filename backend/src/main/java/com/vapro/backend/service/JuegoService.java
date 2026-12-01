package com.vapro.backend.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.vapro.backend.model.Juego;
import com.vapro.backend.repository.JuegoRepository;

@Service
public class JuegoService {

    @Autowired
    private JuegoRepository juegoRepository;

    // REGLAS DE NEGOCIO
    // 1. Consulta de todos los elementos de tipo Juego que existan
    // en la BD
    public List<Juego> obtenerTodos(){
        return juegoRepository.findAll();
    }

    // 2. Consulta un juego en la base de datos identificado por su id
    public Juego obtenerPorId(Long id){
        return juegoRepository.findById(id).
            orElseThrow(()-> new RuntimeException("Juego no encontrado con id: " + id));
    }

    // 3. Guarda un registro de la clase Juego en la BD (y recibe posterior confirmacion)
    public Juego guardar(Juego juego){

        // Si no ingrese un juego existente, lanzo excepcion
        if(juego == null)
            throw new IllegalArgumentException("El juego no puede ser nulo");

        // Si el codigo del juego no es válido, lanzo excepcion
        if(juego.getCodigo() == null || juego.getCodigo().trim().isEmpty())
            throw new IllegalArgumentException("El codigo del juego no puede ser nulo ni vacío");

        // Si el nombre del juego no es válido, lanzo excepcion
        if(juego.getNombre() == null || juego.getNombre().trim().isEmpty())
            throw new IllegalArgumentException("El nombre del juego no puede ser nulo ni vacío");

        // Si el precio es menor o igual a cero (inválido), lanzo excepcion
        if(juego.getPrecio() == null || juego.getPrecio() <= 0)
            throw new IllegalArgumentException("El precio del juego debe ser positivo y no nulo");

        // Si el stock es negativo o nulo, lanzo excepcion
        if(juego.getStock() == null || juego.getStock() < 0)
            throw new IllegalArgumentException("El stock del juego no puede ser negativo ni nulo");

        // Si la imagen no está correctamente asociada (es inválida), lanzo excepcion
        if(juego.getImagen() == null || juego.getImagen().trim().isEmpty())
            throw new IllegalArgumentException("La direccion de la imagen del juego no puede ser nula ni vacía");

        // Si está todo ok, guardamos el juego en la BD
        return juegoRepository.save(juego);
    }

    // 4. Actualizacion de un juego previamente guardado en la BD
    public Juego actualizar(Long id, Juego nuevosDatos){

        // Primero nos aseguramos que el juego a actualizar 
        // exista en la BD
        Juego juego = obtenerPorId(id);

        // Si hay una modificacion en el codigo, lo guardo en el juego que
        // encontré en la BD
        if(nuevosDatos.getCodigo() != null && nuevosDatos.getCodigo().trim().isEmpty() == false)
            juego.setCodigo(nuevosDatos.getCodigo());

        // Si hay una modificacion en el nombre, lo guardo en el juego que
        // encontré en la BD
        if(nuevosDatos.getNombre() != null && nuevosDatos.getNombre().trim().isEmpty() == false)
            juego.setNombre(nuevosDatos.getNombre());

        // Si hay una modificacion en la descripcion del juego, 
        // la guardo en el juego que encontré en la BD
        if(nuevosDatos.getDescripcion() != null && nuevosDatos.getDescripcion().trim().isEmpty() == false)
            juego.setDescripcion(nuevosDatos.getDescripcion());

        // Si hay una modificacion en el precio, lo guardo en el juego que
        // encontré en la BD
        if(nuevosDatos.getPrecio() != null && nuevosDatos.getPrecio() > 0)
            juego.setPrecio(nuevosDatos.getPrecio());

        // Si hay una modificacion en el stock, lo guardo en el juego que
        // encontré en la BD
        if(nuevosDatos.getStock() != null && nuevosDatos.getStock() >= 0)
            juego.setStock(nuevosDatos.getStock());

        // Si hay una modificacion en el stock critico, lo guardo en el juego que
        // encontré en la BD
        if(nuevosDatos.getStockCritico() != null && nuevosDatos.getStockCritico() >= 0)
            juego.setStockCritico(nuevosDatos.getStockCritico());

        // Si hay una modificacion en la categoria, la guardo en el juego que
        // encontré en la BD
        if(nuevosDatos.getCategoria() != null && nuevosDatos.getCategoria().trim().isEmpty() == false)
            juego.setCategoria(nuevosDatos.getCategoria());

        // Si hay una modificacion en la dirección de la imagen del juego, 
        // la guardo en el juego que encontré en la BD
        if(nuevosDatos.getImagen() != null && nuevosDatos.getImagen().trim().isEmpty() == false)
            juego.setImagen(nuevosDatos.getImagen());

        // Si hay una modificacion en la imagen gameplay, la guardo en el juego
        if(nuevosDatos.getGameplay() != null && nuevosDatos.getGameplay().trim().isEmpty() == false)
            juego.setGameplay(nuevosDatos.getGameplay());

        // Si hay una modificacion en las etiquetas, las guardo en el juego
        if(nuevosDatos.getEtiquetas() != null && nuevosDatos.getEtiquetas().trim().isEmpty() == false)
            juego.setEtiquetas(nuevosDatos.getEtiquetas());

        // Si hay una modificacion en el enlace, lo guardo en el juego
        if(nuevosDatos.getEnlace() != null && nuevosDatos.getEnlace().trim().isEmpty() == false)
            juego.setEnlace(nuevosDatos.getEnlace());

        // Si ya estoy listo con las modificaciones indicadas,
        // guardo el juego que existía en la BD con los nuevos datos
        return juegoRepository.save(juego);
    }

    // 5. Eliminación de un juego segun su id
    public void eliminar(Long id){
        // Si busco si existe el juego y no está, lanzo excepcion
        if(juegoRepository.existsById(id) == false)
            throw new RuntimeException("Juego no encontrado con id: " + id);

        // Si encontré, lo elimino
        juegoRepository.deleteById(id);
    }    
}
