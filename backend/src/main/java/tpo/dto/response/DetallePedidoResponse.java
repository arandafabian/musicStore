package tpo.dto.response;

import lombok.Builder;

import java.math.BigDecimal;

@Builder
public record DetallePedidoResponse(
    Long idProducto,
    String nombreProducto,
    Integer cantidad,
    BigDecimal precioUnitario,
    BigDecimal subtotal
) {}
