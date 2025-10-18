package tpo.dto.request;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ActualizarProductoRequest(
        String nombre,
        String descripcion,
        @DecimalMin(value = "0.00") BigDecimal precio,
        @Min(0) Integer stock,
        Long categoriaId,
        Long marcaId,
        byte[] imagen
) {}
