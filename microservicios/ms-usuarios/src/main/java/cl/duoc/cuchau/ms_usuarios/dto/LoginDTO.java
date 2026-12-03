package cl.duoc.cuchau.ms_usuarios.dto;

public class LoginDTO {

    private String correo;
    private String contrasena;

    public LoginDTO() {
    }

    public LoginDTO(String correo, String contrasena) {
        this.correo = correo;
        this.contrasena = contrasena;
    }

    public String getCorreo() {
        return correo;
    }

    public void setCorreo(String correo) {
        this.correo = correo;
    }

    public String getContrasena() {
        return contrasena;
    }

    public void setContrasena(String contrasena) {
        this.contrasena = contrasena;
    }

    // Compatibilidad con React (acepta password o contrasena)
    public void setPassword(String password) {
        if (password != null && !password.isBlank()) {
            this.contrasena = password;
        }
    }

    public String getPassword() {
        return this.contrasena;
    }
}
