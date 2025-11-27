package tpo.dto.response;

import lombok.Builder;

@Builder
public record MetodoPagoResponse(
    Long id,
    String tipo,
    String proveedor,
    String titular,
    String dni,
    String numero,
    String vencimiento
) {}
