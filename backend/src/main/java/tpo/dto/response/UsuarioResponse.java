package tpo.dto.response;

public record UsuarioResponse(
        Long id,
        String email,
        String nombre,
        String apellido
) {}