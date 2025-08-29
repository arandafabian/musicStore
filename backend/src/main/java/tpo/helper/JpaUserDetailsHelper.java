package tpo.helper;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tpo.entity.Usuario;
import tpo.repositories.interfaces.IUsuarioRepositorio;

import java.util.Collections;

@Service
@RequiredArgsConstructor
public class JpaUserDetailsHelper implements UserDetailsService {

    private final IUsuarioRepositorio usuarioRepo;

    /**
     * Carga los detalles de un usuario por su email (que usamos como username).
     * Este método es llamado automáticamente por Spring Security durante el proceso de login.
     */
    @Override
    @Transactional(readOnly = true) // Necesario para cargar la relación LAZY con Rol
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        Usuario usuario = usuarioRepo.findByEmail(username)
                .orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado con email: " + username));

        // --- LÓGICA MEJORADA PARA CARGAR ROLES ---
        // Creamos una "autoridad" a partir del rol del usuario.
        // Spring Security espera que los roles tengan el prefijo "ROLE_".
        var authority = new SimpleGrantedAuthority("ROLE_" + usuario.getRol().getNombre());

        // Devolvemos un objeto User de Spring Security con el email, la contraseña
        // y la lista de sus roles (autoridades).
        return new org.springframework.security.core.userdetails.User(
                usuario.getEmail(),
                usuario.getContrasena(),
                Collections.singletonList(authority)
        );
    }
}
