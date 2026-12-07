package com.vapro.backend.service;

import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;

import com.vapro.backend.dto.BoletaResponse;
import com.vapro.backend.model.Boleta;
import com.vapro.backend.model.Usuario;
import com.vapro.backend.repository.BoletaRepository;
import com.vapro.backend.repository.UsuarioRepository;

@Service
public class BoletaService {

    private final BoletaRepository boletaRepository;
    private final UsuarioRepository usuarioRepository;

    public BoletaService(BoletaRepository boletaRepository, UsuarioRepository usuarioRepository) {
        this.boletaRepository = boletaRepository;
        this.usuarioRepository = usuarioRepository;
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

    public List<BoletaResponse> obtenerPorCorreoUsuario(String correo) {
        Usuario usuario = usuarioRepository.findByCorreoIgnoreCase(correo)
                .orElseThrow(() -> new NoSuchElementException("Usuario no encontrado."));
        return boletaRepository.findByUsuarioOrderByFechaDesc(usuario).stream()
                .map(BoletaResponse::fromEntity)
                .toList();
    }
}
