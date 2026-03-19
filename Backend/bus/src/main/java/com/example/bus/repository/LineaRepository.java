package com.example.bus.repository;

import com.example.bus.entity.Linea;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.rest.core.annotation.RepositoryRestResource;

import java.util.Optional;

@RepositoryRestResource
public interface LineaRepository extends CrudRepository<Linea, Long> {

    Optional<Linea> findByNumero(String numero);
}
