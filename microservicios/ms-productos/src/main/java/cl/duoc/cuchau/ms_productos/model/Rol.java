package cl.duoc.cuchau.ms_productos.model;

import jakarta.persistence.Table;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

//importamos jakarta
//Le dice a Hibernate: "Esta clase representa una tabla en PostgreSQL".
@Entity 
//define el nombre exacto de postgresql
@Table(name="roles")
//Creamos la clase
public class Rol {
    //Creamos la id
    //marca el campo como primary key
    @Id
    //Le ordena a la base de datos autoincrementar el ID
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    //Los roles seguardan con prefijo ROLE_
    @Column(nullable = false, unique=true)
    private String nombre;
    //Constructor vacio para que hibernate lo pueda leer de la bd
    public Rol(){

    }
    //Constructor con los parametros
    public Rol(String nombre){
        this.nombre=nombre;
    }
    //3. getter y setters
    public Long getId(){
        return id;
    }
    public void setId(Long id){
        this.id=id;
    }
    public String getNombre(){
        return nombre;
    }
    public void setNombre(String nombre){
        this.nombre=nombre;
    }
}
