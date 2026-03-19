package com.example.bus.controller;

import com.example.bus.entity.Parada;
import com.example.bus.repository.ParadaRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.StreamSupport;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
@RequestMapping("/api/paradas")
public class ParadaController {

    private final ParadaRepository paradaRepository;

    public ParadaController(ParadaRepository paradaRepository) {
        this.paradaRepository = paradaRepository;
    }

    @GetMapping
    public List<Map<String, Object>> getAllParadas() {
        return StreamSupport.stream(paradaRepository.findAll().spliterator(), false)
                .map(parada -> Map.<String, Object>of(
                        "id", parada.getId(),
                        "codigo", parada.getCodigo(),
                        "nombre", parada.getNombre(),
                        "tiempo_espera", parada.getTiempoEspera()))
                .toList();
    }

    @PostMapping
    public ResponseEntity<?> createParada(@RequestBody Map<String, String> body) {
        String codigo = body.get("codigo");
        String nombre = body.get("nombre");
        String tiempoEspera = body.get("tiempo_espera");

        if (codigo == null || codigo.isBlank() || nombre == null || nombre.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Los campos 'codigo' y 'nombre' son obligatorios"));
        }

        Optional<Parada> existing = paradaRepository.findByCodigo(codigo.trim());
        if (existing.isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Ya existe una parada con ese codigo"));
        }

        Parada saved = paradaRepository.save(new Parada(codigo.trim(), nombre.trim(), tiempoEspera));
        return ResponseEntity.ok(Map.of(
                "id", saved.getId(),
                "codigo", saved.getCodigo(),
                "nombre", saved.getNombre(),
                "tiempo_espera", saved.getTiempoEspera()));
    }
}