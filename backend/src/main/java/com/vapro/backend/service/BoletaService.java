package com.vapro.backend.service;

import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;

import com.vapro.backend.dto.BoletaResponse;
import com.vapro.backend.model.Boleta;
import com.vapro.backend.repository.BoletaRepository;

@Service
public class BoletaService {

    private final BoletaRepository boletaRepository;

    public BoletaService(BoletaRepository boletaRepository) {
        this.boletaRepository = boletaRepository;
    }

    public List<BoletaResponse> obtenerTodas() {
        return boletaRepository.findAllByOrderByFechaDesc().stream()
                .map(BoletaResponse::fromEntity)
                .toList();
    }

    public BoletaResponse obtenerPorId(Long id) {
        Boleta boleta = boletaRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Boleta no encontrada con id: " + id));
        return BoletaResponse.fromEntity(boleta);
    }
}
