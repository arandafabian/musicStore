package tpo.dto.request;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record CrearProductoRequest(
        @NotBlank String nombre,
        String descripcion,
        @NotNull @DecimalMin(value = "0.00") BigDecimal precio,
        @NotNull @Min(0) Integer stock,
        @NotNull Long categoriaId,
        @NotNull Long marcaId,
        byte[] imagen
) {}
