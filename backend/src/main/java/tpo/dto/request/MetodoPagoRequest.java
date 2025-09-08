package tpo.dto.request;

import jakarta.validation.constraints.NotBlank;

public record MetodoPagoRequest(
    @NotBlank String tipo,
    @NotBlank String proveedor
) {}
