package cl.duoc.cuchau.ms_productos.dto;

public record LoginRequest(
        String correo,
        String password
) {}