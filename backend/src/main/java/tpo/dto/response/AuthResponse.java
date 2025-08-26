package tpo.dto.response;

public record AuthResponse(
        Long usuarioId,
        String email,
        String token
) {}
