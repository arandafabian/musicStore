package tpo.repositories.interfaces;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import tpo.entity.Descuento;

import java.time.LocalDateTime;
import java.util.List;

public interface IDescuentoRepositorio extends JpaRepository<Descuento, Long> {

    @Query("""
        select d from Descuento d
        where d.activo = true
          and :now between d.fechaInicio and d.fechaFin
          and (d.esGlobal = true
               or (d.categoria.id = :idCategoria)
               or (d.producto.id = :idProducto))
    """)
    List<Descuento> findVigentesFor(LocalDateTime now, Long idCategoria, Long idProducto);
}
