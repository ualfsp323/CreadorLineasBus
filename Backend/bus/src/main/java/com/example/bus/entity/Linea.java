package com.example.bus.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "lineas")
public class Linea {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    @NotBlank(message = "El número de línea es obligatorio")
    @Column(unique = true)
    private String numero;

    @NotBlank(message = "El nombre de la línea es obligatorio")
    private String nombre;

    @ManyToMany(cascade = { CascadeType.MERGE })
    @JoinTable(name = "linea_parada", joinColumns = @JoinColumn(name = "linea_id"), inverseJoinColumns = @JoinColumn(name = "parada_id"))
    private List<Parada> paradas = new ArrayList<>();

    public Linea() {
    }

    public Linea(String numero, String nombre) {
        this.numero = numero;
        this.nombre = nombre;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNumero() {
        return numero;
    }

    public void setNumero(String numero) {
        this.numero = numero;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public List<Parada> getParadas() {
        return paradas;
    }

    public void setParadas(List<Parada> paradas) {
        this.paradas = paradas;
    }

    @Override
    public String toString() {
        return "Linea [id=" + id + ", numero=" + numero + ", nombre=" + nombre + "]";
    }
}
