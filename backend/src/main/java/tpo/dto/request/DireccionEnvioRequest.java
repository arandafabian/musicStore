package tpo.dto.request;

import jakarta.validation.constraints.NotBlank;

public record DireccionEnvioRequest(
        @NotBlank String calle,
        @NotBlank String numero,
        @NotBlank String ciudad,
        @NotBlank String cp
) {}
