package tpo.repositories.interfaces;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import tpo.entity.Usuario;

public interface IUsuarioRepositorio extends JpaRepository<Usuario, Long> {
    @EntityGraph(attributePaths = "rol")
    Optional<Usuario> findByEmail(String email);
    boolean existsByEmail(String email);
}
