package com.vapro.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.vapro.backend.model.DetalleBoleta;

@Repository
public interface DetalleBoletaRepository extends JpaRepository<DetalleBoleta, Long> {
    @Modifying
    @Query("UPDATE DetalleBoleta d SET d.juego = null WHERE d.juego.id = :juegoId")
    void desvincularJuego(@Param("juegoId") Long juegoId);
}
