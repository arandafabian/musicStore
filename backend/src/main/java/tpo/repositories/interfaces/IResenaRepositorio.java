package tpo.repositories.interfaces;

import org.springframework.data.jpa.repository.JpaRepository;
import tpo.entity.Resena;
import java.util.List;

public interface IResenaRepositorio extends JpaRepository<Resena, Long> {
    /**
     * Busca todas las reseñas asociadas a un ID de producto específico.
     * @param productoId El ID del producto.
     * @return Una lista de reseñas.
     */
    List<Resena> findByProductoId(Long productoId);
}