package tpo.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DescuentoResponse(
        Long id,
        String nombre,
        // datos de cálculo/condición
        boolean activo,
        LocalDateTime fechaInicio,
        LocalDateTime fechaFin,
        BigDecimal minCompra,
        String tipo,           // PERCENT o FIXED (como String para simplificar)
        BigDecimal valor,      // % o monto, según el tipo

        // alcance
        boolean esGlobal,
        Long idProducto,
        String nombreProducto,
        Long idCategoria,
        String nombreCategoria
) { }
