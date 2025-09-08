package tpo.repositories.interfaces;

import org.springframework.data.jpa.repository.JpaRepository;
import tpo.entity.MetodoPago;

import java.util.List;
import java.util.Optional;

public interface IMetodoPagoRepositorio extends JpaRepository<MetodoPago, Long> {
    
    List<MetodoPago> findByUsuarioId(Long usuarioId);
    
    Optional<MetodoPago> findByIdAndUsuarioId(Long id, Long usuarioId);
}
