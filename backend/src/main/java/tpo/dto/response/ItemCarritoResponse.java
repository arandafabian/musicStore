package tpo.dto.response;

import lombok.Builder;

import java.math.BigDecimal;

@Builder
public record ItemCarritoResponse(
    Long idProducto,
    String nombreProducto,
    BigDecimal precio,
    Integer cantidad,
    BigDecimal subtotal
) {}
