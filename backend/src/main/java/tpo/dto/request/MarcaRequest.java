package tpo.dto.request;

import jakarta.validation.constraints.NotBlank;

public record MarcaRequest(
        @NotBlank String nombre
) { }
