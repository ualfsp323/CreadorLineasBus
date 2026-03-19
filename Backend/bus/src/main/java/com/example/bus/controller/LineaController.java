package com.example.bus.controller;

import com.example.bus.entity.Linea;
import com.example.bus.entity.Parada;
import com.example.bus.repository.LineaRepository;
import com.example.bus.repository.ParadaRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.StreamSupport;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
@RequestMapping("/api/lineas")
public class LineaController {

    private final LineaRepository lineaRepository;
    private final ParadaRepository paradaRepository;

    public LineaController(LineaRepository lineaRepository, ParadaRepository paradaRepository) {
        this.lineaRepository = lineaRepository;
        this.paradaRepository = paradaRepository;
    }

    @GetMapping
    public List<Map<String, Object>> getLineas() {
        return StreamSupport.stream(lineaRepository.findAll().spliterator(), false)
                .map(linea -> Map.<String, Object>of(
                        "id", linea.getId(),
                        "numero", linea.getNumero(),
                        "nombre", linea.getNombre()))
                .toList();
    }

    @GetMapping("/{lineaId}")
    public ResponseEntity<?> getLinea(@PathVariable Long lineaId) {
        Optional<Linea> lineaOpt = lineaRepository.findById(lineaId);
        if (lineaOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(mapLinea(lineaOpt.get()));
    }

    @PostMapping
    public ResponseEntity<?> createLinea(@RequestBody Map<String, String> body) {
        String numero = body.get("numero");
        String nombre = body.get("nombre");

        if (numero == null || numero.isBlank() || nombre == null || nombre.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Los campos 'numero' y 'nombre' son obligatorios"));
        }

        if (lineaRepository.findByNumero(numero).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Ya existe una linea con ese numero"));
        }

        Linea saved = lineaRepository.save(new Linea(numero.trim(), nombre.trim()));

        return ResponseEntity
                .created(ServletUriComponentsBuilder.fromCurrentRequest()
                        .path("/{id}")
                        .buildAndExpand(saved.getId())
                        .toUri())
                .body(Map.of(
                        "id", saved.getId(),
                        "numero", saved.getNumero(),
                        "nombre", saved.getNombre(),
                        "paradas", List.of()));
    }

    @PostMapping("/{lineaId}/paradas")
    public ResponseEntity<?> addParada(@PathVariable Long lineaId, @RequestBody Map<String, Long> body) {
        Long paradaId = body.get("paradaId");
        if (paradaId == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Falta el campo 'paradaId'"));
        }

        Optional<Linea> lineaOpt = lineaRepository.findById(lineaId);
        if (lineaOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Optional<Parada> paradaOpt = paradaRepository.findById(paradaId);
        if (paradaOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Linea linea = lineaOpt.get();
        Parada parada = paradaOpt.get();

        if (!linea.getParadas().contains(parada)) {
            linea.getParadas().add(parada);
            lineaRepository.save(linea);
        }

        return ResponseEntity.ok(mapLinea(linea));
    }

    @GetMapping("/{lineaId}/paradas")
    public ResponseEntity<?> getParadas(@PathVariable Long lineaId) {
        Optional<Linea> lineaOpt = lineaRepository.findById(lineaId);
        if (lineaOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Linea linea = lineaOpt.get();
        List<Map<String, Object>> paradasInfo = linea.getParadas().stream()
                .map(p -> Map.<String, Object>of(
                        "id", p.getId(),
                        "codigo", p.getCodigo(),
                        "nombre", p.getNombre(),
                        "tiempo_espera", p.getTiempoEspera()))
                .toList();

        return ResponseEntity.ok(Map.of(
                "lineaId", linea.getId(),
                "numero", linea.getNumero(),
                "paradas", paradasInfo));
    }

    private Map<String, Object> mapLinea(Linea linea) {
        List<Map<String, Object>> paradasInfo = linea.getParadas().stream()
                .map(p -> Map.<String, Object>of(
                        "id", p.getId(),
                        "codigo", p.getCodigo(),
                        "nombre", p.getNombre(),
                        "tiempo_espera", p.getTiempoEspera()))
                .toList();

        return Map.of(
                "id", linea.getId(),
                "numero", linea.getNumero(),
                "nombre", linea.getNombre(),
                "paradas", paradasInfo);
    }
}
