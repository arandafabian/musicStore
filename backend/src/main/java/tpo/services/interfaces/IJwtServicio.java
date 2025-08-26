package tpo.services.interfaces;

public interface IJwtServicio {
    String generarToken(String username);
    String extraerSubject(String token);
    boolean esTokenValido(String token, String username);
}
