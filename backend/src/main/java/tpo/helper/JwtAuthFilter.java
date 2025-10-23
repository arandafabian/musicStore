package tpo.helper;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import tpo.handler.ErrorResponse;
import tpo.services.interfaces.IJwtServicio;

import java.io.IOException;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {

    private final IJwtServicio jwtServicio;
    private final JpaUserDetailsHelper uds;

    // Logger para registrar errores JWT
    private static final Logger jwtLogger = LoggerFactory.getLogger(JwtAuthFilter.class);


    private final ObjectMapper objectMapper = new ObjectMapper()
            .registerModule(new JavaTimeModule())
            .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws IOException, ServletException {

        final String authHeader = request.getHeader("Authorization");
        final String jwt;
        final String userEmail;


        // Si no hay header o no empieza con "Bearer ", continuar sin autenticar con JWT
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            chain.doFilter(request, response);
            return;
        }

        jwt = authHeader.substring(7);

        try {
            userEmail = jwtServicio.extraerSubject(jwt); // Extraer email (subject) del token

            // Si tenemos email y no hay autenticación previa en el contexto de seguridad
            if (userEmail != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                // Cargar UserDetails (puede lanzar UsernameNotFoundException si no existe)
                UserDetails userDetails = this.uds.loadUserByUsername(userEmail);

                // Validar el token contra UserDetails
                if (jwtServicio.esTokenValido(jwt, userDetails.getUsername())) {
                    // Crear token de autenticación para Spring Security
                    UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                            userDetails,
                            null,
                            userDetails.getAuthorities()
                    );
                    authToken.setDetails(
                            new WebAuthenticationDetailsSource().buildDetails(request)
                    );
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                }
            }
            chain.doFilter(request, response);

        } catch (ExpiredJwtException e) {
            jwtLogger.warn("JWT token expirado: {}", e.getMessage());

            ErrorResponse errorResponse = new ErrorResponse(
                    HttpStatus.UNAUTHORIZED.value(),
                    "El token de sesión ha expirado. Por favor, inicie sesión de nuevo.",
                    LocalDateTime.now()
            );
            sendErrorResponse(response, errorResponse, HttpStatus.UNAUTHORIZED);

        } catch (JwtException e) {
            jwtLogger.error("Error al procesar JWT token: {}", e.getMessage());
            // Captura otras excepciones de JWT como MalformedJwtException, SignatureException, etc.
            ErrorResponse errorResponse = new ErrorResponse(
                    HttpStatus.UNAUTHORIZED.value(),
                    "El token proporcionado no es válido o está malformado.", // Mensaje más genérico y seguro
                    LocalDateTime.now()
            );
            sendErrorResponse(response, errorResponse, HttpStatus.UNAUTHORIZED);
        } catch (Exception e) {
            // Captura cualquier otra excepción inesperada durante la validación del token o carga del usuario
            jwtLogger.error("Error inesperado durante el filtro JWT: {}", e.getMessage(), e);
            ErrorResponse errorResponse = new ErrorResponse(
                    HttpStatus.INTERNAL_SERVER_ERROR.value(),
                    "Error interno al procesar la autenticación.",
                    LocalDateTime.now()
            );
            sendErrorResponse(response, errorResponse, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    private void sendErrorResponse(HttpServletResponse response, ErrorResponse errorResponse, HttpStatus status) throws IOException {
        response.setStatus(status.value());
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write(objectMapper.writeValueAsString(errorResponse));
    }
}
