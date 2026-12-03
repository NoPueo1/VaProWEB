package com.vapro.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.vapro.backend.model.ItemCarrito;
import com.vapro.backend.model.Juego;
import com.vapro.backend.model.Usuario;

@Repository
public interface ItemCarritoRepository extends JpaRepository<ItemCarrito, Long> {
    List<ItemCarrito> findByUsuarioOrderByIdAsc(Usuario usuario);
    Optional<ItemCarrito> findByUsuarioAndJuego(Usuario usuario, Juego juego);
    void deleteByUsuario(Usuario usuario);
    void deleteByUsuarioId(Long usuarioId);
    void deleteByJuegoId(Long juegoId);
}
