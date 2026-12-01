package com.vapro.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name="items_carrito")
public class ItemCarrito {

    //#region ATRIBUTOS
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String nombre;
    @Column(nullable = false)
    private Integer precio;
    @Column(nullable = false)
    private String imagen;
    @Column(nullable = false)
    private Integer cantidad;
    //#endregion

    //#region CONSTRUCTORES
    
    public ItemCarrito() {
    }


    public ItemCarrito(String nombre, Integer precio, String imagen, Integer cantidad) {
        this.nombre = nombre;
        this.precio = precio;
        this.imagen = imagen;
        this.cantidad = cantidad;
    }

    //#endregion

    //#region GETTERS SETTERS

    public Long getId() {return id;}

    public void setId(Long id) {this.id = id;}

    public String getNombre() {return nombre;}

    public void setNombre(String nombre) {this.nombre = nombre;}

    public Integer getPrecio() {return precio;}

    public void setPrecio(Integer precio) {this.precio = precio;}

    public String getImagen() {return imagen;}

    public void setImagen(String imagen) {this.imagen = imagen;}

    public Integer getCantidad() {return cantidad;}

    public void setCantidad(Integer cantidad) {this.cantidad = cantidad;}

    //#endregion
    
}
