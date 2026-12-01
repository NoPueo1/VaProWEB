package com.vapro.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.vapro.backend.model.Juego;

@Repository
public interface JuegoRepository extends JpaRepository<Juego, Long>{
       // Se conecta directamente a la BD y genera la consultas pertinentes
}
