package cl.duoc.cuchau.ms_productos.config;

import cl.duoc.cuchau.ms_productos.model.Rol;
import cl.duoc.cuchau.ms_productos.Repository.RolRepository;
import cl.duoc.cuchau.ms_productos.model.Usuario;
import cl.duoc.cuchau.ms_productos.Repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component 
public class DataInitializer implements CommandLineRunner {

    private final RolRepository rolRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    // Constructor completo con inyección de dependencias
    public DataInitializer(
            RolRepository rolRepository,
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.rolRepository = rolRepository;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // 1. Sembrado de roles obligatorios
        crearRolSiNoExiste("ROLE_CLIENTE");
        Rol rolAdmin = crearRolSiNoExiste("ROLE_ADMIN");

        // 2. Sembrado del usuario Administrador inicial en PostgreSQL
        if (!usuarioRepository.existsByCorreo("admin@cuchau.cl")) {
            Usuario admin = new Usuario(
                    "Administrador",
                    "admin@cuchau.cl",
                    "11111111-1",
                    passwordEncoder.encode("admin123") // Clave encriptada con BCrypt
            );
            admin.getRoles().add(rolAdmin);
            usuarioRepository.save(admin);
        }
    }

    private Rol crearRolSiNoExiste(String nombre) {
        return rolRepository.findByNombre(nombre)
                .orElseGet(() -> rolRepository.save(new Rol(nombre)));
    }
}