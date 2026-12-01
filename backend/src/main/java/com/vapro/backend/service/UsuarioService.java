package com.vapro.backend.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.vapro.backend.model.Usuario;
import com.vapro.backend.repository.UsuarioRepository;

@Service
public class UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    // REGLAS DE NEGOCIO
    // 1. Consulta de todos los elementos de tipo Usuario que existan
    // en la BD
    public List<Usuario> obtenerTodos(){
        return usuarioRepository.findAll();
    }

    // 2. Consulta un usuario en la base de datos identificado por su id
    public Usuario obtenerPorId(Long id){
        return usuarioRepository.findById(id).
            orElseThrow(()-> new RuntimeException("Usuario no encontrado con id: " + id));
    }

    // 3. Guarda un registro de la clase Usuario en la BD (y recibe posterior confirmacion)
    public Usuario guardar(Usuario usuario){

        // Si no ingrese un usuario existente, lanzo excepcion
        if(usuario == null)
            throw new IllegalArgumentException("El usuario no puede ser nulo");

        // Si el RUN del usuario no es válido, lanzo excepcion
        if(usuario.getRun() == null || usuario.getRun().trim().isEmpty())
            throw new IllegalArgumentException("El RUN del usuario no puede ser nulo ni vacío");

        // Si el nombre del usuario no es válido, lanzo excepcion
        if(usuario.getNombre() == null || usuario.getNombre().trim().isEmpty())
            throw new IllegalArgumentException("El nombre del usuario no puede ser nulo ni vacío");

        // Si los apellidos del usuario no son válidos, lanzo excepcion
        if(usuario.getApellidos() == null || usuario.getApellidos().trim().isEmpty())
            throw new IllegalArgumentException("Los apellidos del usuario no pueden ser nulos ni vacíos");

        // Si el correo no está correctamente asociado, lanzo excepcion
        if(usuario.getCorreo() == null || usuario.getCorreo().trim().isEmpty())
            throw new IllegalArgumentException("El correo del usuario no puede ser nulo ni vacío");

        // Si el rol no es válido, lanzo excepcion
        if(usuario.getRol() == null || usuario.getRol().trim().isEmpty())
            throw new IllegalArgumentException("El rol del usuario no puede ser nulo ni vacío");

        // Si está todo ok, guardamos el usuario en la BD
        return usuarioRepository.save(usuario);
    }

    // 4. Actualizacion de un usuario previamente guardado en la BD
    public Usuario actualizar(Long id, Usuario nuevosDatos){

        // Primero nos aseguramos que el usuario a actualizar 
        // exista en la BD
        Usuario usuario = obtenerPorId(id);

        // Si hay una modificacion en el RUN, lo guardo en el usuario que
        // encontré en la BD
        if(nuevosDatos.getRun() != null && nuevosDatos.getRun().trim().isEmpty() == false)
            usuario.setRun(nuevosDatos.getRun());

        // Si hay una modificacion en el nombre, lo guardo en el usuario que
        // encontré en la BD
        if(nuevosDatos.getNombre() != null && nuevosDatos.getNombre().trim().isEmpty() == false)
            usuario.setNombre(nuevosDatos.getNombre());

        // Si hay una modificacion en los apellidos, los guardo en el usuario que
        // encontré en la BD
        if(nuevosDatos.getApellidos() != null && nuevosDatos.getApellidos().trim().isEmpty() == false)
            usuario.setApellidos(nuevosDatos.getApellidos());

        // Si hay una modificacion en el correo, lo guardo en el usuario que
        // encontré en la BD
        if(nuevosDatos.getCorreo() != null && nuevosDatos.getCorreo().trim().isEmpty() == false)
            usuario.setCorreo(nuevosDatos.getCorreo());

        // Si hay una modificacion en la contraseña, la guardo en el usuario
        if(nuevosDatos.getPassword() != null && nuevosDatos.getPassword().trim().isEmpty() == false)
            usuario.setPassword(nuevosDatos.getPassword());

        // Si hay una modificacion en la fecha de nacimiento, la guardo en el usuario
        if(nuevosDatos.getFechaNacimiento() != null && nuevosDatos.getFechaNacimiento().trim().isEmpty() == false)
            usuario.setFechaNacimiento(nuevosDatos.getFechaNacimiento());

        // Si hay una modificacion en el rol, lo guardo en el usuario
        if(nuevosDatos.getRol() != null && nuevosDatos.getRol().trim().isEmpty() == false)
            usuario.setRol(nuevosDatos.getRol());

        // Si hay una modificacion en la region, la guardo en el usuario
        if(nuevosDatos.getRegion() != null && nuevosDatos.getRegion().trim().isEmpty() == false)
            usuario.setRegion(nuevosDatos.getRegion());

        // Si hay una modificacion en la comuna, la guardo en el usuario
        if(nuevosDatos.getComuna() != null && nuevosDatos.getComuna().trim().isEmpty() == false)
            usuario.setComuna(nuevosDatos.getComuna());

        // Si hay una modificacion en la direccion, la guardo en el usuario
        if(nuevosDatos.getDireccion() != null && nuevosDatos.getDireccion().trim().isEmpty() == false)
            usuario.setDireccion(nuevosDatos.getDireccion());

        // Si hay una modificacion en el telefono, lo guardo en el usuario
        if(nuevosDatos.getTelefono() != null && nuevosDatos.getTelefono().trim().isEmpty() == false)
            usuario.setTelefono(nuevosDatos.getTelefono());

        // Si ya estoy listo con las modificaciones indicadas,
        // guardo el usuario que existía en la BD con los nuevos datos
        return usuarioRepository.save(usuario);
    }

    // 5. Eliminación de un usuario segun su id
    public void eliminar(Long id){
        // Si busco si existe el usuario y no está, lanzo excepcion
        if(usuarioRepository.existsById(id) == false)
            throw new RuntimeException("Usuario no encontrado con id: " + id);

        // Si encontré, lo elimino
        usuarioRepository.deleteById(id);
    }    
}
