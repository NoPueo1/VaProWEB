package com.vapro.backend.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.vapro.backend.model.ItemCarrito;
import com.vapro.backend.repository.ItemCarritoRepository;

@Service
public class ItemCarritoService {

    @Autowired
    private ItemCarritoRepository itemCarritoRepository;

    // REGLAS DE NEGOCIO
    // 1. Consulta de todos los elementos de tipo ItemCarrito que existan
    // en la BD
    public List<ItemCarrito> obtenerTodos(){
        return itemCarritoRepository.findAll();
    }

    // 2. Consulta un item del carrito en la base de datos identificado por su id
    public ItemCarrito obtenerPorId(Long id){
        return itemCarritoRepository.findById(id).
            orElseThrow(()-> new RuntimeException("Item del carrito no encontrado con id: " + id));
    }

    // 3. Guarda un registro de la clase ItemCarrito en la BD (y recibe posterior confirmacion)
    public ItemCarrito guardar(ItemCarrito item){

        // Si no ingrese un item existente, lanzo excepcion
        if(item == null)
            throw new IllegalArgumentException("El item del carrito no puede ser nulo");

        // Si el nombre del item no es válido, lanzo excepcion
        if(item.getNombre() == null || item.getNombre().trim().isEmpty())
            throw new IllegalArgumentException("El nombre del item no puede ser nulo ni vacío");

        // Si el precio es menor o igual a cero (inválido), lanzo excepcion
        if(item.getPrecio() == null || item.getPrecio() <= 0)
            throw new IllegalArgumentException("El precio del item debe ser positivo y no nulo");

        // Si la imagen no está correctamente asociada, lanzo excepcion
        if(item.getImagen() == null || item.getImagen().trim().isEmpty())
            throw new IllegalArgumentException("La direccion de la imagen del item no puede ser nula ni vacía");

        // Si la cantidad es menor o igual a cero, lanzo excepcion
        if(item.getCantidad() == null || item.getCantidad() <= 0)
            throw new IllegalArgumentException("La cantidad del item debe ser mayor a cero");

        // Si está todo ok, guardamos el item en la BD
        return itemCarritoRepository.save(item);
    }

    // 4. Actualizacion de un item del carrito previamente guardado en la BD
    public ItemCarrito actualizar(Long id, ItemCarrito nuevosDatos){

        // Primero nos aseguramos que el item a actualizar 
        // exista en la BD
        ItemCarrito item = obtenerPorId(id);

        // Si hay una modificacion en el nombre, lo guardo en el item que
        // encontré en la BD
        if(nuevosDatos.getNombre() != null && nuevosDatos.getNombre().trim().isEmpty() == false)
            item.setNombre(nuevosDatos.getNombre());

        // Si hay una modificacion en el precio, lo guardo en el item que
        // encontré en la BD
        if(nuevosDatos.getPrecio() != null && nuevosDatos.getPrecio() > 0)
            item.setPrecio(nuevosDatos.getPrecio());

        // Si hay una modificacion en la dirección de la imagen, 
        // la guardo en el item que encontré en la BD
        if(nuevosDatos.getImagen() != null && nuevosDatos.getImagen().trim().isEmpty() == false)
            item.setImagen(nuevosDatos.getImagen());

        // Si hay una modificacion en la cantidad, la guardo en el item que
        // encontré en la BD
        if(nuevosDatos.getCantidad() != null && nuevosDatos.getCantidad() > 0)
            item.setCantidad(nuevosDatos.getCantidad());

        // Si ya estoy listo con las modificaciones indicadas,
        // guardo el item que existía en la BD con los nuevos datos
        return itemCarritoRepository.save(item);
    }

    // 5. Eliminación de un item del carrito segun su id
    public void eliminar(Long id){
        // Si busco si existe el item y no está, lanzo excepcion
        if(itemCarritoRepository.existsById(id) == false)
            throw new RuntimeException("Item del carrito no encontrado con id: " + id);

        // Si encontré, lo elimino
        itemCarritoRepository.deleteById(id);
    }    
}
