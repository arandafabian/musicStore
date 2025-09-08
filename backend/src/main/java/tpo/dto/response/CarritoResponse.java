package tpo.dto.response;

import lombok.Builder;

import java.math.BigDecimal;
import java.util.List;

@Builder
public record CarritoResponse(
    Long id,
    List<ItemCarritoResponse> items,
    BigDecimal total,
    Integer totalItems
) {}
