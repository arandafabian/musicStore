package tpo.repositories.interfaces;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tpo.entity.Usuario;

public interface IUsuarioRepositorio extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmail(String email);

    @Query("select u from Usuario u join fetch u.rol where lower(u.email) = lower(:email)")
    Optional<Usuario> findByEmailWithRol(@Param("email") String email);

    boolean existsByEmail(String email);
}
