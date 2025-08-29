package tpo.dto.request;

import jakarta.validation.constraints.*;

public record RegistroRequest(
        @NotBlank @Email String email,
        @NotBlank String nombre,
        @NotBlank String apellido,
        // El campo 'direccion' se elimina, se gestionará en el perfil del usuario.
        @NotBlank @Size(min = 6, max = 100) String contrasena
) {}
