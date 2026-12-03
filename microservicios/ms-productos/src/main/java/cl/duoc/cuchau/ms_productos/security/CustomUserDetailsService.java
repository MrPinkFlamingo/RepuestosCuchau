package cl.duoc.cuchau.ms_productos.security;
import cl.duoc.cuchau.ms_productos.model.Usuario;
import cl.duoc.cuchau.ms_productos.Repository.UsuarioRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;
@Service 
public class CustomUserDetailsService implements UserDetailsService{
    private final UsuarioRepository usuarioRepository;
    public CustomUserDetailsService(
        UsuarioRepository usuarioRepository
    ){
        this.usuarioRepository=usuarioRepository;

    }
    @Override
    public UserDetails loadUserByUsername(String correo)
    throws UsernameNotFoundException{
        Usuario usuario=usuarioRepository.findByCorreo(correo)
        .orElseThrow(()-> new UsernameNotFoundException("Usuario no encontrado por corre"+ correo));
        List<SimpleGrantedAuthority> authorities=
        usuario.getRoles().stream()
        .map(rol -> new SimpleGrantedAuthority(rol.getNombre()))
        .toList();
    
    return new User(usuario.getCorreo(),usuario.getPassword(),authorities);
    }
    
}
