package cl.duoc.cuchau.ms_productos.Controller;

import cl.duoc.cuchau.ms_productos.dto.AuthResponse;
import cl.duoc.cuchau.ms_productos.dto.LoginRequest;
import cl.duoc.cuchau.ms_productos.dto.RegisterRequest;
import cl.duoc.cuchau.ms_productos.Service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autenticación", description = "Registro e inicio de sesión con JWT")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // Endpoint 1: POST /api/auth/register
    @PostMapping("/register")
    @Operation(summary = "Registrar nuevo cliente", description = "Crea un usuario con rol ROLE_CLIENTE y devuelve su JWT.")
    public ResponseEntity<AuthResponse> registrar(@RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.registrar(request));
    }

    // Endpoint 2: POST /api/auth/login
    @PostMapping("/login")
    @Operation(summary = "Iniciar sesión", description = "Valida credenciales y devuelve un token JWT.")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }
}