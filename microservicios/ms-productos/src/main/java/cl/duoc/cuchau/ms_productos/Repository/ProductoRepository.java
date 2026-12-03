package cl.duoc.cuchau.ms_productos.Repository;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import cl.duoc.cuchau.ms_productos.model.Producto;

@Repository
public interface ProductoRepository extends JpaRepository<Producto, Long> {
        // Buscar producto por su código único
    Optional<Producto> findByCodigo(String codigo);

    // Verificar si ya existe un producto con ese código
    boolean existsByCodigo(String codigo);

    // Buscar productos por nombre (búsqueda parcial, ignora mayúsculas)
    List<Producto> findByNombreContainingIgnoreCase(String nombre);

    // Buscar productos por categoría
    List<Producto> findByCategoria(String categoria);

    // Buscar productos por marca
    List<Producto> findByMarca(String marca);
    
}
