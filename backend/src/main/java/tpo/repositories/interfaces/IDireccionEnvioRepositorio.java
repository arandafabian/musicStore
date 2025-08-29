package tpo.repositories.interfaces;

import org.springframework.data.jpa.repository.JpaRepository;
import tpo.entity.DireccionEnvio;

import java.util.List;

public interface IDireccionEnvioRepositorio extends JpaRepository<DireccionEnvio, Long> {
    // Busca todas las direcciones asociadas a un ID de usuario.
    List<DireccionEnvio> findByUsuarioId(Long usuarioId);
}
