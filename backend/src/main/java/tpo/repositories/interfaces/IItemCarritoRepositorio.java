package tpo.repositories.interfaces;

import org.springframework.data.jpa.repository.JpaRepository;
import tpo.entity.ItemCarrito;

import java.util.Optional;

public interface IItemCarritoRepositorio extends JpaRepository<ItemCarrito, Long> {
    
    Optional<ItemCarrito> findByCarritoIdAndProductoId(Long carritoId, Long productoId);
    
    void deleteByCarritoIdAndProductoId(Long carritoId, Long productoId);
}
