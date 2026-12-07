package com.vapro.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.vapro.backend.model.Juego;

@Repository
public interface JuegoRepository extends JpaRepository<Juego, Long> {
    boolean existsByCodigoIgnoreCase(String codigo);
    boolean existsByCategoriaIgnoreCase(String categoria);
    List<Juego> findByCategoriaIgnoreCase(String categoria);
}
