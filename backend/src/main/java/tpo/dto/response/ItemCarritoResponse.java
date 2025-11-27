package tpo.dto.response;

import lombok.Builder;

import java.math.BigDecimal;

@Builder
public record ItemCarritoResponse(
    Long idProducto,
    String nombreProducto,
    BigDecimal precio,
    BigDecimal precioFinal,
    Integer cantidad,
    BigDecimal subtotal,
    String descuentoNombre
) {}
