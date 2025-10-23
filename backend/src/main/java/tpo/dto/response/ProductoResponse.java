package tpo.dto.response;

import java.math.BigDecimal;

// Este DTO reemplaza a InstrumentoResponse
public record ProductoResponse(
        Long id,
        String nombre,
        String descripcion,
        BigDecimal precio,
        Integer stock,
        Long categoriaId,
        String categoriaNombre,
        Long marcaId,
        String marcaNombre,
        String imagenBase64,
        // opcional:
        BigDecimal precioFinal,       // precio con descuento aplicado
        String descuentoNombre        // nombre del descuento aplicado (o null)
) {}
