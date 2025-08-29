package tpo.repositories.interfaces;

import org.springframework.data.jpa.repository.JpaRepository;
import tpo.entity.Rol;

import java.util.Optional;

public interface IRolRepositorio extends JpaRepository<Rol, Long> {
    /**
     * Busca un rol por su nombre.
     * Es crucial para encontrar el rol "COMPRADOR" al registrar un nuevo usuario.
     * @param nombre El nombre del rol a buscar.
     * @return Un Optional que contiene el Rol si se encuentra.
     */
    Optional<Rol> findByNombre(String nombre);
}
