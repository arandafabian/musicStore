package tpo.dto.request;

import jakarta.validation.constraints.NotBlank;

public record CambiarRolRequest(
    @NotBlank String nuevoRol
) {}