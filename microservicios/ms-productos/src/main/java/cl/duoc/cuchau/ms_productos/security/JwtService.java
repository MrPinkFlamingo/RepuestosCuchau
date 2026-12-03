package cl.duoc.cuchau.ms_productos.security;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.List;
import java.util.function.Function;
@Service 
public class JwtService {
    @Value("${jwt.secret}")
    private String secretKey;
    @Value("${jwt.expiration}")
    private long jwtExpiration;
    //Generar token firmado con hmac-sha256
    public String generarToken(UserDetails userDetails){
        List<String> roles=userDetails.getAuthorities().stream()
        .map(GrantedAuthority::getAuthority)
        .toList();
        return Jwts.builder()
        .subject(userDetails.getUsername())
        //Guardamos en el correo en el sub
        .claim("roles", roles)
        //guardamos la lista de roles en el payload
        .issuedAt(new Date(System.currentTimeMillis()))
        //fecha de emision
        .expiration(new Date(System.currentTimeMillis()+jwtExpiration))//fecha expiracion
        .signWith(getSigningKey())//frima digital criptografica
        .compact();//lo compacta en el string "header.payload.signature"
    }
    //Extraer correo
    public String extraerCorreo(String token){
        return extraerClaim(token,Claims::getSubject);

    }
    //validar si el token pertenece al usuario y no ha vencido
    public boolean esTokenValido(String token,UserDetails userDetails){
        final String correo=extraerCorreo(token);
        return correo.equals(userDetails.getUsername())&&
        !estaExpirado(token);
    }
    private boolean estaExpirado(String token){
        return extraerClaim(token,Claims::getExpiration).before(
            new Date()
        );
    }
    //leer claim del token verificando la firma
    private <T> T extraerClaim(String token, Function<Claims,T> claimsResolver){
        final Claims claims= Jwts.parser()
        .verifyWith(getSigningKey())
        .build()
        .parseSignedClaims(token)
        .getPayload();
        return claimsResolver.apply(claims);
    }
    //convertir el string secreto en una clave criptografica
    private SecretKey getSigningKey(){
        return 
        Keys.hmacShaKeyFor(secretKey.getBytes(StandardCharsets.UTF_8));
    }
    
}
