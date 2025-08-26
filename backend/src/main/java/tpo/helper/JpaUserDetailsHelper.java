package tpo.helper;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;
import tpo.repositories.interfaces.IUsuarioRepositorio;
import org.springframework.security.core.userdetails.User;

@Service
@RequiredArgsConstructor
public class JpaUserDetailsHelper implements UserDetailsService {

    private final IUsuarioRepositorio usuarioRepo;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return usuarioRepo.findByEmail(username)
                .map(u -> org.springframework.security.core.userdetails.User
                        .withUsername(u.getEmail())
                        .password(u.getContrasena())
                        .authorities(java.util.Collections.emptyList())
                        .build())
                .orElseThrow();

    }
}

