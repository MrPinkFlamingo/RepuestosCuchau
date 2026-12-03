package cl.duoc.cuchau.ms_productos.security;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
@Component 
public class JwtAuthenticationFilter extends OncePerRequestFilter{
    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;
    public JwtAuthenticationFilter(JwtService jwtService,
        CustomUserDetailsService userDetailsService
    ){this.jwtService=jwtService;
        this.userDetailsService=userDetailsService;
    }
    @Override 
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException{
        //eXTRaemos el encabezado Authorization de la peticion http
        final String authHeader=request.getHeader("Authorization");
        //si no viene el encabezado o no empieza con bearer,dejamos pasar la peticion
        //(Security config decidira mas adelante si esa ruta era publica o requeria login)
        if (authHeader ==null || !authHeader.startsWith("Bearer ")){
            filterChain.doFilter(request, response);
            return;
        }
        //cortamos los primeros 7 caracteres "Bearer " para quedarnos con el token puro
        final String jwt = authHeader.substring(7);
        try{
            final String correo=jwtService.extraerCorreo(jwt);
            //si el token tiene e correo y el usuario no ha sido autenticado en esta peticion
            if (correo !=null && SecurityContextHolder.getContext().getAuthentication()==null){
                UserDetails userDetails=
                userDetailsService.loadUserByUsername(correo);
                //si la firma es legal y no vencio lo registramos como autenticado
                if (jwtService.esTokenValido(jwt,userDetails)){
                    UsernamePasswordAuthenticationToken authToken=new UsernamePasswordAuthenticationToken(userDetails,null,userDetails.getAuthorities());
                    //anotamos el usuario en el servidor para este instante
                    SecurityContextHolder.getContext().setAuthentication(authToken);

                }
            }
        }catch (Exception ignored){
            //si el toque fue adulterado o expiro no se autentica
        }
        filterChain.doFilter(request, response);
    }   
    
}
