package tpo.repositories.interfaces;

import org.springframework.data.jpa.repository.JpaRepository;
import tpo.entity.DetallePedido;

public interface IDetallePedidoRepositorio extends JpaRepository<DetallePedido, Long> {
}
