package tpo.dto.request;

import jakarta.validation.constraints.NotBlank;

public record MetodoPagoRequest(
        @jakarta.validation.constraints.NotNull
        String tipo,

        String proveedor,

        String titular,
        String dni,
        String numero,
        String vencimiento,
        String cvv
) {}
