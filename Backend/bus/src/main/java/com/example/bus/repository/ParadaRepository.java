package com.example.bus.repository;

import com.example.bus.entity.Parada;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.rest.core.annotation.RepositoryRestResource;

import java.util.List;
import java.util.Optional;

@RepositoryRestResource
public interface ParadaRepository extends CrudRepository<Parada, Long> {

    Optional<Parada> findByCodigo(String codigo);

    List<Parada> findByNombreContainingIgnoreCase(String nombre);
}
