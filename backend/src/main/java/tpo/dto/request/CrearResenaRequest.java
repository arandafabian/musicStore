package tpo.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record CrearResenaRequest(
        @NotNull Long idProducto,
        @NotNull @Min(1) @Max(5) Integer calificacion,
        String comentario
) { }
