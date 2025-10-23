package tpo.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotNull;

public record CrearPedidoRequest(
        @JsonProperty("idDireccionEnvio")
        @NotNull Long idDireccionEnvio,

        @JsonProperty("idMetodoPago")
        @NotNull Long idMetodoPago
) {}
