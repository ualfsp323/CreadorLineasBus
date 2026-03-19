package com.example.bus.controller;

import com.example.bus.entity.Parada;
import com.example.bus.repository.ParadaRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/import")
public class ImportController {

    private final ParadaRepository paradaRepository;
    private final ObjectMapper objectMapper;

    public ImportController(ParadaRepository paradaRepository, ObjectMapper objectMapper) {
        this.paradaRepository = paradaRepository;
        this.objectMapper = objectMapper;
    }

    // POST /api/import/paradas
    // Importa los datos desde el archivo local tiempos_de_espera.json
    @PostMapping("/paradas")
    public ResponseEntity<Map<String, Object>> importParadasFromFile() throws IOException {
        Path jsonPath = Path.of("tiempos_de_espera.json");
        if (!Files.exists(jsonPath)) {
            return ResponseEntity.badRequest().body(Map.of(
                    "error", "No se encontró el archivo tiempos_de_espera.json en la raíz del proyecto"
            ));
        }

        JsonNode root = objectMapper.readTree(Files.newBufferedReader(jsonPath));
        JsonNode paradas = root.get("paradas");

        if (paradas == null || !paradas.isArray()) {
            return ResponseEntity.badRequest().body(Map.of(
                    "error", "Formato inválido: falta el array 'paradas'"
            ));
        }

        int created = 0;
        int updated = 0;
        int skipped = 0;

        for (JsonNode item : paradas) {
            String codigo = text(item, "id");
            String nombre = text(item, "nombre");
            String tiempo = text(item, "tiempo_espera");

            if (isBlank(codigo) || isBlank(nombre)) {
                skipped++;
                continue;
            }

            Optional<Parada> existing = paradaRepository.findByCodigo(codigo);
            if (existing.isPresent()) {
                Parada parada = existing.get();
                parada.setNombre(nombre);
                parada.setTiempoEspera(tiempo);
                paradaRepository.save(parada);
                updated++;
            } else {
                paradaRepository.save(new Parada(codigo, nombre, tiempo));
                created++;
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("created", created);
        result.put("updated", updated);
        result.put("skipped", skipped);
        result.put("totalReceived", paradas.size());

        return ResponseEntity.ok(result);
    }

    private static String text(JsonNode node, String field) {
        JsonNode value = node.get(field);
        return value == null || value.isNull() ? null : value.asText();
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
