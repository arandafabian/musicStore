package tpo.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import tpo.helper.JwtAuthFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {
    private final JwtAuthFilter jwtAuthFilter;
    private final AuthenticationProvider authenticationProvider;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // --- REGLAS DE ACCESO CORREGIDAS ---

                        // 1. Endpoints Públicos (accesibles para todos)
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        // ¡IMPORTANTE! Permitir explícitamente el acceso a los endpoints de
                        // autenticación.
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/productos/**", "/api/categorias/**", "/api/marcas/**", "/api/descuentos","/api/descuentos/**")
                        .permitAll()

                        // 2. Endpoints de Administración (requieren rol ADMIN)
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")

                        // 3. Cualquier otra petición requiere que el usuario esté autenticado
                        .anyRequest().authenticated())
                .authenticationProvider(authenticationProvider)
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public org.springframework.web.cors.CorsConfigurationSource corsConfigurationSource() {
        var c = new org.springframework.web.cors.CorsConfiguration();
        
        // Orígenes específicos para React (ajusta los puertos según tu configuración)
        c.setAllowedOrigins(java.util.List.of(
            "http://localhost:3000",  // Create React App
            "http://localhost:5173",  // Vite
            "http://localhost:5174",  // Vite
            "http://localhost:4200"   // Angular (por si acaso)
        ));
        
        // Métodos HTTP permitidos
        c.setAllowedMethods(java.util.List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        
        // Headers permitidos (incluyendo Authorization para JWT)
        c.setAllowedHeaders(java.util.List.of(
            "Authorization", 
            "Content-Type", 
            "Accept", 
            "Origin", 
            "Access-Control-Request-Method", 
            "Access-Control-Request-Headers"
        ));
        
        // Headers expuestos al cliente
        c.setExposedHeaders(java.util.List.of("Authorization"));
        
        // Permitir credenciales (necesario para JWT en headers)
        c.setAllowCredentials(true);
        
        // Tiempo de caché para preflight requests (OPTIONS)
        c.setMaxAge(3600L);
        
        var source = new org.springframework.web.cors.UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", c);
        return source;
    }
}