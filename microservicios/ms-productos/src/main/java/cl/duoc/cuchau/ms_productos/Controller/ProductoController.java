package cl.duoc.cuchau.ms_productos.Controller;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import cl.duoc.cuchau.ms_productos.model.Producto;
import cl.duoc.cuchau.ms_productos.dto.ProductoDTO;
import cl.duoc.cuchau.ms_productos.Service.ProductoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
@RestController
@RequestMapping("/api/productos")
@CrossOrigin(origins = "http://localhost:5173")
@Tag(name = "Productos", description = "CRUD de repuestos de Repuestos Cuchau")
public class ProductoController {
    @Autowired
    private ProductoService productoService;
    // 1. Listar todos los productos
    @GetMapping
    @Operation(summary = "Listar todos los productos",
               description = "Obtiene la lista completa de repuestos")
    @ApiResponse(responseCode = "200", description = "Listado obtenido correctamente")
    public List<Producto> listarProductos() {
        return productoService.obtenerTodos();
    }
    // 2. Obtener producto por ID
    @GetMapping("/{id}")
    @Operation(summary = "Obtener producto por ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Producto encontrado"),
        @ApiResponse(responseCode = "404", description = "Producto no encontrado")
    })
    public Producto obtenerPorId(@PathVariable Long id) {
        return productoService.obtenerPorId(id);
    }
    // 3. Buscar productos por nombre
    @GetMapping("/buscar")
    @Operation(summary = "Buscar productos por nombre")
    public List<Producto> buscarPorNombre(@RequestParam String nombre) {
        return productoService.buscarPorNombre(nombre);
    }
    // 4. Crear nuevo producto
    @PostMapping
    @Operation(summary = "Crear nuevo producto")
    @ApiResponse(responseCode = "200", description = "Producto creado exitosamente")
    public Producto crearProducto(@RequestBody ProductoDTO dto) {
        return productoService.crear(dto);
    }
    // 5. Actualizar producto
    @PutMapping("/{id}")
    @Operation(summary = "Actualizar producto por ID")
    public Producto actualizarProducto(@PathVariable Long id, @RequestBody ProductoDTO dto) {
        return productoService.actualizar(id, dto);
    }
    // 6. Descontar stock por compra
    @PostMapping("/{id}/descontar")
    @Operation(summary = "Descontar stock de un producto", description = "Reduce el stock al confirmar una orden de compra")
    public Producto descontarStock(@PathVariable Long id, @RequestParam Integer cantidad) {
        return productoService.descontarStock(id, cantidad);
    }
    // 7. Eliminar producto
    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar producto por ID")
    public void eliminarProducto(@PathVariable Long id) {
        productoService.eliminar(id);
    }

}
