package tpo.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DescuentoResponse(
        Long id,
        String nombre,
        BigDecimal porcentaje,
        LocalDateTime fechaInicio,
        LocalDateTime fechaFin,
        boolean esGlobal,

        // Campos opcionales de alcance
        Long idProducto,
        String nombreProducto,
        Long idCategoria,
        String nombreCategoria
) { }
