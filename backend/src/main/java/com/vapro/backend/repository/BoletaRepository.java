package com.vapro.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.vapro.backend.model.Boleta;
import com.vapro.backend.model.Usuario;

@Repository
public interface BoletaRepository extends JpaRepository<Boleta, Long> {
    List<Boleta> findAllByOrderByFechaDesc();
    List<Boleta> findByUsuarioOrderByFechaDesc(Usuario usuario);
    void deleteByUsuarioId(Long usuarioId);
}
