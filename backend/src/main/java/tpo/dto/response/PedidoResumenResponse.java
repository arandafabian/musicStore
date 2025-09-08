package tpo.dto.response;

import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Builder
public record PedidoResumenResponse(
    Long id,
    LocalDateTime fecha,
    BigDecimal total,
    String estado,
    Integer cantidadItems
) {}
