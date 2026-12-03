package cl.duoc.cuchau.ms_productos.model;

import jakarta.persistence.*;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name="usuarios")
public class Usuario {
    //creamos la id primary key
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable=false)
    private String nombre;
    @Column(nullable = false,unique = true)
    private String correo;
    @Column(nullable = false,unique = true)
    private String rut;
    @Column(nullable = false)
    private String password;
    //relacion muchos a muchos M:N
    //un usario puede tener varios roles y un rol puede tener muchos usuarios
    //fetch=FetchType.EAGER:Spring security necesita cargar los roles inmediatamente
    //en memoria durante la autenticacion para evitar error LazyInitializationException
    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name="usuario_roles", // nombre de la tabla intermedia en postgresql
        joinColumns=@JoinColumn(name="usuario_id"), // llave foranea hacia usuario
        inverseJoinColumns=@JoinColumn(name="rol_id") // llave foranea hacia el rol
    )
    //usamos set en lugar list porque set prohibe elementos duplicados
    private Set<Rol> roles = new HashSet<>();
    //constructor vacio
    public Usuario(){

    }
    public Usuario(String nombre,String correo,String rut,String password){
        this.nombre=nombre;
        this.correo=correo;
        this.rut=rut;
        this.password=password;
    }
    // 3. Getters y Setters
    public Long getId() { 
        return id; 
    }
    public void setId(Long id) { 
        this.id = id; 
    }

    public String getNombre() { 
        return nombre; 
    }
    public void setNombre(String nombre) { 
        this.nombre = nombre; 
    }

    public String getCorreo() { 
        return correo; 
    }
    public void setCorreo(String correo) { 
        this.correo = correo; 
    }

    public String getRut() { 
        return rut; 
    }
    public void setRut(String rut) { 
        this.rut = rut; 
    }

    public String getPassword() { 
        return password; 
    }
    public void setPassword(String password) { 
        this.password = password; 
    }

    public Set<Rol> getRoles() { 
        return roles; 
    }
    public void setRoles(Set<Rol> roles) { 
        this.roles = roles; 
    }

}
