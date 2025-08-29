package tpo.handler;

import java.time.LocalDateTime;

/**
 * DTO estándar para devolver respuestas de error estructuradas desde la API.
 * Debe tener los tres campos: statusCode, message y timestamp.
 */
public record ErrorResponse(
        int statusCode,
        String message,
        LocalDateTime timestamp
) {}
