package tpo.dto.request;

import jakarta.validation.constraints.*;

public record RegistroRequest(
        @NotBlank @Email String email,
        @NotBlank String nombre,
        @NotBlank String apellido,
        String direccion,
        @NotBlank @Size(min = 6, max = 100) String contrasena
) {}
