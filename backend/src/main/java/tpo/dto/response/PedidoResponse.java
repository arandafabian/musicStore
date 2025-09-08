package tpo.dto.response;

import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Builder
public record PedidoResponse(
    Long id,
    LocalDateTime fecha,
    BigDecimal total,
    String estado,
    DireccionEnvioResponse direccionEnvio,
    MetodoPagoResponse metodoPago,
    List<DetallePedidoResponse> detalles
) {}
