package tpo.services.interfaces;

public interface IJwtServicio {

    String generarToken(String username);

    String generarToken(String username, String role);

    String extraerSubject(String token);

    String extraerRole(String token);

    boolean esTokenValido(String token, String expectedUsername);
}
