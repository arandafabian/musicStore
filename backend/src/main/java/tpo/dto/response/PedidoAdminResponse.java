package tpo.dto.response;

import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Builder
public record PedidoAdminResponse(
    Long id,
    LocalDateTime fecha,
    BigDecimal total,
    String estado,
    Integer cantidadItems,
    // Información del usuario
    Long usuarioId,
    String usuarioEmail,
    String usuarioNombre,
    String usuarioApellido
) {}
