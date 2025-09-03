package tpo.dto.response;

import java.time.LocalDateTime;

public record ResenaResponse(
        Long id,
        int calificacion,
        String comentario,
        LocalDateTime fecha,
        String nombreUsuario // Solo mostramos el nombre del usuario, no el objeto completo
) {}
