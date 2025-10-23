package tpo.services;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tpo.dto.request.LoginRequest;
import tpo.dto.request.RegistroRequest;
import tpo.dto.response.AuthResponse;
import tpo.dto.response.UsuarioResponse;
import tpo.entity.Carrito;
import tpo.entity.Rol;
import tpo.entity.Usuario;
import tpo.exceptions.DuplicateEmailException;
import tpo.repositories.interfaces.ICarritoRepositorio;
import tpo.repositories.interfaces.IRolRepositorio;
import tpo.repositories.interfaces.IUsuarioRepositorio;
import tpo.services.interfaces.IAuthServicio;
import tpo.services.interfaces.IJwtServicio;

import static org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR;

@Service
@RequiredArgsConstructor
public class AuthServicio implements IAuthServicio {

    private final IUsuarioRepositorio usuarioRepo;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final IJwtServicio jwtServicio;
    private final IRolRepositorio rolRepo;

    // --- NUEVA INYECCIÓN DEL REPOSITORIO DE CARRITO ---
    private final ICarritoRepositorio carritoRepo;

    @Override
    @Transactional
    public AuthResponse registrar(RegistroRequest r) {
        
        if (usuarioRepo.existsByEmail(r.email())) {
            throw new DuplicateEmailException("El email ya está registrado.");
        }

        // 1. Buscamos el rol por defecto para los nuevos usuarios.
        Rol rolComprador = rolRepo.findByNombre("COMPRADOR")
                .orElseThrow(() -> new ResponseStatusException(INTERNAL_SERVER_ERROR,
                        "Error: El rol 'COMPRADOR' no se encuentra en la base de datos."));

        // 2. Creamos el nuevo usuario.
        Usuario nuevoUsuario = new Usuario();
        nuevoUsuario.setEmail(r.email());
        nuevoUsuario.setNombre(r.nombre());
        nuevoUsuario.setApellido(r.apellido());
        nuevoUsuario.setContrasena(passwordEncoder.encode(r.contrasena()));
        nuevoUsuario.setRol(rolComprador);

        // 3. Guardamos el usuario en la base de datos.
        var guardado = usuarioRepo.save(nuevoUsuario);

        // --- LÓGICA AÑADIDA PARA CREAR EL CARRITO ---
        // 4. Creamos un carrito de compras vacío y lo asociamos al nuevo usuario.
        Carrito nuevoCarrito = new Carrito();
        nuevoCarrito.setUsuario(guardado);
        carritoRepo.save(nuevoCarrito);

        // 5. Generamos el token JWT para login automático
        String role = guardado.getRol().getNombre();
        String token = jwtServicio.generarToken(guardado.getEmail(), role);

        // 6. Retornamos AuthResponse con el token para login automático
        return new AuthResponse(guardado.getId(), guardado.getEmail(), token);
    }

    @Override
    public AuthResponse login(LoginRequest r) {
        String email = r.email() == null ? null : r.email().trim().toLowerCase();

        var authToken = new UsernamePasswordAuthenticationToken(email, r.contrasena());
        authenticationManager.authenticate(authToken);

        var usuario = usuarioRepo.findByEmailWithRol(email)
                .orElseThrow(() -> new IllegalArgumentException("Credenciales inválidas"));

        String role = usuario.getRol().getNombre();
        String token = jwtServicio.generarToken(usuario.getEmail(), role);

        return new AuthResponse(usuario.getId(), usuario.getEmail(), token);
    }


}
