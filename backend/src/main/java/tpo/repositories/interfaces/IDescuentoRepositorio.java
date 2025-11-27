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
      and d.fechaInicio <= :now
      and d.fechaFin >= :now
      and (
            d.esGlobal = true
         or (:idCategoria is not null and d.categoria.id = :idCategoria)
         or (:idMarca is not null and d.marca.id = :idMarca)
      )
""")
    List<Descuento> findVigentesFor(LocalDateTime now, Long idCategoria, Long idMarca);


}
