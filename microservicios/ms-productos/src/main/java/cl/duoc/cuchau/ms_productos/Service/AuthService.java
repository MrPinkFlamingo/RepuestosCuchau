package cl.duoc.cuchau.ms_productos.Service;

import cl.duoc.cuchau.ms_productos.dto.AuthResponse;
import cl.duoc.cuchau.ms_productos.dto.LoginRequest;
import cl.duoc.cuchau.ms_productos.dto.RegisterRequest;
import cl.duoc.cuchau.ms_productos.model.Rol;
import cl.duoc.cuchau.ms_productos.model.Usuario;
import cl.duoc.cuchau.ms_productos.Repository.RolRepository;
import cl.duoc.cuchau.ms_productos.Repository.UsuarioRepository;
import cl.duoc.cuchau.ms_productos.security.CustomUserDetailsService;
import cl.duoc.cuchau.ms_productos.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;

    public AuthService(
            UsuarioRepository usuarioRepository,
            RolRepository rolRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager,
            CustomUserDetailsService userDetailsService
    ) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
    }

    // 1. REGISTRO DE NUEVOS CLIENTES
    public AuthResponse registrar(RegisterRequest request) {
        // Validamos que correo y RUT no estén repetidos
        if (usuarioRepository.existsByCorreo(request.correo())) {
            throw new IllegalArgumentException("El correo ya está registrado.");
        }
        if (usuarioRepository.existsByRut(request.rut())) {
            throw new IllegalArgumentException("El RUT ya está registrado.");
        }

        // Asignamos por defecto el rol de CLIENTE
        Rol rolCliente = rolRepository.findByNombre("ROLE_CLIENTE")
                .orElseThrow(() -> new RuntimeException("Rol ROLE_CLIENTE no encontrado en la base de datos."));

        // Creamos el usuario encriptando la contraseña con BCrypt
        Usuario usuario = new Usuario(
                request.nombre(),
                request.correo(),
                request.rut(),
                passwordEncoder.encode(request.password()) // <-- ¡ENCRIPTACIÓN AQUÍ!
        );
        usuario.getRoles().add(rolCliente);

        usuarioRepository.save(usuario);

        // Generamos el token inmediatamente para que quede autenticado
        UserDetails userDetails = userDetailsService.loadUserByUsername(usuario.getCorreo());
        String token = jwtService.generarToken(userDetails);

        return construirRespuesta(usuario, token);
    }

    // 2. INICIO DE SESIÓN (LOGIN)
    public AuthResponse login(LoginRequest request) {
        // Spring Security valida si correo y contraseña coinciden con el hash de la BD
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.correo(), request.password())
        );

        Usuario usuario = usuarioRepository.findByCorreo(request.correo())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado."));

        UserDetails userDetails = userDetailsService.loadUserByUsername(usuario.getCorreo());
        String token = jwtService.generarToken(userDetails);

        return construirRespuesta(usuario, token);
    }

    // Método auxiliar para armar el DTO de respuesta
    private AuthResponse construirRespuesta(Usuario usuario, String token) {
        List<String> roles = usuario.getRoles().stream()
                .map(Rol::getNombre)
                .toList();

        return new AuthResponse(token, usuario.getNombre(), usuario.getCorreo(), roles);
    }
}