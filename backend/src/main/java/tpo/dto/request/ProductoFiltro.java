package tpo.dto.request;

import java.math.BigDecimal;

public record ProductoFiltro(
        String q,
        Long categoria,
        Long marca,
        BigDecimal min,
        BigDecimal max
) {}
