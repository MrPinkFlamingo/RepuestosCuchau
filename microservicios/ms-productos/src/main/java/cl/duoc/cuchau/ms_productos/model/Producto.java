package cl.duoc.cuchau.ms_productos.model;
import jakarta.persistence.*;

@Entity 
@Table (name="productos")
public class Producto {
    @Id
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @Column(nullable=false,unique=true,length = 50)
    private String codigo;
    @Column(nullable=false,length=150)
    private String nombre;
    @Column(length=500)
    private String descripcion;
    @Column(nullable=false)
    private Integer precio;
    @Column(nullable = false)
    private Integer stock;
    @Column(length=100)
    private String categoria;
    @Column (length = 50)
    private String marca ;
    @Column(length = 300)
    private String imagenUrl;
    @Column(nullable = false,length=20)
    private String estado="Disponible";
    //CONSTRUCTORIES
    public Producto(){

    }
    //CONSTRUCTORES 
    public Producto(Long id,
        String codigo,
        String nombre,
        String descripcion,
        Integer precio,
        Integer stock,
        String categoria,
        String marca,
        String imagenUrl,
        String estado
        ){
            this.id=id;
            this.codigo=codigo;
            this.nombre=nombre;
            this.descripcion=descripcion;
            this.precio=precio;
            this.stock=stock;
            this.categoria=categoria;
            this.marca=marca;
            this.imagenUrl=imagenUrl;
            this.estado=(estado != null && !estado.isBlank()) ? estado : "Disponible";
            

        }
        //getters y setter
        public Long getId(){return id;}
        public void setId(Long id){
            this.id=id;
        }
        public String getCodigo(){
            return codigo;
        }
        public void setCodigo(String codigo){this.codigo=codigo;}

        public String getNombre(){return nombre;}
        public void setNombre(String nombre){
            this.nombre=nombre;
        }
        public String getDescripcion(){
            return descripcion;
        }
        public void setDescripcion(String descripcion){
            this.descripcion=descripcion;

        }
        public Integer getPrecio(){
            return precio;
        }
        public void setPrecio(Integer precio){
            this.precio=precio;
        }
        public Integer getStock(){
            return stock;
        }
        public void setStock(Integer stock){
            this.stock=stock;
        }
        public String getCategoria(){
            return categoria;
        }
        public void setCategoria(String categoria){
            this.categoria=categoria;
        }

        public String getMarca(){
            return marca;
        }
        public void setMarca(String marca){
            this.marca=marca;
        }
        public String getImagenUrl(){
            return imagenUrl;
        }
        public void setImagenUrl(String imagenUrl){
            this.imagenUrl=imagenUrl;
        }
        public String getEstado(){
            return estado;
        }
        public void setEstado(String estado){
            this.estado=estado;
        }
}
