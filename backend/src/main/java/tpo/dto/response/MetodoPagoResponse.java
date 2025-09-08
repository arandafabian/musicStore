package tpo.dto.response;

import lombok.Builder;

@Builder
public record MetodoPagoResponse(
    Long id,
    String tipo,
    String proveedor
) {}
