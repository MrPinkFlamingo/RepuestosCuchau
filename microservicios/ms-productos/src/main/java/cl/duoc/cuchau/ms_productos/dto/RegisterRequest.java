package cl.duoc.cuchau.ms_productos.dto;

public record RegisterRequest(
        String nombre,
        String correo,
        String rut,
        String password
) {}