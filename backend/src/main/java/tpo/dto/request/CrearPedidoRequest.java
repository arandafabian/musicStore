package tpo.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotNull;

public record CrearPedidoRequest(
    @JsonProperty("id_direccion_envio")
    @NotNull Long idDireccionEnvio,
    
    @JsonProperty("id_metodo_pago") 
    @NotNull Long idMetodoPago
) {}
