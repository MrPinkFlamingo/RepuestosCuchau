package cl.duoc.cuchau.ms_productos.Service;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import cl.duoc.cuchau.ms_productos.model.Producto;
import cl.duoc.cuchau.ms_productos.dto.ProductoDTO;
import cl.duoc.cuchau.ms_productos.Repository.ProductoRepository;

@Service
public class ProductoService {
    @Autowired
    private ProductoRepository productoRepository;
    public List<Producto> obtenerTodos() {
        return productoRepository.findAll();

    }
    public Producto obtenerPorId(Long id) {
        return productoRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Producto no encontrado con id: " + id));
    }
      // 3. Buscar productos por nombre
    public List<Producto> buscarPorNombre(String nombre) {
        return productoRepository.findByNombreContainingIgnoreCase(nombre);
    }
     // 4. Crear un producto nuevo
    public Producto crear(ProductoDTO dto) {
        // Validaciones
        if (dto == null)
            throw new IllegalArgumentException("Los datos del producto no pueden ser nulos");

        if (dto.getCodigo() == null || dto.getCodigo().trim().isEmpty())
            throw new IllegalArgumentException("El código del producto es obligatorio");

        if (dto.getNombre() == null || dto.getNombre().trim().isEmpty())
            throw new IllegalArgumentException("El nombre del producto es obligatorio");

        if (dto.getPrecio() == null || dto.getPrecio() <= 0)
            throw new IllegalArgumentException("El precio debe ser mayor a 0");

        if (dto.getStock() == null || dto.getStock() < 0)
            throw new IllegalArgumentException("El stock no puede ser negativo");

        // Verificar que no exista un producto con el mismo código
        if (productoRepository.existsByCodigo(dto.getCodigo().trim()))
            throw new IllegalArgumentException("Ya existe un producto con el código: " + dto.getCodigo());
        // Convertir DTO a Entidad
        Producto producto = new Producto();
        producto.setCodigo(dto.getCodigo().trim());
        producto.setNombre(dto.getNombre().trim());
        producto.setDescripcion(dto.getDescripcion());
        producto.setPrecio(dto.getPrecio());
        producto.setStock(dto.getStock());
        producto.setCategoria(dto.getCategoria());
        producto.setMarca(dto.getMarca());
        producto.setImagenUrl(dto.getImagenUrl());
        producto.setEstado("Disponible");

        return productoRepository.save(producto);}
        // 5. Actualizar un producto existente
    public Producto actualizar(Long id, ProductoDTO dto) {
        Producto producto = obtenerPorId(id); // Si no existe, lanza excepción

        if (dto.getCodigo() != null && !dto.getCodigo().trim().isEmpty())
            producto.setCodigo(dto.getCodigo().trim());

        if (dto.getNombre() != null && !dto.getNombre().trim().isEmpty())
            producto.setNombre(dto.getNombre().trim());

        if (dto.getDescripcion() != null)
            producto.setDescripcion(dto.getDescripcion());

        if (dto.getPrecio() != null && dto.getPrecio() > 0)
            producto.setPrecio(dto.getPrecio());

        if (dto.getStock() != null && dto.getStock() >= 0) {
            producto.setStock(dto.getStock());
            producto.setEstado(dto.getStock() == 0 ? "Agotado" : "Disponible");
        }

        if (dto.getCategoria() != null)
            producto.setCategoria(dto.getCategoria());

        if (dto.getMarca() != null)
            producto.setMarca(dto.getMarca());

        if (dto.getImagenUrl() != null)
            producto.setImagenUrl(dto.getImagenUrl());

        return productoRepository.save(producto);
    }

    // 6. Descontar stock al realizar una compra
    public Producto descontarStock(Long id, Integer cantidad) {
        if (cantidad == null || cantidad <= 0)
            throw new IllegalArgumentException("La cantidad a descontar debe ser mayor a 0");

        Producto producto = obtenerPorId(id);
        int stockActual = producto.getStock() != null ? producto.getStock() : 0;

        if (stockActual < cantidad)
            throw new IllegalArgumentException("Stock insuficiente para " + producto.getNombre() + " (disponible: " + stockActual + ")");

        int nuevoStock = stockActual - cantidad;
        producto.setStock(nuevoStock);
        producto.setEstado(nuevoStock == 0 ? "Agotado" : "Disponible");
        return productoRepository.save(producto);
    }

    public void eliminar(Long id) {
        if (!productoRepository.existsById(id))
            throw new RuntimeException("Producto no encontrado con id: " + id);
        productoRepository.deleteById(id);
    }
}
