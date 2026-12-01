package com.vapro.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name="usuarios")
public class Usuario {

    //#region ATRIBUTOS
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String run;
    @Column(nullable = false)
    private String nombre;
    @Column(nullable = false)
    private String apellidos;
    @Column(nullable = false)
    private String correo;
    private String password;
    private String fechaNacimiento;
    @Column(nullable = false)
    private String rol;
    @Column(nullable = false)
    private String region;
    @Column(nullable = false)
    private String comuna;
    @Column(nullable = false)
    private String direccion;
    private String telefono;
    //#endregion

    //#region CONSTRUCTORES
    
    public Usuario() {
    }


    public Usuario(String run, String nombre, String apellidos, String correo, String password, String fechaNacimiento, String rol, String region, String comuna, String direccion, String telefono) {
        this.run = run;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.correo = correo;
        this.password = password;
        this.fechaNacimiento = fechaNacimiento;
        this.rol = rol;
        this.region = region;
        this.comuna = comuna;
        this.direccion = direccion;
        this.telefono = telefono;
    }

    //#endregion

    //#region GETTERS SETTERS

    public Long getId() {return id;}

    public void setId(Long id) {this.id = id;}

    public String getRun() {return run;}

    public void setRun(String run) {this.run = run;}

    public String getNombre() {return nombre;}

    public void setNombre(String nombre) {this.nombre = nombre;}

    public String getApellidos() {return apellidos;}

    public void setApellidos(String apellidos) {this.apellidos = apellidos;}

    public String getCorreo() {return correo;}

    public void setCorreo(String correo) {this.correo = correo;}

    public String getPassword() {return password;}

    public void setPassword(String password) {this.password = password;}

    public String getFechaNacimiento() {return fechaNacimiento;}

    public void setFechaNacimiento(String fechaNacimiento) {this.fechaNacimiento = fechaNacimiento;}

    public String getRol() {return rol;}

    public void setRol(String rol) {this.rol = rol;}

    public String getRegion() {return region;}

    public void setRegion(String region) {this.region = region;}

    public String getComuna() {return comuna;}

    public void setComuna(String comuna) {this.comuna = comuna;}

    public String getDireccion() {return direccion;}

    public void setDireccion(String direccion) {this.direccion = direccion;}

    public String getTelefono() {return telefono;}

    public void setTelefono(String telefono) {this.telefono = telefono;}

    //#endregion
    
}
