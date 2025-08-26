package tpo.repositories.interfaces;

import org.springframework.data.jpa.repository.JpaRepository;
import tpo.entity.Marca;

public interface IMarcaRepositorio extends JpaRepository<Marca, Long> {
    boolean existsByNombreIgnoreCase(String nombre);
    boolean existsByNombreIgnoreCaseAndIdNot(String nombre, Long id);
}