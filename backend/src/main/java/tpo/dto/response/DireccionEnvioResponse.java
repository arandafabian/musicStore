package tpo.dto.response;

public record DireccionEnvioResponse(
        Long id,
        String calle,
        String numero,
        String ciudad,
        String cp
) {}
