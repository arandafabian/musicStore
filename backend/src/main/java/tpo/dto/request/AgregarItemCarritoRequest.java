package tpo.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record AgregarItemCarritoRequest(
    @JsonProperty("id_producto")
    @NotNull Long idProducto,
    
    @Min(1)
    @NotNull Integer cantidad
) {}
