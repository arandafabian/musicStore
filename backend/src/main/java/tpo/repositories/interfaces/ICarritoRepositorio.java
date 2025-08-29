package tpo.repositories.interfaces;

import org.springframework.data.jpa.repository.JpaRepository;
import tpo.entity.Carrito;

public interface ICarritoRepositorio extends JpaRepository<Carrito, Long> {
}
