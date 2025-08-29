package tpo.dto.request;

import jakarta.validation.constraints.Email;

public record ActualizarPerfilRequest(
        String nombre,
        String apellido,

        @Email // Esta validación solo se aplica si el campo email no es nulo.
        String email
) {}
