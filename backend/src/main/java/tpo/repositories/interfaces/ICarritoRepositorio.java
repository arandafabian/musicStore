package tpo.repositories.interfaces;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tpo.entity.Carrito;

import java.util.Optional;

public interface ICarritoRepositorio extends JpaRepository<Carrito, Long> {
    
    Optional<Carrito> findByUsuarioId(Long usuarioId);
    
    @Query("SELECT c FROM Carrito c LEFT JOIN FETCH c.items i LEFT JOIN FETCH i.producto WHERE c.usuario.id = :usuarioId")
    Optional<Carrito> findByUsuarioIdWithItems(@Param("usuarioId") Long usuarioId);
}
