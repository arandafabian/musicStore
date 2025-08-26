package tpo.dto.response;

import java.math.BigDecimal;

public record InstrumentoResponse(
        Long id,
        String nombre,
        String descripcion,
        BigDecimal precio,
        Integer stock,
        Long categoriaId,
        String categoriaNombre,
        Long marcaId,
        String marcaNombre
) {}
