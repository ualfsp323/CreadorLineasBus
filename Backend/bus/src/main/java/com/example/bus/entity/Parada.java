package com.example.bus.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "paradas")
public class Parada {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    @NotBlank(message = "El código de parada es obligatorio")
    @Column(unique = true)
    private String codigo;

    @NotBlank(message = "El nombre de la parada es obligatorio")
    private String nombre;

    private String tiempoEspera;

    @ManyToMany(mappedBy = "paradas")
    private List<Linea> lineas = new ArrayList<>();

    public Parada() {}

    public Parada(String codigo, String nombre, String tiempoEspera) {
        this.codigo = codigo;
        this.nombre = nombre;
        this.tiempoEspera = tiempoEspera;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getTiempoEspera() { return tiempoEspera; }
    public void setTiempoEspera(String tiempoEspera) { this.tiempoEspera = tiempoEspera; }

    public List<Linea> getLineas() { return lineas; }
    public void setLineas(List<Linea> lineas) { this.lineas = lineas; }

    @Override
    public String toString() {
        return "Parada [id=" + id + ", codigo=" + codigo + ", nombre=" + nombre + "]";
    }
}
