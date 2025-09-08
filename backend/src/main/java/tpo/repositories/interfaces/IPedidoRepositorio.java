package tpo.repositories.interfaces;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tpo.entity.Pedido;

import java.util.Optional;

public interface IPedidoRepositorio extends JpaRepository<Pedido, Long> {
    
    Page<Pedido> findByUsuarioIdOrderByFechaDesc(Long usuarioId, Pageable pageable);
    
    Optional<Pedido> findByIdAndUsuarioId(Long id, Long usuarioId);
    
    @Query("SELECT p FROM Pedido p LEFT JOIN FETCH p.detalles d LEFT JOIN FETCH d.producto " +
           "LEFT JOIN FETCH p.direccionEnvio LEFT JOIN FETCH p.metodoPago " +
           "WHERE p.id = :pedidoId AND p.usuario.id = :usuarioId")
    Optional<Pedido> findByIdAndUsuarioIdWithDetails(@Param("pedidoId") Long pedidoId, @Param("usuarioId") Long usuarioId);
    
    // Para administradores - obtener todos los pedidos
    @Query("SELECT p FROM Pedido p LEFT JOIN FETCH p.usuario ORDER BY p.fecha DESC")
    Page<Pedido> findAllWithUsuario(Pageable pageable);
}
