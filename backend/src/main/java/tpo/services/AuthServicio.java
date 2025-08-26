package tpo.services;

import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tpo.dto.request.LoginRequest;
import tpo.dto.request.RegistroRequest;
import tpo.dto.response.AuthResponse;
import tpo.dto.response.UsuarioResponse;
import tpo.entity.Usuario;
import tpo.repositories.interfaces.IUsuarioRepositorio;
import tpo.services.interfaces.IAuthServicio;
import tpo.services.interfaces.IJwtServicio;

import java.util.HashSet;

@Service
@RequiredArgsConstructor
public class AuthServicio implements IAuthServicio {

    private final IUsuarioRepositorio usuarioRepo;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final IJwtServicio jwtServicio;

    @Override
    @Transactional
    public UsuarioResponse registrar(RegistroRequest r) {
        if (usuarioRepo.existsByEmail(r.email())) {
            throw new IllegalArgumentException("El email ya está registrado.");
        }

        Usuario u = new Usuario();
        u.setEmail(r.email());
        u.setNombre(r.nombre());
        u.setApellido(r.apellido());
        u.setDireccion(r.direccion());
        u.setContrasena(passwordEncoder.encode(r.contrasena()));

        var guardado = usuarioRepo.save(u);

        return new UsuarioResponse(
                guardado.getId(),
                guardado.getEmail(),
                guardado.getNombre(),
                guardado.getApellido()
        );
    }

    @Override
    public AuthResponse login(LoginRequest r) {
        var authToken = new UsernamePasswordAuthenticationToken(r.email(), r.contrasena());
        authenticationManager.authenticate(authToken);

        var usuario = usuarioRepo.findByEmail(r.email())
                .orElseThrow(() -> new IllegalArgumentException("Credenciales inválidas"));

        String token = jwtServicio.generarToken(usuario.getEmail());

        return new AuthResponse(usuario.getId(), usuario.getEmail(), token);
    }
}
