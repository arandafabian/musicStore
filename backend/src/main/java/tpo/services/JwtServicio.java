package tpo.services;

import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import tpo.services.interfaces.IJwtServicio;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.util.Date;

@Service
public class JwtServicio implements IJwtServicio {

    @Value("${security.jwt.secret}")
    private String secretBase64;

    @Value("${security.jwt.expiration-ms:3600000}")
    private long expirationMs;

    private SecretKey key;
    private JwtParser parser;

    @PostConstruct
    void init() {
        this.key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secretBase64));
        this.parser = Jwts.parser().verifyWith(key).build();
    }

    @Override
    public String generarToken(String username) {
        return generarToken(username, null);
    }

    @Override
    public String generarToken(String username, String role) {
        Instant now = Instant.now();
        JwtBuilder builder = Jwts.builder()
                .subject(username)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusMillis(expirationMs)));

        if (role != null && !role.isBlank()) {
            builder.claim("role", role.trim());
        }

        return builder.signWith(key, Jwts.SIG.HS256).compact();
    }

    @Override
    public String extraerSubject(String token) {
        return parser.parseSignedClaims(token).getPayload().getSubject();
    }

    @Override
    public String extraerRole(String token) {
        return parser.parseSignedClaims(token).getPayload().get("role", String.class);
    }

    @Override
    public boolean esTokenValido(String token, String expectedUsername) {
        try {
            var claims = parser.parseSignedClaims(token).getPayload();
            boolean sujetoOk = expectedUsername.equals(claims.getSubject());
            boolean noExpirado = claims.getExpiration() != null && claims.getExpiration().after(new Date());
            return sujetoOk && noExpirado;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }
}
